import { NextResponse } from "next/server";
import { saveWalk, getWalks } from "@/lib/kv";
import { Walk } from "@/lib/types";

export async function GET() {
  try {
    const walks = await getWalks();
    return NextResponse.json(walks);
  } catch (err) {
    console.error("GET /api/walks error:", err);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: Request) {
  const walk: Walk = await request.json();

  if (!walk.id || !walk.points || walk.points.length === 0) {
    return NextResponse.json({ error: "Invalid walk data" }, { status: 400 });
  }

  try {
    await saveWalk(walk);
    return NextResponse.json({ success: true, id: walk.id });
  } catch (err) {
    console.error("POST /api/walks error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
