"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Walk } from "@/lib/types";

type ArtStyle = {
  bgColor: string;
  lineColor: "single" | "gradient" | "random";
  singleColor: string;
  lineWidth: number;
  opacity: number;
  glow: boolean;
};

type ArtCanvasProps = {
  walks: Walk[];
};

const DEFAULT_STYLE: ArtStyle = {
  bgColor: "#000000",
  lineColor: "gradient",
  singleColor: "#00FF88",
  lineWidth: 2,
  opacity: 0.6,
  glow: true,
};

function hslColor(index: number, total: number): string {
  const hue = (index / total) * 360;
  return `hsl(${hue}, 80%, 60%)`;
}

function randomColor(): string {
  const hue = Math.random() * 360;
  return `hsl(${hue}, 70%, 60%)`;
}

export default function ArtCanvas({ walks }: ArtCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [style, setStyle] = useState<ArtStyle>(DEFAULT_STYLE);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(walks.map((w) => w.id)));

  const selectedWalks = walks.filter((w) => selectedIds.has(w.id));

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;

    // 背景
    ctx.fillStyle = style.bgColor;
    ctx.fillRect(0, 0, W, H);

    if (selectedWalks.length === 0) return;

    // 全ポイントからバウンディングボックスを計算
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;

    for (const walk of selectedWalks) {
      for (const p of walk.points) {
        minLat = Math.min(minLat, p.lat);
        maxLat = Math.max(maxLat, p.lat);
        minLng = Math.min(minLng, p.lng);
        maxLng = Math.max(maxLng, p.lng);
      }
    }

    const latRange = maxLat - minLat || 0.001;
    const lngRange = maxLng - minLng || 0.001;

    // アスペクト比を保ちながらスケーリング
    const padding = 40;
    const availW = W - padding * 2;
    const availH = H - padding * 2;
    const scale = Math.min(availW / lngRange, availH / latRange);
    const offsetX = padding + (availW - lngRange * scale) / 2;
    const offsetY = padding + (availH - latRange * scale) / 2;

    function toCanvas(lat: number, lng: number): [number, number] {
      const x = offsetX + (lng - minLng) * scale;
      const y = offsetY + (maxLat - lat) * scale; // Y軸反転
      return [x, y];
    }

    // グロー効果
    if (style.glow) {
      ctx.shadowBlur = 8;
    }

    // 各ルートを描画
    selectedWalks.forEach((walk, walkIndex) => {
      if (walk.points.length < 2) return;

      ctx.beginPath();
      ctx.lineWidth = style.lineWidth;
      ctx.globalAlpha = style.opacity;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      let strokeColor: string;
      if (style.lineColor === "single") {
        strokeColor = style.singleColor;
      } else if (style.lineColor === "gradient") {
        strokeColor = hslColor(walkIndex, selectedWalks.length);
      } else {
        strokeColor = randomColor();
      }

      ctx.strokeStyle = strokeColor;
      if (style.glow) {
        ctx.shadowColor = strokeColor;
      }

      const [sx, sy] = toCanvas(walk.points[0].lat, walk.points[0].lng);
      ctx.moveTo(sx, sy);

      for (let i = 1; i < walk.points.length; i++) {
        const [x, y] = toCanvas(walk.points[i].lat, walk.points[i].lng);
        ctx.lineTo(x, y);
      }

      ctx.stroke();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }, [selectedWalks, style]);

  useEffect(() => {
    draw();
  }, [draw]);

  // ウィンドウリサイズ時に再描画
  useEffect(() => {
    const handleResize = () => draw();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [draw]);

  // 選択されたIDが変わったときにwalksの変更を反映
  useEffect(() => {
    setSelectedIds(new Set(walks.map((w) => w.id)));
  }, [walks]);

  const savePng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sanpo-art-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }, []);

  const toggleWalk = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(walks.map((w) => w.id)));
  const selectNone = () => setSelectedIds(new Set());

  return (
    <div className="flex flex-col h-full">
      {/* Canvas */}
      <div className="flex-1 relative">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />
      </div>

      {/* コントロールパネル */}
      <div className="bg-zinc-900 border-t border-zinc-800 p-4 space-y-4 max-h-[45vh] overflow-y-auto">
        {/* ルート選択 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-zinc-400 font-medium">ルート選択</p>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-xs text-[#00FF88] active:opacity-70">全選択</button>
              <button onClick={selectNone} className="text-xs text-zinc-500 active:opacity-70">全解除</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {walks.map((w, i) => (
              <button
                key={w.id}
                onClick={() => toggleWalk(w.id)}
                className={`text-xs px-2 py-1 rounded-md transition-colors ${
                  selectedIds.has(w.id)
                    ? "bg-[#00FF88]/20 text-[#00FF88] border border-[#00FF88]/30"
                    : "bg-zinc-800 text-zinc-500 border border-zinc-700"
                }`}
              >
                {new Date(w.startedAt).toLocaleDateString("ja-JP", { month: "short", day: "numeric" })}
                {` #${i + 1}`}
              </button>
            ))}
          </div>
        </div>

        {/* スタイル設定 */}
        <div className="grid grid-cols-2 gap-3">
          {/* 背景色 */}
          <div>
            <p className="text-xs text-zinc-400 mb-1">背景色</p>
            <div className="flex gap-1">
              {["#000000", "#FFFFFF", "#1a1a2e"].map((c) => (
                <button
                  key={c}
                  onClick={() => setStyle((s) => ({ ...s, bgColor: c }))}
                  className={`w-8 h-8 rounded-md border-2 transition-colors ${
                    style.bgColor === c ? "border-[#00FF88]" : "border-zinc-700"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* 線の色 */}
          <div>
            <p className="text-xs text-zinc-400 mb-1">線の色</p>
            <select
              value={style.lineColor}
              onChange={(e) => setStyle((s) => ({ ...s, lineColor: e.target.value as ArtStyle["lineColor"] }))}
              className="w-full bg-zinc-800 border border-zinc-700 text-white text-xs rounded-md px-2 py-1.5 outline-none"
            >
              <option value="gradient">日付グラデーション</option>
              <option value="single">単色</option>
              <option value="random">ランダム</option>
            </select>
          </div>

          {/* 線の太さ */}
          <div>
            <p className="text-xs text-zinc-400 mb-1">線の太さ: {style.lineWidth}px</p>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={style.lineWidth}
              onChange={(e) => setStyle((s) => ({ ...s, lineWidth: Number(e.target.value) }))}
              className="w-full accent-[#00FF88]"
            />
          </div>

          {/* 透明度 */}
          <div>
            <p className="text-xs text-zinc-400 mb-1">透明度: {style.opacity.toFixed(1)}</p>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={style.opacity}
              onChange={(e) => setStyle((s) => ({ ...s, opacity: Number(e.target.value) }))}
              className="w-full accent-[#00FF88]"
            />
          </div>
        </div>

        {/* グロー効果 */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-400">グロー（発光）効果</p>
          <button
            onClick={() => setStyle((s) => ({ ...s, glow: !s.glow }))}
            className={`w-10 h-6 rounded-full transition-colors ${
              style.glow ? "bg-[#00FF88]" : "bg-zinc-700"
            }`}
          >
            <span
              className={`block w-4 h-4 rounded-full bg-white shadow transition-transform mx-1 ${
                style.glow ? "translate-x-4" : ""
              }`}
            />
          </button>
        </div>

        {/* 保存ボタン */}
        <button
          onClick={savePng}
          className="w-full min-h-[48px] rounded-xl bg-[#00FF88] text-black text-sm font-bold active:scale-95 transition-transform"
        >
          PNG画像として保存
        </button>
      </div>
    </div>
  );
}
