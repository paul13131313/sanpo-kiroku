"use client";

import { useState } from "react";
import { RecordingState } from "@/hooks/useWalkRecorder";
import { Walk, WalkSummary } from "@/lib/types";
import { formatDistance, formatDuration, estimateCalories } from "@/lib/geo";
import Link from "next/link";

type RecordOverlayProps = {
  state: RecordingState;
  elapsedSec: number;
  distanceM: number;
  recentWalks: WalkSummary[];
  onStart: () => void;
  onStop: () => void;
  onSave: (title?: string) => void;
  onDiscard: () => void;
  result: Walk | null;
};

export default function RecordOverlay({
  state,
  elapsedSec,
  distanceM,
  recentWalks,
  onStart,
  onStop,
  onSave,
  onDiscard,
  result,
}: RecordOverlayProps) {
  const [title, setTitle] = useState("");

  if (state === "recording") {
    return (
      <div className="absolute inset-x-0 top-0 z-[1000] pointer-events-none">
        <div className="pointer-events-auto mx-4 mt-4 editorial-card">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D73C3C] animate-[blink-rec_1s_ease-in-out_infinite]" />
              <span className="text-xs text-[#D73C3C] font-bold tracking-wider uppercase">
                Recording
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Time</p>
                <p className="text-2xl font-bold text-[#262626] tabular-nums serif-heading">
                  {formatDuration(elapsedSec)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Distance</p>
                <p className="text-2xl font-bold text-[#D73C3C] tabular-nums serif-heading">
                  {formatDistance(distanceM)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-8 inset-x-0 flex justify-center pointer-events-auto">
          <button
            onClick={onStop}
            className="pill-btn bg-[#D73C3C] text-white min-h-[56px] px-12 text-base shadow-lg"
          >
            Stop Recording
          </button>
        </div>
      </div>
    );
  }

  if (state === "finished" && result) {
    return (
      <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-[#262626]/40 backdrop-blur-sm">
        <div className="mx-4 w-full max-w-sm editorial-card">
          <div className="p-6">
            <h2 className="serif-heading text-2xl text-[#262626] mb-1">
              Walk Complete
            </h2>
            <div className="w-12 h-0.5 bg-[#D73C3C] mb-4" />

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center border border-[#c4bfb6] rounded p-2">
                <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Dist</p>
                <p className="text-base font-bold text-[#D73C3C] serif-heading">
                  {formatDistance(result.distanceM)}
                </p>
              </div>
              <div className="text-center border border-[#c4bfb6] rounded p-2">
                <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">Time</p>
                <p className="text-base font-bold text-[#262626] serif-heading">
                  {formatDuration(result.durationSec)}
                </p>
              </div>
              <div className="text-center border border-[#c4bfb6] rounded p-2">
                <p className="text-[10px] text-[#8a847a] tracking-wider uppercase">kcal</p>
                <p className="text-base font-bold text-[#262626] serif-heading">
                  {estimateCalories(result.distanceM, result.durationSec)}
                </p>
              </div>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="メモを追加（任意）"
              className="w-full rounded border border-[#c4bfb6] bg-[#f5f2ed] px-3 py-2 text-sm text-[#262626] placeholder-[#8a847a] mb-4 outline-none focus:border-[#D73C3C] transition-colors"
            />

            <div className="flex gap-3">
              <button
                onClick={onDiscard}
                className="flex-1 pill-btn border border-[#c4bfb6] bg-white text-[#8a847a] min-h-[48px]"
              >
                Discard
              </button>
              <button
                onClick={() => onSave(title || undefined)}
                className="flex-1 pill-btn bg-[#262626] text-white min-h-[48px]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // idle状態
  return (
    <div className="absolute inset-x-0 bottom-0 z-[1000] pointer-events-none">
      <div className="pointer-events-auto mx-4 mb-4 editorial-card">
        <div className="p-4">
          <div className="flex gap-2 mb-4">
            <Link
              href="/history"
              className="flex-1 text-center py-2.5 rounded border border-[#c4bfb6] text-[#262626] text-xs font-bold active:scale-95 transition-transform tracking-wider uppercase"
            >
              History
            </Link>
            <Link
              href="/art"
              className="flex-1 text-center py-2.5 rounded border border-[#c4bfb6] text-[#262626] text-xs font-bold active:scale-95 transition-transform tracking-wider uppercase"
            >
              Art Mode
            </Link>
          </div>

          {recentWalks.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] text-[#8a847a] mb-2 tracking-wider uppercase">Recent</p>
              <div className="space-y-1.5">
                {recentWalks.slice(0, 3).map((w) => (
                  <div key={w.id} className="flex justify-between items-center text-xs border-b border-[#c4bfb6]/50 pb-1.5">
                    <span className="text-[#8a847a]">
                      {new Date(w.startedAt).toLocaleDateString("ja-JP", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="text-[#D73C3C] font-bold">
                      {formatDistance(w.distanceM)}
                    </span>
                    <span className="text-[#8a847a]">
                      {formatDuration(w.durationSec)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={onStart}
            className="w-full pill-btn bg-[#262626] text-white min-h-[56px] text-base shadow-md animate-[pulse-soft_2s_ease-in-out_infinite]"
          >
            Start Walk
          </button>
        </div>
      </div>
    </div>
  );
}
