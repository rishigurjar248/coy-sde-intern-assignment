"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Flame,
  Home,
  Heart,
  X,
  RotateCcw,
  Users,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { MatchRecord, PublicProfile, SwipeDirection } from "@/lib/types";
import SwipeCard from "@/components/SwipeCard";
import MatchModal from "@/components/MatchModal";
import MatchesView from "@/components/MatchesView";

type PrimaryTab = "home" | "discover";
type DiscoverSubView = "cards" | "matches";

export default function CoyApp() {
  const [activeTab, setActiveTab] = useState<PrimaryTab>("discover");
  const [discoverView, setDiscoverView] = useState<DiscoverSubView>("cards");

  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loadingFeed, setLoadingFeed] = useState<boolean>(true);
  const [loadingMatches, setLoadingMatches] = useState<boolean>(true);
  const [isSwiping, setIsSwiping] = useState<boolean>(false);
  const [programmaticSwipe, setProgrammaticSwipe] =
    useState<SwipeDirection | null>(null);

  const [latestMatch, setLatestMatch] = useState<PublicProfile | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 1800);
  };

  const fetchFeed = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const res = await fetch("/api/feed", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data.profiles)) {
        setProfiles(data.profiles);
      }
    } catch (err) {
      console.error("Failed to fetch feed:", err);
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  const fetchMatches = useCallback(async () => {
    setLoadingMatches(true);
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data.matches)) {
        setMatches(data.matches);
      }
    } catch (err) {
      console.error("Failed to fetch matches:", err);
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
    fetchMatches();
  }, [fetchFeed, fetchMatches]);

  const handleSwipeComplete = useCallback(
    async (direction: SwipeDirection) => {
      if (profiles.length === 0) return;

      const currentProfile = profiles[0];
      setProgrammaticSwipe(null);

      // Optimistically remove card from stack
      setProfiles((prev) => prev.slice(1));
      setIsSwiping(true);

      if (direction === "like") {
        showToast(`Sent secret like to ${currentProfile.name}`);
      } else {
        showToast(`Passed on ${currentProfile.name}`);
      }

      try {
        const res = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetUserId: currentProfile.id,
            direction,
          }),
        });

        const result = await res.json();
        if (result.isMatch && result.matchedProfile) {
          setLatestMatch(result.matchedProfile);
          fetchMatches();
        }
      } catch (err) {
        console.error("Failed to persist swipe:", err);
      } finally {
        setIsSwiping(false);
      }
    },
    [profiles, fetchMatches]
  );

  const triggerButtonSwipe = (direction: SwipeDirection) => {
    if (isSwiping || profiles.length === 0 || programmaticSwipe) return;
    setProgrammaticSwipe(direction);
  };

  const handleResetDemo = async () => {
    try {
      await fetch("/api/reset", { method: "POST" });
      setLatestMatch(null);
      setDiscoverView("cards");
      await Promise.all([fetchFeed(), fetchMatches()]);
      showToast("Demo deck reset to all 32 profiles");
    } catch (err) {
      console.error("Failed to reset:", err);
    }
  };

  const visibleStack = profiles.slice(0, 3);

  return (
    <>
      {/* Top App Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-coy-border/70 bg-coy-bg/95 backdrop-blur-md z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-coy-accent to-pink-500 flex items-center justify-center font-black text-white text-base shadow-md">
            c
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-white">
              coy
            </span>
            <span className="ml-2 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/5 text-coy-muted border border-white/10">
              {activeTab === "discover" ? "Discover" : "Home"}
            </span>
          </div>
        </div>

        {activeTab === "discover" && (
          <div className="flex items-center gap-1.5 bg-coy-card p-1 rounded-full border border-coy-border">
            <button
              onClick={() => setDiscoverView("cards")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                discoverView === "cards"
                  ? "bg-coy-accent text-white shadow-sm"
                  : "text-coy-muted hover:text-white"
              }`}
            >
              Deck ({profiles.length})
            </button>
            <button
              onClick={() => setDiscoverView("matches")}
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                discoverView === "matches"
                  ? "bg-coy-accent text-white shadow-sm"
                  : "text-coy-muted hover:text-white"
              }`}
            >
              <span>Matches</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  discoverView === "matches"
                    ? "bg-white/20 text-white"
                    : "bg-white/10 text-white/80"
                }`}
              >
                {matches.length}
              </span>
            </button>
          </div>
        )}
      </header>

      {/* Subtle Swipe Feedback Toast */}
      {toastMessage && activeTab === "discover" && discoverView === "cards" && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-black/80 border border-white/15 backdrop-blur-md text-xs text-white/90 flex items-center gap-1.5 shadow-lg pointer-events-none whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-coy-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {activeTab === "home" ? (
          /* Blank Home Tab per assignment specification */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-coy-border flex items-center justify-center text-coy-muted mb-3">
              <Home className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-white/60">Home</p>
            <p className="text-xs text-coy-muted mt-1 max-w-[220px]">
              Switch to the Discover tab below to explore profiles and find
              mutual matches.
            </p>
          </div>
        ) : discoverView === "matches" ? (
          <MatchesView matches={matches} loading={loadingMatches} />
        ) : (
          /* Discover Swipe Deck */
          <div className="flex-1 flex flex-col justify-between px-4 pt-3 pb-4">
            {/* Card Stack Container */}
            <div className="relative flex-1 w-full min-h-[430px] max-h-[560px] my-auto">
              {loadingFeed ? (
                <div className="w-full h-full rounded-3xl bg-coy-card border border-coy-border flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-2 border-coy-accent border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-coy-muted">
                    Finding people near you...
                  </p>
                </div>
              ) : visibleStack.length > 0 ? (
                visibleStack
                  .slice()
                  .reverse()
                  .map((profile, revIdx) => {
                    const stackIndex = visibleStack.length - 1 - revIdx;
                    const isTop = stackIndex === 0;
                    return (
                      <SwipeCard
                        key={profile.id}
                        profile={profile}
                        isTop={isTop}
                        stackIndex={stackIndex}
                        onSwipe={handleSwipeComplete}
                        programmaticDirection={isTop ? programmaticSwipe : null}
                      />
                    );
                  })
              ) : (
                /* Empty State when all profiles are swiped */
                <div className="w-full h-full rounded-3xl bg-coy-card border border-coy-border p-6 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-coy-accent/15 border border-coy-accent/30 flex items-center justify-center text-coy-accent mb-4">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    You&apos;re all caught up!
                  </h3>
                  <p className="text-xs text-coy-muted mt-1.5 max-w-[250px] leading-relaxed">
                    You&apos;ve viewed every profile in Discover. Check your
                    mutual matches or reset the demo deck to test again.
                  </p>

                  <div className="mt-6 flex flex-col gap-2.5 w-full max-w-[220px]">
                    <button
                      onClick={() => setDiscoverView("matches")}
                      className="w-full py-2.5 px-4 rounded-xl bg-coy-accent hover:bg-coy-accentHover text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>View Matches ({matches.length})</span>
                    </button>

                    <button
                      onClick={handleResetDemo}
                      className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-xs font-medium flex items-center justify-center gap-1.5 border border-white/10 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Profiles</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop & Mobile Action Controls */}
            {visibleStack.length > 0 && !loadingFeed && (
              <div className="pt-4 pb-1 flex items-center justify-center gap-6">
                <button
                  type="button"
                  aria-label="Pass profile"
                  disabled={isSwiping || Boolean(programmaticSwipe)}
                  onClick={() => triggerButtonSwipe("pass")}
                  className="w-15 h-15 w-[60px] h-[60px] rounded-full bg-coy-card border border-coy-border hover:border-rose-500/60 hover:bg-rose-500/10 text-rose-500 flex items-center justify-center shadow-lg transition active:scale-90 disabled:opacity-40"
                >
                  <X className="w-7 h-7 stroke-[2.5]" />
                </button>

                <button
                  type="button"
                  aria-label="Reset demo deck"
                  onClick={handleResetDemo}
                  title="Reset demo profiles"
                  className="w-11 h-11 rounded-full bg-coy-card border border-coy-border hover:border-white/30 text-coy-muted hover:text-white flex items-center justify-center transition active:scale-90"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  aria-label="Like profile"
                  disabled={isSwiping || Boolean(programmaticSwipe)}
                  onClick={() => triggerButtonSwipe("like")}
                  className="w-[60px] h-[60px] rounded-full bg-gradient-to-tr from-coy-accent to-pink-500 hover:brightness-110 text-white flex items-center justify-center shadow-[0_8px_25px_rgba(255,59,107,0.4)] transition active:scale-90 disabled:opacity-40"
                >
                  <Heart className="w-7 h-7 fill-current" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Tab Bar ("Home" + "Discover") */}
      <nav className="grid grid-cols-2 border-t border-coy-border bg-coy-bg/95 backdrop-blur-md py-2 px-6 z-20">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition ${
            activeTab === "home"
              ? "text-white"
              : "text-coy-muted hover:text-white/80"
          }`}
        >
          <Home
            className={`w-5 h-5 ${
              activeTab === "home" ? "text-coy-accent" : ""
            }`}
          />
          <span className="text-[11px] font-semibold">Home</span>
        </button>

        <button
          onClick={() => setActiveTab("discover")}
          className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition relative ${
            activeTab === "discover"
              ? "text-white"
              : "text-coy-muted hover:text-white/80"
          }`}
        >
          <div className="relative">
            <Flame
              className={`w-5 h-5 ${
                activeTab === "discover" ? "text-coy-accent fill-coy-accent/20" : ""
              }`}
            />
            {matches.length > 0 && (
              <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-coy-accent" />
            )}
          </div>
          <span className="text-[11px] font-semibold">Discover</span>
        </button>
      </nav>

      {/* Mutual Match Celebration Modal */}
      <MatchModal
        profile={latestMatch}
        onClose={() => setLatestMatch(null)}
        onViewMatches={() => {
          setLatestMatch(null);
          setDiscoverView("matches");
        }}
      />
    </>
  );
}
