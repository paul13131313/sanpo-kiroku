"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { nanoid } from "nanoid";
import { WalkPoint, Walk } from "@/lib/types";
import { haversineMeters, totalDistanceM } from "@/lib/geo";

export type RecordingState = "idle" | "recording" | "finished";

export function useWalkRecorder() {
  const [state, setState] = useState<RecordingState>("idle");
  const [points, setPoints] = useState<WalkPoint[]>([]);
  const [currentPos, setCurrentPos] = useState<WalkPoint | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceM, setDistanceM] = useState(0);

  const watchIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastRecordedRef = useRef<number>(0); // 最後にポイントを記録した時刻
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const pointsRef = useRef<WalkPoint[]>([]);

  // WakeLockの取得
  const requestWakeLock = useCallback(async () => {
    try {
      if ("wakeLock" in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
      }
    } catch {
      // WakeLockが取得できない場合は無視
    }
  }, []);

  // WakeLockの解放
  const releaseWakeLock = useCallback(() => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release();
      wakeLockRef.current = null;
    }
  }, []);

  // 記録開始
  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      alert("GPS機能が利用できません");
      return;
    }

    const now = Date.now();
    startTimeRef.current = now;
    lastRecordedRef.current = 0;
    pointsRef.current = [];
    setPoints([]);
    setElapsedSec(0);
    setDistanceM(0);
    setState("recording");
    requestWakeLock();

    // 経過時間タイマー
    timerRef.current = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    // GPS監視開始
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const point: WalkPoint = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          timestamp: Date.now(),
        };

        setCurrentPos(point);

        const now = Date.now();
        // 2秒間隔でのみ記録
        if (now - lastRecordedRef.current < 2000) return;

        // 5m未満の移動は無視
        const prev = pointsRef.current;
        if (prev.length > 0) {
          const dist = haversineMeters(prev[prev.length - 1], point);
          if (dist < 5) return;
        }

        lastRecordedRef.current = now;
        const newPoints = [...prev, point];
        pointsRef.current = newPoints;
        setPoints(newPoints);
        setDistanceM(totalDistanceM(newPoints));
      },
      (error) => {
        console.error("GPS error:", error.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000,
      }
    );
  }, [requestWakeLock]);

  // 記録終了
  const stop = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    releaseWakeLock();
    setState("finished");
  }, [releaseWakeLock]);

  // 結果をWalkオブジェクトとして取得
  const getResult = useCallback((): Walk | null => {
    const pts = pointsRef.current;
    if (pts.length === 0) return null;

    const endedAt = Date.now();
    const durationSec = Math.floor((endedAt - startTimeRef.current) / 1000);

    return {
      id: nanoid(),
      startedAt: startTimeRef.current,
      endedAt,
      durationSec,
      distanceM: totalDistanceM(pts),
      points: pts,
    };
  }, []);

  // リセット
  const reset = useCallback(() => {
    pointsRef.current = [];
    setPoints([]);
    setCurrentPos(null);
    setElapsedSec(0);
    setDistanceM(0);
    setState("idle");
  }, []);

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      releaseWakeLock();
    };
  }, [releaseWakeLock]);

  return {
    state,
    points,
    currentPos,
    elapsedSec,
    distanceM,
    start,
    stop,
    getResult,
    reset,
  };
}
