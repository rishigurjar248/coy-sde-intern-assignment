import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const PROFILES_PATH = path.join(process.cwd(), "data/profiles.json");
const STATE_PATH = path.join(process.cwd(), "data/state.json");

function loadProfiles() {
  return JSON.parse(fs.readFileSync(PROFILES_PATH, "utf-8"));
}

function readState() {
  return JSON.parse(fs.readFileSync(STATE_PATH, "utf-8"));
}

function writeState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), "utf-8");
}

function sanitizeProfile(profile) {
  const { hasLikedCurrentUser, ...rest } = profile;
  return rest;
}

function getUnseenFeed() {
  const profiles = loadProfiles();
  const state = readState();
  const swipedIds = new Set(state.swipes.map((s) => s.targetUserId));
  return profiles.filter((p) => !swipedIds.has(p.id)).map(sanitizeProfile);
}

function recordSwipe(targetUserId, direction) {
  const profiles = loadProfiles();
  const target = profiles.find((p) => p.id === targetUserId);
  if (!target) throw new Error("Profile not found");

  const state = readState();
  if (state.swipes.some((s) => s.targetUserId === targetUserId)) {
    return { success: true, isMatch: false, alreadySwiped: true };
  }

  state.swipes.push({
    targetUserId,
    direction,
    timestamp: new Date().toISOString(),
  });

  let isMatch = false;
  if (direction === "like" && target.hasLikedCurrentUser) {
    isMatch = true;
    state.matches.push({
      matchId: `match_${target.id}`,
      targetUserId: target.id,
      matchedAt: new Date().toISOString(),
    });
  }

  writeState(state);
  return { success: true, isMatch };
}

test("Seed dataset contains at least 30 profiles with pre-seeded likes", () => {
  const profiles = loadProfiles();
  assert.ok(profiles.length >= 30, "Expected at least 30 seeded profiles");
  const preLiked = profiles.filter((p) => p.hasLikedCurrentUser === true);
  assert.ok(preLiked.length >= 10, "Expected pre-liked profiles for demo matching");
});

test("Privacy invariant: public feed never exposes hasLikedCurrentUser", () => {
  writeState({ swipes: [], matches: [] });
  const feed = getUnseenFeed();
  for (const profile of feed) {
    assert.equal(
      Object.prototype.hasOwnProperty.call(profile, "hasLikedCurrentUser"),
      false,
      "hasLikedCurrentUser must never be leaked to client"
    );
  }
});

test("Swiping removes profile permanently from feed and creates match only when mutual", () => {
  writeState({ swipes: [], matches: [] });
  const profiles = loadProfiles();
  const mutualCandidate = profiles.find((p) => p.hasLikedCurrentUser === true);
  const oneWayCandidate = profiles.find((p) => p.hasLikedCurrentUser === false);

  // 1. Liking someone who has NOT liked user -> no match
  const res1 = recordSwipe(oneWayCandidate.id, "like");
  assert.equal(res1.isMatch, false);

  // 2. Liking someone who HAS liked user -> mutual match!
  const res2 = recordSwipe(mutualCandidate.id, "like");
  assert.equal(res2.isMatch, true);

  // 3. Neither profile appears in feed again
  const remainingIds = new Set(getUnseenFeed().map((p) => p.id));
  assert.equal(remainingIds.has(oneWayCandidate.id), false);
  assert.equal(remainingIds.has(mutualCandidate.id), false);

  // Restore clean state after test
  writeState({ swipes: [], matches: [] });
});
