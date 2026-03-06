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
  bgColor: "#DBD6CD",
  lineColor: "gradient",
  singleColor: "#D73C3C",
  lineWidth: 2,
  opacity: 0.7,
  glow: false,
};

function hslColor(index: number, total: number): string {
  const hue = (index / total) * 360;
  return `hsl(${hue}, 50%, 45%)`;
}

function randomColor(): string {
  const hue = Math.random() * 360;
  return `hsl(${hue}, 45%, 45%)`;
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

    ctx.fillStyle = style.bgColor;
    ctx.fillRect(0, 0, W, H);

    // 方眼紙テクスチャ
    ctx.strokeStyle = "rgba(0, 0, 0, 0.06)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    if (selectedWalks.length === 0) return;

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

    const padding = 40;
    const availW = W - padding * 2;
    const availH = H - padding * 2;
    const scale = Math.min(availW / lngRange, availH / latRange);
    const offsetX = padding + (availW - lngRange * scale) / 2;
    const offsetY = padding + (availH - latRange * scale) / 2;

    function toCanvas(lat: number, lng: number): [number, number] {
      const x = offsetX + (lng - minLng) * scale;
      const y = offsetY + (maxLat - lat) * scale;
      return [x, y];
    }

    if (style.glow) {
      ctx.shadowBlur = 6;
    }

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

  useEffect(() => {
    const handleResize = () => draw();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [draw]);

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
      <div className="bg-white border-t border-[#c4bfb6] p-4 space-y-4 max-h-[45vh] overflow-y-auto">
        {/* ルート選択 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-[#8a847a] font-bold tracking-wider uppercase">Select Routes</p>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-[10px] text-[#D73C3C] active:opacity-70 tracking-wider uppercase font-bold">All</button>
              <button onClick={selectNone} className="text-[10px] text-[#8a847a] active:opacity-70 tracking-wider uppercase font-bold">None</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {walks.map((w, i) => (
              <button
                key={w.id}
                onClick={() => toggleWalk(w.id)}
                className={`text-xs px-2 py-1 rounded transition-colors ${
                  selectedIds.has(w.id)
                    ? "bg-[#262626] text-white"
                    : "bg-[#f5f2ed] text-[#8a847a] border border-[#c4bfb6]"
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
          <div>
            <p className="text-[10px] text-[#8a847a] mb-1 tracking-wider uppercase">Background</p>
            <div className="flex gap-1">
              {["#DBD6CD", "#FFFFFF", "#262626"].map((c) => (
                <button
                  key={c}
                  onClick={() => setStyle((s) => ({ ...s, bgColor: c }))}
                  className={`w-8 h-8 rounded border-2 transition-colors ${
                    style.bgColor === c ? "border-[#D73C3C]" : "border-[#c4bfb6]"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-[#8a847a] mb-1 tracking-wider uppercase">Line Color</p>
            <select
              value={style.lineColor}
              onChange={(e) => setStyle((s) => ({ ...s, lineColor: e.target.value as ArtStyle["lineColor"] }))}
              className="w-full bg-white border border-[#c4bfb6] text-[#262626] text-xs rounded px-2 py-1.5 outline-none focus:border-[#D73C3C]"
            >
              <option value="gradient">Gradient</option>
              <option value="single">Single</option>
              <option value="random">Random</option>
            </select>
          </div>

          <div>
            <p className="text-[10px] text-[#8a847a] mb-1 tracking-wider uppercase">Width: {style.lineWidth}px</p>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={style.lineWidth}
              onChange={(e) => setStyle((s) => ({ ...s, lineWidth: Number(e.target.value) }))}
              className="w-full accent-[#D73C3C]"
            />
          </div>

          <div>
            <p className="text-[10px] text-[#8a847a] mb-1 tracking-wider uppercase">Opacity: {style.opacity.toFixed(1)}</p>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={style.opacity}
              onChange={(e) => setStyle((s) => ({ ...s, opacity: Number(e.target.value) }))}
              className="w-full accent-[#D73C3C]"
            />
          </div>
        </div>

        {/* 保存ボタン */}
        <button
          onClick={savePng}
          className="w-full pill-btn bg-[#262626] text-white min-h-[48px]"
        >
          Save as PNG
        </button>
      </div>
    </div>
  );
}
