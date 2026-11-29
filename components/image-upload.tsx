"use client";

import { useCallback, useRef, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { storageClient } from "@/api/storage/StorageClient";

type Props = {
  folder: string;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  label?: string;
  variant?: "tile" | "avatar";
  className?: string;
};

async function cropToBlob(src: string, area: Area): Promise<Blob> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => resolve(i); i.onerror = reject; i.src = src; });
  const canvas = document.createElement("canvas");
  canvas.width = area.width; canvas.height = area.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
  return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(new Error("Crop failed")), "image/jpeg", 0.9));
}

export function ImageUpload({ folder, value, onChange, max = 1, label = "Upload photo", variant = "tile", className = "" }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  const onCropComplete = useCallback((_a: Area, pixels: Area) => setArea(pixels), []);
  const openFile = () => ref.current?.click();
  const pick = (file?: File) => {
    if (!file) return;
    if (value.length >= max) return toast.error(`You can upload up to ${max} image${max > 1 ? "s" : ""}.`);
    const reader = new FileReader();
    reader.onload = () => { setCropSrc(reader.result as string); setCrop({ x: 0, y: 0 }); setZoom(1); };
    reader.readAsDataURL(file);
    if (ref.current) ref.current.value = "";
  };
  const uploadCropped = async () => {
    if (!cropSrc || !area) return;
    setUploading(true);
    try {
      const blob = await cropToBlob(cropSrc, area);
      const file = new File([blob], `upload-${Date.now()}.jpg`, { type: "image/jpeg" });
      const url = await storageClient.uploadImage(folder, file);
      onChange([...value, url].slice(0, max));
      setCropSrc(null);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  };
  const remove = (idx: number) => onChange(value.filter((_, i) => i !== idx));
  const canAdd = value.length < max;

  const addTile = (
    <button type="button" onClick={openFile} disabled={uploading} className="group relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-md border border-dashed border-border/80 bg-muted/20 text-muted-foreground hover:bg-muted/40 disabled:opacity-50">
      {value.length > 0 ? <><div className="absolute inset-0 bg-muted/30" /><ImagePlus className="relative h-5 w-5" /></> : <ImagePlus className="h-5 w-5" />}
      <span className="sr-only">{label}</span>
    </button>
  );

  return (
    <div className={className}>
      {variant === "avatar" ? (
        <div className="flex items-center gap-4">
          <button type="button" onClick={openFile} className="group relative h-24 w-24 overflow-hidden rounded-full border border-border bg-muted/30">
            {value[0] ? <img src={value[0]} alt="Profile" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-muted-foreground"><ImagePlus className="h-6 w-6" /></div>}
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100"><ImagePlus className="h-5 w-5 text-white" /></div>
          </button>
          <div className="text-sm text-muted-foreground"><div className="font-medium text-foreground">{label}</div><div>Click photo to upload. Crop before saving.</div>{value[0] && <button type="button" onClick={() => onChange([])} className="mt-1 text-xs hover:text-foreground">Remove photo</button>}</div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {value.map((url, idx) => (
            <div key={url + idx} className="group relative h-20 w-20 overflow-hidden rounded-md border border-border/60">
              <img src={url} alt="Uploaded" className="h-full w-full object-cover" />
              <button type="button" onClick={() => remove(idx)} className="absolute right-1 top-1 rounded-full bg-black/55 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"><X className="h-3 w-3" /></button>
            </div>
          ))}
          {canAdd && addTile}
        </div>
      )}
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      {cropSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-border bg-card p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between"><div className="text-sm font-medium">Crop image</div><button type="button" onClick={() => setCropSrc(null)} className="rounded p-1 hover:bg-muted"><X className="h-4 w-4" /></button></div>
            <div className="relative h-72 overflow-hidden rounded-md bg-black/80"><Cropper image={cropSrc} crop={crop} zoom={zoom} aspect={variant === "avatar" ? 1 : 4 / 3} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete} /></div>
            <div className="mt-3 flex items-center gap-3"><span className="text-xs text-muted-foreground">Zoom</span><input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" /></div>
            <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setCropSrc(null)} className="h-9 rounded-md border px-4 text-sm">Cancel</button><button type="button" disabled={uploading} onClick={uploadCropped} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50">{uploading && <Loader2 className="h-4 w-4 animate-spin" />}{uploading ? "Uploading..." : "Upload"}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
