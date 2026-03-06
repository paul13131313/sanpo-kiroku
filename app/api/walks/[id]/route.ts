import { NextResponse } from "next/server";
import { getWalk, deleteWalk } from "@/lib/kv";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const walk = await getWalk(id);
    if (!walk) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(walk);
  } catch (err) {
    console.error("GET /api/walks/[id] error:", err);
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await deleteWalk(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/walks/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
