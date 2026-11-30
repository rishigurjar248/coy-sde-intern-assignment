export interface SeedProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  collegeOrCity: string;
  interests: string[];
  hasLikedCurrentUser: boolean;
}

/**
 * Privacy-safe profile payload sent to the client.
 * Explicitly omits `hasLikedCurrentUser` so unreciprocated likes are never exposed.
 */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  collegeOrCity: string;
  interests: string[];
}

export type SwipeDirection = "like" | "pass";

export interface SwipeRecord {
  targetUserId: string;
  direction: SwipeDirection;
  timestamp: string;
}

export interface MatchRecord {
  matchId: string;
  matchedAt: string;
  profile: PublicProfile;
}

export interface AppState {
  swipes: SwipeRecord[];
  matches: {
    matchId: string;
    targetUserId: string;
    matchedAt: string;
  }[];
}
