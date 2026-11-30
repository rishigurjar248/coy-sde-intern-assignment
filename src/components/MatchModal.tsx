"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { PublicProfile } from "@/lib/types";

interface MatchModalProps {
  profile: PublicProfile | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export default function MatchModal({
  profile,
  onClose,
  onViewMatches,
}: MatchModalProps) {
  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.85, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 16, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="w-full max-w-[380px] rounded-3xl bg-gradient-to-b from-[#1E1624] via-coy-card to-coy-bg border border-coy-accent/40 p-6 text-center shadow-[0_0_60px_rgba(255,59,107,0.3)] relative overflow-hidden"
          >
            {/* Ambient Glow */}
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-coy-accent/25 blur-3xl pointer-events-none" />

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coy-accent/15 border border-coy-accent/30 text-coy-accent text-xs font-semibold mb-4">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mutual Crush Unlocked</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-pink-200 to-coy-accent bg-clip-text text-transparent">
              It&apos;s a match!
            </h2>
            <p className="text-sm text-white/75 mt-2">
              You and <span className="text-white font-semibold">{profile.name}</span>{" "}
              both secretly liked each other.
            </p>

            {/* Avatar Pair */}
            <div className="my-7 flex items-center justify-center relative">
              <div className="w-24 h-24 rounded-full border-2 border-white/20 bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-xl font-bold text-white shadow-lg -mr-3 z-10">
                You
              </div>

              <div className="w-10 h-10 rounded-full bg-coy-accent text-white flex items-center justify-center shadow-lg z-20 border-2 border-coy-bg">
                <Heart className="w-5 h-5 fill-current" />
              </div>

              <img
                src={profile.photo}
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover border-2 border-coy-accent shadow-lg -ml-3 z-10"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={onViewMatches}
                className="w-full py-3.5 px-4 rounded-2xl bg-coy-accent hover:bg-coy-accentHover text-white font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>View Mutual Matches</span>
              </button>

              <button
                onClick={onClose}
                className="w-full py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white/80 font-medium text-sm flex items-center justify-center gap-1.5 transition"
              >
                <span>Keep Discovering</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
