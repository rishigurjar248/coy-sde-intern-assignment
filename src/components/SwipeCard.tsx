"use client";

import React from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  useAnimation,
} from "framer-motion";
import { MapPin, GraduationCap, Sparkles } from "lucide-react";
import { PublicProfile, SwipeDirection } from "@/lib/types";

interface SwipeCardProps {
  profile: PublicProfile;
  isTop: boolean;
  stackIndex: number;
  onSwipe: (direction: SwipeDirection) => void;
  programmaticDirection: SwipeDirection | null;
}

const SWIPE_THRESHOLD = 105;

export default function SwipeCard({
  profile,
  isTop,
  stackIndex,
  onSwipe,
  programmaticDirection,
}: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useAnimation();

  const rotate = useTransform(x, [-220, 0, 220], [-16, 0, 16]);
  const likeOpacity = useTransform(x, [25, 110], [0, 1]);
  const passOpacity = useTransform(x, [-110, -25], [1, 0]);

  React.useEffect(() => {
    if (!isTop || !programmaticDirection) return;

    const targetX = programmaticDirection === "like" ? 520 : -520;
    const targetRotate = programmaticDirection === "like" ? 20 : -20;

    controls
      .start({
        x: targetX,
        y: 30,
        rotate: targetRotate,
        opacity: 0,
        transition: { duration: 0.28, ease: "easeOut" },
      })
      .then(() => {
        onSwipe(programmaticDirection);
      });
  }, [programmaticDirection, isTop, controls, onSwipe]);

  const handleDragEnd = async (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isTop) return;

    const offsetX = info.offset.x;
    const velocityX = info.velocity.x;

    if (offsetX > SWIPE_THRESHOLD || velocityX > 500) {
      await controls.start({
        x: 520,
        y: info.offset.y + 40,
        rotate: 22,
        opacity: 0,
        transition: { duration: 0.26, ease: "easeOut" },
      });
      onSwipe("like");
    } else if (offsetX < -SWIPE_THRESHOLD || velocityX < -500) {
      await controls.start({
        x: -520,
        y: info.offset.y + 40,
        rotate: -22,
        opacity: 0,
        transition: { duration: 0.26, ease: "easeOut" },
      });
      onSwipe("pass");
    } else {
      controls.start({
        x: 0,
        y: 0,
        rotate: 0,
        transition: { type: "spring", stiffness: 420, damping: 28 },
      });
    }
  };

  const isCollege =
    profile.collegeOrCity.includes("IIT") ||
    profile.collegeOrCity.includes("NIT") ||
    profile.collegeOrCity.includes("IIIT") ||
    profile.collegeOrCity.includes("BITS") ||
    profile.collegeOrCity.includes("College") ||
    profile.collegeOrCity.includes("University") ||
    profile.collegeOrCity.includes("NIFT") ||
    profile.collegeOrCity.includes("NID") ||
    profile.collegeOrCity.includes("AIIMS") ||
    profile.collegeOrCity.includes("COEP") ||
    profile.collegeOrCity.includes("SPA") ||
    profile.collegeOrCity.includes("SRCC") ||
    profile.collegeOrCity.includes("NLSIU") ||
    profile.collegeOrCity.includes("IISc") ||
    profile.collegeOrCity.includes("Jamia") ||
    profile.collegeOrCity.includes("Xavier");

  const scale = isTop ? 1 : Math.max(0.92, 1 - stackIndex * 0.04);
  const translateY = isTop ? 0 : stackIndex * 10;

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        y: isTop ? y : translateY,
        rotate: isTop ? rotate : 0,
        scale,
        zIndex: 30 - stackIndex,
      }}
      animate={controls}
      drag={isTop ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      className={`absolute inset-0 rounded-3xl overflow-hidden bg-coy-card border border-coy-border shadow-[0_18px_45px_rgba(0,0,0,0.65)] ${
        isTop ? "cursor-grab active:cursor-grabbing touch-none" : "pointer-events-none"
      }`}
    >
      {/* Profile Image */}
      <img
        src={profile.photo}
        alt={profile.name}
        draggable={false}
        className="w-full h-full object-cover object-center select-none"
      />

      {/* Top Subtle Gradient */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent pointer-events-none" />

      {/* Bottom Rich Gradient Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#09090D] via-[#09090D]/90 to-transparent pointer-events-none" />

      {/* LIKE Stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute top-7 left-6 border-[3px] border-emerald-400 text-emerald-400 font-extrabold text-2xl tracking-widest px-3.5 py-1 rounded-xl -rotate-12 bg-black/30 backdrop-blur-xs pointer-events-none"
        >
          LIKE
        </motion.div>
      )}

      {/* PASS Stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: passOpacity }}
          className="absolute top-7 right-6 border-[3px] border-rose-500 text-rose-500 font-extrabold text-2xl tracking-widest px-3.5 py-1 rounded-xl rotate-12 bg-black/30 backdrop-blur-xs pointer-events-none"
        >
          PASS
        </motion.div>
      )}

      {/* Privacy Badge */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] text-white/80">
        <Sparkles className="w-3 h-3 text-coy-accent" />
        <span>Secret Crush</span>
      </div>

      {/* Card Details */}
      <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col gap-2.5">
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {profile.name}
            </h2>
            <span className="text-xl font-medium text-white/80">
              {profile.age}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-white/75 mt-1">
            {isCollege ? (
              <GraduationCap className="w-3.5 h-3.5 text-coy-accent shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-coy-accent shrink-0" />
            )}
            <span>{profile.collegeOrCity}</span>
          </div>
        </div>

        <p className="text-sm text-white/85 leading-snug line-clamp-2">
          {profile.bio}
        </p>

        {/* Interests Pills */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/10 text-white/90 border border-white/10 backdrop-blur-sm"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
