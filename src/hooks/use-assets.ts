"use client";

import { useQuery } from "@tanstack/react-query";
import { assets } from "@/lib/data";
import type { Asset } from "@/lib/types";

function getAssets(): Promise<Asset[]> {
  return Promise.resolve(assets);
}

function getAsset(id: string): Promise<Asset | undefined> {
  return Promise.resolve(assets.find((a) => a.id === id));
}

export function useAssets() {
  return useQuery({
    queryKey: ["assets"],
    queryFn: getAssets,
  });
}

export function useAsset(id: string) {
  return useQuery({
    queryKey: ["assets", id],
    queryFn: () => getAsset(id),
    enabled: Boolean(id),
  });
}
