import { supabase } from "@/supabase/client";
import type { IStorageClient } from "./IStorageClient";

export class StorageClient implements IStorageClient {
  async uploadImage(folder: string, file: File): Promise<string> {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("uploads").upload(path, file, { upsert: false, contentType: file.type });
    if (error) throw error;
    const { data } = supabase.storage.from("uploads").getPublicUrl(path);
    return data.publicUrl;
  }
}

export const storageClient = new StorageClient();
