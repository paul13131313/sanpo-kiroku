import { kv } from "@vercel/kv";
import { Walk, WalkSummary } from "./types";

const WALKS_LIST_KEY = "walks:list";

function walkKey(id: string): string {
  return `walk:${id}`;
}

export async function saveWalk(walk: Walk): Promise<void> {
  await kv.set(walkKey(walk.id), JSON.stringify(walk));
  const ids: string[] = (await kv.get<string[]>(WALKS_LIST_KEY)) || [];
  ids.unshift(walk.id);
  await kv.set(WALKS_LIST_KEY, JSON.stringify(ids));
}

export async function getWalks(): Promise<WalkSummary[]> {
  const ids: string[] = (await kv.get<string[]>(WALKS_LIST_KEY)) || [];
  const summaries: WalkSummary[] = [];

  for (const id of ids) {
    const raw = await kv.get<string>(walkKey(id));
    if (!raw) continue;
    const walk: Walk = typeof raw === "string" ? JSON.parse(raw) : raw;
    const { points, ...rest } = walk;
    summaries.push({ ...rest, pointCount: points.length });
  }

  return summaries;
}

export async function getWalk(id: string): Promise<Walk | null> {
  const raw = await kv.get<string>(walkKey(id));
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

export async function deleteWalk(id: string): Promise<void> {
  await kv.del(walkKey(id));
  const ids: string[] = (await kv.get<string[]>(WALKS_LIST_KEY)) || [];
  const filtered = ids.filter((i) => i !== id);
  await kv.set(WALKS_LIST_KEY, JSON.stringify(filtered));
}
