"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Walk } from "@/lib/types";

const ArtCanvas = dynamic(() => import("@/components/ArtCanvas"), { ssr: false });

export default function ArtPage() {
  const [walks, setWalks] = useState<Walk[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      try {
        const listRes = await fetch("/api/walks");
        if (!listRes.ok) return;
        const summaries = await listRes.json();

        // 全ルートのpointsを取得
        const fullWalks: Walk[] = [];
        for (const s of summaries) {
          const res = await fetch(`/api/walks/${s.id}`);
          if (res.ok) {
            fullWalks.push(await res.json());
          }
        }
        setWalks(fullWalks);
      } catch {
        // API未接続時
      } finally {
        setLoading(false);
      }
    }

    fetchAll();
  }, []);

  return (
    <div className="h-dvh flex flex-col bg-[#0a0a0a]">
      {/* ヘッダー */}
      <header className="shrink-0 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-zinc-400 text-sm active:opacity-70">
            ← 戻る
          </Link>
          <h1 className="text-white font-bold">アートモード</h1>
          <Link href="/history" className="text-zinc-400 text-sm active:opacity-70">
            履歴
          </Link>
        </div>
      </header>

      {/* メインコンテンツ */}
      <div className="flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-zinc-500">読み込み中...</p>
          </div>
        ) : walks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <p className="text-zinc-500 mb-4 text-center">
              散歩記録がありません。<br />
              散歩を記録するとアートが生成できます。
            </p>
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-[#00FF88] text-black font-bold text-sm active:scale-95 transition-transform"
            >
              散歩をはじめる
            </Link>
          </div>
        ) : (
          <ArtCanvas walks={walks} />
        )}
      </div>
    </div>
  );
}
