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
        {/* 上部: 経過情報 */}
        <div className="pointer-events-auto mx-4 mt-4 rounded-2xl bg-black/80 backdrop-blur-md p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm text-red-400 font-medium">記録中</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-400">経過時間</p>
              <p className="text-2xl font-bold text-white tabular-nums">
                {formatDuration(elapsedSec)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">距離</p>
              <p className="text-2xl font-bold text-[#00FF88] tabular-nums">
                {formatDistance(distanceM)}
              </p>
            </div>
          </div>
        </div>

        {/* 下部: 終了ボタン */}
        <div className="fixed bottom-8 inset-x-0 flex justify-center pointer-events-auto">
          <button
            onClick={onStop}
            className="min-h-[56px] px-12 rounded-full bg-red-600 text-white text-lg font-bold shadow-lg shadow-red-600/30 active:scale-95 transition-transform"
          >
            散歩終了
          </button>
        </div>
      </div>
    );
  }

  if (state === "finished" && result) {
    return (
      <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="mx-4 w-full max-w-sm rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
          <h2 className="text-xl font-bold text-white mb-4">散歩完了!</h2>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center">
              <p className="text-xs text-zinc-400">距離</p>
              <p className="text-lg font-bold text-[#00FF88]">
                {formatDistance(result.distanceM)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-400">時間</p>
              <p className="text-lg font-bold text-white">
                {formatDuration(result.durationSec)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-zinc-400">カロリー</p>
              <p className="text-lg font-bold text-orange-400">
                {estimateCalories(result.distanceM, result.durationSec)}kcal
              </p>
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="メモを追加（任意）"
            className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder-zinc-500 mb-4 outline-none focus:border-[#00FF88]"
          />

          <div className="flex gap-3">
            <button
              onClick={onDiscard}
              className="flex-1 min-h-[48px] rounded-xl bg-zinc-800 text-zinc-400 text-sm font-medium active:scale-95 transition-transform"
            >
              やり直す
            </button>
            <button
              onClick={() => onSave(title || undefined)}
              className="flex-1 min-h-[48px] rounded-xl bg-[#00FF88] text-black text-sm font-bold active:scale-95 transition-transform"
            >
              保存する
            </button>
          </div>
        </div>
      </div>
    );
  }

  // idle状態
  return (
    <div className="absolute inset-x-0 bottom-0 z-[1000] pointer-events-none">
      <div className="pointer-events-auto mx-4 mb-4 rounded-2xl bg-black/80 backdrop-blur-md p-4">
        {/* ナビゲーション */}
        <div className="flex gap-2 mb-4">
          <Link
            href="/history"
            className="flex-1 text-center py-2 rounded-lg bg-zinc-800/80 text-zinc-300 text-sm font-medium active:scale-95 transition-transform"
          >
            履歴
          </Link>
          <Link
            href="/art"
            className="flex-1 text-center py-2 rounded-lg bg-zinc-800/80 text-zinc-300 text-sm font-medium active:scale-95 transition-transform"
          >
            アート
          </Link>
        </div>

        {/* 直近の散歩 */}
        {recentWalks.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-zinc-500 mb-2">最近の散歩</p>
            <div className="space-y-2">
              {recentWalks.slice(0, 3).map((w) => (
                <div key={w.id} className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">
                    {new Date(w.startedAt).toLocaleDateString("ja-JP", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="text-[#00FF88] font-medium">
                    {formatDistance(w.distanceM)}
                  </span>
                  <span className="text-zinc-500">
                    {formatDuration(w.durationSec)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* スタートボタン */}
        <button
          onClick={onStart}
          className="w-full min-h-[56px] rounded-full bg-[#00FF88] text-black text-lg font-bold shadow-lg shadow-[#00FF88]/20 active:scale-95 transition-transform"
        >
          散歩スタート
        </button>
      </div>
    </div>
  );
}
