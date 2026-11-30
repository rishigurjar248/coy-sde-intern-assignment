import { NextResponse } from "next/server";
import { resetState } from "@/lib/store";

export async function POST() {
  try {
    resetState();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset demo state." },
      { status: 500 }
    );
  }
}
