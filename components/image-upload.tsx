"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { storageClient } from "@/api/storage/StorageClient";

interface Props { folder: string; value: string; onChange: (url: string) => void; label?: string; className?: string; previewClassName?: string; }

export function ImageUpload({ folder, value, onChange, label = "Upload photo", className = "", previewClassName = "h-20 w-20 rounded-md object-cover border border-border/60" }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const pick = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try { onChange(await storageClient.uploadImage(folder, file)); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); if (ref.current) ref.current.value = ""; }
  };
  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        {value ? <img src={value} alt="Preview" className={previewClassName} /> : <div className={`${previewClassName} flex items-center justify-center bg-muted/30 text-muted-foreground`}><ImagePlus className="h-5 w-5" /></div>}
        <div className="space-y-1">
          <button type="button" disabled={uploading} onClick={() => ref.current?.click()} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50">{uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}{uploading ? "Uploading..." : label}</button>
          {value && <button type="button" onClick={() => onChange("")} className="block text-[11px] text-muted-foreground hover:text-foreground">Remove image</button>}
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
