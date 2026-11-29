"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profilesClient } from "@/api/profiles/ProfilesClient";
import type { UpsertProfileInput } from "@/api/profiles/IProfilesClient";

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: () => profilesClient.getProfile(userId!),
    enabled: Boolean(userId),
  });
}

export function useUpsertProfile(userId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertProfileInput) => profilesClient.upsertProfile(input),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profile", userId] }); qc.invalidateQueries({ queryKey: ["profiles"] }); },
  });
}

export function useProfiles(enabled = true) {
  return useQuery({ queryKey: ["profiles"], queryFn: () => profilesClient.listProfiles(), enabled });
}

export function useUpdateAccessRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, accessRole }: { userId: string; accessRole: "admin" | "member" }) => profilesClient.updateAccessRole(userId, accessRole),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["profiles"] }); qc.invalidateQueries({ queryKey: ["profile"] }); },
  });
}
