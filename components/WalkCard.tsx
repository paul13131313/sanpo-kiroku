"use client";

import { WalkSummary } from "@/lib/types";
import { formatDistance, formatDuration } from "@/lib/geo";

type WalkCardProps = {
  walk: WalkSummary;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export default function WalkCard({ walk, onSelect, onDelete }: WalkCardProps) {
  const date = new Date(walk.startedAt);
  const dateStr = date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timeStr = date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      onClick={() => onSelect(walk.id)}
      className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-sm text-zinc-400">{dateStr}</p>
          <p className="text-xs text-zinc-500">{timeStr}</p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(walk.id);
          }}
          className="text-zinc-600 hover:text-red-400 text-sm px-2 py-1 rounded transition-colors"
        >
          削除
        </button>
      </div>

      {walk.title && (
        <p className="text-white text-sm mb-2">{walk.title}</p>
      )}

      <div className="flex gap-4">
        <div>
          <p className="text-xs text-zinc-500">距離</p>
          <p className="text-base font-bold text-[#00FF88]">
            {formatDistance(walk.distanceM)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">時間</p>
          <p className="text-base font-bold text-white">
            {formatDuration(walk.durationSec)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">ポイント</p>
          <p className="text-base font-bold text-zinc-400">
            {walk.pointCount}
          </p>
        </div>
      </div>
    </div>
  );
}
