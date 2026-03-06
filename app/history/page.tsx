"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import WalkCard from "@/components/WalkCard";
import { Walk, WalkSummary } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function HistoryPage() {
  const [walks, setWalks] = useState<WalkSummary[]>([]);
  const [selectedWalk, setSelectedWalk] = useState<Walk | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWalks = useCallback(async () => {
    try {
      const res = await fetch("/api/walks");
      if (res.ok) {
        const data = await res.json();
        setWalks(data);
      }
    } catch {
      // API未接続時
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWalks();
  }, [fetchWalks]);

  const handleSelect = async (id: string) => {
    try {
      const res = await fetch(`/api/walks/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedWalk(data);
      }
    } catch {
      // エラー
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("この散歩記録を削除しますか？")) return;

    try {
      const res = await fetch(`/api/walks/${id}`, { method: "DELETE" });
      if (res.ok) {
        setWalks((prev) => prev.filter((w) => w.id !== id));
        if (selectedWalk?.id === id) setSelectedWalk(null);
      }
    } catch {
      // エラー
    }
  };

  return (
    <div className="min-h-dvh bg-[#0a0a0a]">
      {/* ヘッダー */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-zinc-400 text-sm active:opacity-70">
            ← 戻る
          </Link>
          <h1 className="text-white font-bold">散歩履歴</h1>
          <Link href="/art" className="text-[#00FF88] text-sm active:opacity-70">
            アート
          </Link>
        </div>
      </header>

      {/* 詳細マップ */}
      {selectedWalk && (
        <div className="relative h-[40vh] border-b border-zinc-800">
          <MapView
            points={selectedWalk.points}
            showRoute={true}
            interactive={true}
            center={
              selectedWalk.points.length > 0
                ? [selectedWalk.points[0].lat, selectedWalk.points[0].lng]
                : undefined
            }
          />
          <button
            onClick={() => setSelectedWalk(null)}
            className="absolute top-3 right-3 z-[1000] bg-black/80 text-zinc-400 rounded-full w-8 h-8 flex items-center justify-center text-sm active:opacity-70"
          >
            ✕
          </button>
        </div>
      )}

      {/* 一覧 */}
      <div className="p-4 space-y-3">
        {loading ? (
          <p className="text-center text-zinc-500 py-8">読み込み中...</p>
        ) : walks.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-zinc-500 mb-4">まだ散歩記録がありません</p>
            <Link
              href="/"
              className="inline-block px-6 py-3 rounded-full bg-[#00FF88] text-black font-bold text-sm active:scale-95 transition-transform"
            >
              散歩をはじめる
            </Link>
          </div>
        ) : (
          walks.map((walk) => (
            <WalkCard
              key={walk.id}
              walk={walk}
              onSelect={handleSelect}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
