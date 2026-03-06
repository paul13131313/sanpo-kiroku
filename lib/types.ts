export type WalkPoint = {
  lat: number;
  lng: number;
  timestamp: number; // Unix ms
};

export type Walk = {
  id: string;          // nanoid
  startedAt: number;   // Unix ms
  endedAt: number;     // Unix ms
  durationSec: number; // 秒
  distanceM: number;   // メートル
  points: WalkPoint[];
  title?: string;      // メモ（任意）
};

export type WalkSummary = Omit<Walk, "points"> & {
  pointCount: number;
};
