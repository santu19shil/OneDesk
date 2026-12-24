"use client";

import { useEffect, useRef } from "react";
import { renderScan, validCorners, type Corners, type Point } from "@/lib/document-scanner";
import type { ScanPage } from "@/lib/scanner-export";

const cornerNames = ["Top left", "Top right", "Bottom right", "Bottom left"];
export function CropEditor({ page, onChange }: { page: ScanPage; onChange: (corners: Corners) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const scale = Math.min(1, 900 / Math.max(page.source.width, page.source.height));
    el.width = Math.max(1, Math.round(page.source.width * scale));
    el.height = Math.max(1, Math.round(page.source.height * scale));
    el.getContext("2d")?.drawImage(page.source, 0, 0, el.width, el.height);
  }, [page.source]);
  function move(index: number, point: Point) {
    const next = page.corners.map((p, i) => i === index ? {
      x: Math.max(0, Math.min(1, point.x)), y: Math.max(0, Math.min(1, point.y)),
    } : p) as Corners;
    if (validCorners(next)) onChange(next);
  }
  return <div className="scanner-crop">
    <canvas ref={canvas} aria-label="Original image with adjustable crop corners" role="img"/>
    <svg className="scanner-crop-outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={page.corners.map(p => `${p.x * 100},${p.y * 100}`).join(" ")}/>
    </svg>
    {page.corners.map((point, index) => <button key={index} type="button" className="scanner-corner"
      style={{ left: point.x * 100 + "%", top: point.y * 100 + "%" }} aria-label={cornerNames[index] + " crop corner. Use arrow keys to adjust."}
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const rect = e.currentTarget.parentElement!.getBoundingClientRect();
        move(index, { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height });
      }}
      onPointerUp={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
      onKeyDown={e => {
        const delta = e.shiftKey ? .02 : .005;
        const directions: Record<string, Point> = { ArrowLeft: { x: -delta, y: 0 }, ArrowRight: { x: delta, y: 0 }, ArrowUp: { x: 0, y: -delta }, ArrowDown: { x: 0, y: delta } };
        const d = directions[e.key];
        if (d) { e.preventDefault(); move(index, { x: point.x + d.x, y: point.y + d.y }); }
      }}/>)}
  </div>;
}

export function ScanPreview({ page, small = false }: { page: ScanPage; small?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { corners, settings, thumbnail, source } = page;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const target = canvas.current;
      if (!target) return;
      let result: HTMLCanvasElement | undefined;
      try {
        result = renderScan(small ? thumbnail : source, corners, settings, small ? 260 : 850);
        target.width = result.width; target.height = result.height;
        target.getContext("2d")?.drawImage(result, 0, 0);
      } catch { target.width = target.height = 1; }
      finally { if (result) result.width = result.height = 0; }
    }, small ? 0 : 120);
    return () => window.clearTimeout(timer);
  }, [corners, settings, thumbnail, source, small]);
  return <canvas ref={canvas} className="scanner-preview" role="img" aria-label={"Preview of " + page.name}/>;
}

