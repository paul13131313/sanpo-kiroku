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
    <div className="h-dvh flex flex-col bg-[#DBD6CD]">
      {/* ヘッダー */}
      <header className="shrink-0 bg-white/90 backdrop-blur-md border-b border-[#c4bfb6] px-4 py-3">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-[#8a847a] text-xs font-medium active:opacity-70"
          >
            ← Back
          </Link>
          <h1 className="serif-heading text-[#262626] text-lg">
            Art Mode
          </h1>
          <Link
            href="/history"
            className="text-[#D73C3C] text-xs font-medium active:opacity-70"
          >
            History →
          </Link>
        </div>
      </header>

      {/* メインコンテンツ */}
      <div className="flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#8a847a]">Loading...</p>
          </div>
        ) : walks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <p className="text-[#8a847a] mb-4 text-center">
              No walk data yet
            </p>
            <Link
              href="/"
              className="pill-btn bg-[#262626] text-white"
            >
              Start Walk
            </Link>
          </div>
        ) : (
          <ArtCanvas walks={walks} />
        )}
      </div>
    </div>
  );
}
