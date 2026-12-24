"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { decodeScan } from "@/lib/document-scanner";
import { cropPhoto, defaultCrop, type Crop } from "@/lib/photo-workflows";

export type StudioPhoto = { id: number; name: string; source: HTMLCanvasElement; crop: Crop };
export function useStudioPhotos() {
  const [photos, setPhotos] = useState<StudioPhoto[]>([]);
  const ref = useRef<StudioPhoto[]>([]), generation = useRef(0), serial = useRef(0), loading = useRef(false);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const commit = useCallback((next: StudioPhoto[]) => { ref.current = next; setPhotos(next); }, []);
  const clear = useCallback(() => {
    generation.current++; loading.current = false;
    ref.current.forEach(p => { p.source.width = p.source.height = 0; });
    commit([]); setBusy(false); setMessage("Workspace cleared.");
  }, [commit]);
  useEffect(() => () => {
    generation.current++;
    ref.current.forEach(p => { p.source.width = p.source.height = 0; }); ref.current = [];
  }, []);
  async function add(files: FileList | File[] | null) {
    if (!files?.length || loading.current) return;
    const list = Array.from(files), token = generation.current, errors: string[] = [];
    loading.current = true; setBusy(true); setMessage("");
    for (const file of list) {
      try {
        if (ref.current.length >= 30) { errors.push("Maximum 30 photos per workspace."); break; }
        const source = await decodeScan(file);
        if (token !== generation.current) { source.width = source.height = 0; return; }
        const pixels = ref.current.reduce((n, p) => n + p.source.width * p.source.height, 0);
        if (pixels + source.width * source.height > 24_000_000) {
          source.width = source.height = 0; errors.push("Memory limit reached. Clear the workspace or use smaller images."); break;
        }
        commit([...ref.current, { id: ++serial.current, name: file.name, source, crop: defaultCrop() }]);
      } catch (e) { errors.push(file.name + ": " + (e instanceof Error ? e.message : "Unable to read image.")); }
    }
    if (token !== generation.current) return;
    loading.current = false; setBusy(false); setMessage(errors.join(" "));
  }
  function remove(id: number) {
    const p = ref.current.find(p => p.id === id);
    if (p) { commit(ref.current.filter(p => p.id !== id)); p.source.width = p.source.height = 0; }
  }
  function update(id: number, crop: Crop) { commit(ref.current.map(p => p.id === id ? { ...p, crop } : p)); }
  function reorder(id: number, delta: number) {
    const next = [...ref.current], index = next.findIndex(p => p.id === id), to = index + delta;
    if (index < 0 || to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]]; commit(next);
  }
  return { photos, busy, message, setMessage, add, remove, update, reorder, clear };
}
export function PhotoUpload({ onFiles, busy }: { onFiles: (files: FileList | File[] | null) => void; busy: boolean }) {
  const [dragging, setDragging] = useState(false);
  return <div className="studio-drop" data-dragging={dragging}
    onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
    onDrop={e => { e.preventDefault(); setDragging(false); if (!busy) onFiles(e.dataTransfer.files); }}>
    <label className="studio-file plain-button">Choose photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy}
      onChange={e => { onFiles(e.target.files); e.target.value = ""; }}/></label>
    <span>Or drop JPG, PNG or WebP images here</span>
  </div>;
}
export function PhotoPreview({ photo, width = 140, height = 180, source = photo.source }: {
  photo: StudioPhoto; width?: number; height?: number; source?: HTMLCanvasElement;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    let result: HTMLCanvasElement | undefined;
    try {
      result = cropPhoto(source, width, height, photo.crop);
      target.width = width; target.height = height; target.getContext("2d")?.drawImage(result, 0, 0);
    } catch { target.width = target.height = 1; }
    finally { if (result) result.width = result.height = 0; }
  }, [source, photo.crop, width, height]);
  return <canvas ref={ref} className="studio-photo-preview" role="img" aria-label={"Cropped preview of " + photo.name}/>;
}
export function CropControls({ photo, onChange }: { photo: StudioPhoto; onChange: (crop: Crop) => void }) {
  return <div className="studio-crop-controls">
    {([["zoom", "Zoom", 1, 4, .05], ["x", "Horizontal position", -1, 1, .01], ["y", "Vertical position", -1, 1, .01]] as const).map(([key, label, min, max, step]) =>
      <label key={key} className="field-label">{label}<input type="range" min={min} max={max} step={step} value={photo.crop[key]}
        onChange={e => onChange({ ...photo.crop, [key]: Number(e.target.value) })}/></label>)}
    <div className="studio-actions"><button className="plain-button" onClick={() => onChange({ ...photo.crop, turns: (photo.crop.turns + 1) % 4 })}>Rotate 90°</button>
      <button className="plain-button" onClick={() => onChange(defaultCrop())}>Reset crop</button></div>
  </div>;
}
