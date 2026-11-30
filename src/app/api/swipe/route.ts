import { NextRequest, NextResponse } from "next/server";
import { recordSwipe } from "@/lib/store";
import { SwipeDirection } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetUserId, direction } = body as {
      targetUserId?: string;
      direction?: SwipeDirection;
    };

    if (!targetUserId || typeof targetUserId !== "string") {
      return NextResponse.json(
        { error: "targetUserId is required." },
        { status: 400 }
      );
    }

    if (direction !== "like" && direction !== "pass") {
      return NextResponse.json(
        { error: "direction must be 'like' or 'pass'." },
        { status: 400 }
      );
    }

    const result = recordSwipe(targetUserId, direction);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to record swipe.";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
