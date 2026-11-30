import fs from "fs";
import path from "path";
import {
  AppState,
  MatchRecord,
  PublicProfile,
  SeedProfile,
  SwipeDirection,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const PROFILES_PATH = path.join(DATA_DIR, "profiles.json");
const STATE_PATH = path.join(DATA_DIR, "state.json");

function ensureFilesExist(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STATE_PATH)) {
    const emptyState: AppState = { swipes: [], matches: [] };
    fs.writeFileSync(STATE_PATH, JSON.stringify(emptyState, null, 2), "utf-8");
  }
}

export function getAllSeedProfiles(): SeedProfile[] {
  const raw = fs.readFileSync(PROFILES_PATH, "utf-8");
  return JSON.parse(raw) as SeedProfile[];
}

export function readState(): AppState {
  ensureFilesExist();
  const raw = fs.readFileSync(STATE_PATH, "utf-8");
  return JSON.parse(raw) as AppState;
}

export function writeState(state: AppState): void {
  ensureFilesExist();
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), "utf-8");
}

/**
 * Strips `hasLikedCurrentUser` before returning profile data to clients.
 * Enforces Coy's core privacy invariant: one-sided likes are never leaked.
 */
export function sanitizeProfile(profile: SeedProfile): PublicProfile {
  const { hasLikedCurrentUser: _hidden, ...publicFields } = profile;
  return publicFields;
}

/**
 * Returns unseen profiles for the logged-in user.
 */
export function getUnseenFeed(): PublicProfile[] {
  const profiles = getAllSeedProfiles();
  const state = readState();
  const swipedIds = new Set(state.swipes.map((s) => s.targetUserId));

  return profiles
    .filter((profile) => !swipedIds.has(profile.id))
    .map(sanitizeProfile);
}

/**
 * Records a swipe ("like" or "pass").
 * - Idempotent against duplicate swipes on the same profile.
 * - Creates a mutual match ONLY when direction === "like" AND target hasLikedCurrentUser === true.
 */
export function recordSwipe(
  targetUserId: string,
  direction: SwipeDirection
): {
  success: boolean;
  isMatch: boolean;
  matchedProfile: PublicProfile | null;
  alreadySwiped?: boolean;
} {
  if (direction !== "like" && direction !== "pass") {
    throw new Error("Invalid swipe direction. Must be 'like' or 'pass'.");
  }

  const profiles = getAllSeedProfiles();
  const target = profiles.find((p) => p.id === targetUserId);
  if (!target) {
    throw new Error(`Profile not found: ${targetUserId}`);
  }

  const state = readState();
  const existingSwipe = state.swipes.find(
    (s) => s.targetUserId === targetUserId
  );

  if (existingSwipe) {
    const existingMatch = state.matches.find(
      (m) => m.targetUserId === targetUserId
    );
    return {
      success: true,
      isMatch: Boolean(existingMatch),
      matchedProfile: existingMatch ? sanitizeProfile(target) : null,
      alreadySwiped: true,
    };
  }

  const now = new Date().toISOString();
  state.swipes.push({
    targetUserId,
    direction,
    timestamp: now,
  });

  let isMatch = false;
  let matchedProfile: PublicProfile | null = null;

  if (direction === "like" && target.hasLikedCurrentUser) {
    isMatch = true;
    matchedProfile = sanitizeProfile(target);
    state.matches.push({
      matchId: `match_${target.id}_${Date.now()}`,
      targetUserId: target.id,
      matchedAt: now,
    });
  }

  writeState(state);

  return {
    success: true,
    isMatch,
    matchedProfile,
  };
}

/**
 * Returns mutual matches ordered most-recent first.
 */
export function getMutualMatches(): MatchRecord[] {
  const profiles = getAllSeedProfiles();
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const state = readState();

  return state.matches
    .slice()
    .reverse()
    .map((m) => {
      const seed = profileMap.get(m.targetUserId);
      if (!seed) return null;
      return {
        matchId: m.matchId,
        matchedAt: m.matchedAt,
        profile: sanitizeProfile(seed),
      };
    })
    .filter((item): item is MatchRecord => item !== null);
}

/**
 * Resets swipe and match history for clean demo walkthroughs.
 */
export function resetState(): void {
  writeState({ swipes: [], matches: [] });
}
