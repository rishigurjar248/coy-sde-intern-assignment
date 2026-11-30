"use client";

import React from "react";
import { Heart, Lock, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { MatchRecord } from "@/lib/types";

interface MatchesViewProps {
  matches: MatchRecord[];
  loading: boolean;
}

export default function MatchesView({ matches, loading }: MatchesViewProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-coy-muted">
        Loading mutual matches...
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
      {/* Coy Privacy Banner */}
      <div className="rounded-2xl bg-coy-card/90 border border-coy-border p-3.5 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-coy-accent/15 text-coy-accent flex items-center justify-center shrink-0 mt-0.5">
          <Lock className="w-4 h-4" />
        </div>
        <div>
          <p className="text-xs font-semibold text-white">
            100% Mutual-Only Privacy
          </p>
          <p className="text-[11px] text-coy-muted leading-relaxed mt-0.5">
            Coy never reveals who liked you unless you like them back. Only
            confirmed mutual matches appear here.
          </p>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="py-16 px-6 text-center flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-white/5 border border-coy-border flex items-center justify-center text-coy-muted mb-3">
            <Heart className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">
            No mutual matches yet
          </h3>
          <p className="text-xs text-coy-muted mt-1 max-w-[250px] leading-relaxed">
            Swipe right on profiles in Discover. If they liked you too,
            you&apos;ll unlock a match right away.
          </p>
        </div>
      ) : (
        <div className="space-y-3 pb-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-coy-muted">
              Mutual Matches ({matches.length})
            </span>
            <span className="text-[11px] text-coy-accent flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Reciprocated
            </span>
          </div>

          {matches.map((item) => (
            <div
              key={item.matchId}
              className="rounded-2xl bg-coy-card border border-coy-border p-3 flex items-center gap-3.5 hover:border-coy-accent/40 transition"
            >
              <img
                src={item.profile.photo}
                alt={item.profile.name}
                className="w-16 h-16 rounded-2xl object-cover shrink-0 border border-white/10"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {item.profile.name}, {item.profile.age}
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">
                    Matched
                  </span>
                </div>

                <div className="flex items-center gap-1 text-[11px] text-coy-muted mt-0.5">
                  {item.profile.collegeOrCity.match(
                    /IIT|NIT|IIIT|BITS|College|University|NIFT|NID|AIIMS|COEP|SPA|SRCC|NLSIU|IISc|Jamia|Xavier/
                  ) ? (
                    <GraduationCap className="w-3 h-3 text-coy-accent shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 text-coy-accent shrink-0" />
                  )}
                  <span className="truncate">{item.profile.collegeOrCity}</span>
                </div>

                <p className="text-xs text-white/75 line-clamp-1 mt-1">
                  {item.profile.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
