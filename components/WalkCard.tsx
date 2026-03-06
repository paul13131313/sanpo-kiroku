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
      className="editorial-card cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <p className="text-xs text-[#8a847a]">{dateStr}</p>
            <p className="text-[10px] text-[#c4bfb6]">{timeStr}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(walk.id);
            }}
            className="text-[#c4bfb6] hover:text-[#D73C3C] text-xs px-2 py-1 rounded transition-colors tracking-wider uppercase"
          >
            Delete
          </button>
        </div>

        {walk.title && (
          <p className="text-[#262626] text-sm mb-2 font-medium">{walk.title}</p>
        )}

        <div className="flex gap-4 pt-2 border-t border-[#c4bfb6]/50">
          <div>
            <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Dist</p>
            <p className="text-base font-bold text-[#D73C3C] serif-heading">
              {formatDistance(walk.distanceM)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Time</p>
            <p className="text-base font-bold text-[#262626] serif-heading">
              {formatDuration(walk.durationSec)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Pts</p>
            <p className="text-base font-bold text-[#262626] serif-heading">
              {walk.pointCount}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
