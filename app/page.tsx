"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useWalkRecorder } from "@/hooks/useWalkRecorder";
import RecordOverlay from "@/components/RecordOverlay";
import { Walk, WalkSummary } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function Home() {
  const recorder = useWalkRecorder();
  const [recentWalks, setRecentWalks] = useState<WalkSummary[]>([]);
  const [result, setResult] = useState<Walk | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchRecent = useCallback(async () => {
    try {
      const res = await fetch("/api/walks");
      if (res.ok) {
        const data = await res.json();
        setRecentWalks(data);
      }
    } catch {
      // API未接続時は空
    }
  }, []);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  useEffect(() => {
    if (recorder.state === "finished") {
      setResult(recorder.getResult());
    }
  }, [recorder.state, recorder.getResult]);

  const handleSave = async (title?: string) => {
    if (!result || saving) return;
    setSaving(true);

    const walkToSave = title ? { ...result, title } : result;

    try {
      const res = await fetch("/api/walks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(walkToSave),
      });

      if (res.ok) {
        recorder.reset();
        setResult(null);
        fetchRecent();
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    recorder.reset();
    setResult(null);
  };

  return (
    <div className="relative w-full h-dvh overflow-hidden">
      <MapView
        points={recorder.points}
        currentPos={recorder.currentPos}
        showRoute={recorder.state === "recording"}
      />
      <RecordOverlay
        state={recorder.state}
        elapsedSec={recorder.elapsedSec}
        distanceM={recorder.distanceM}
        recentWalks={recentWalks}
        onStart={recorder.start}
        onStop={recorder.stop}
        onSave={handleSave}
        onDiscard={handleDiscard}
        result={result}
      />
    </div>
  );
}
