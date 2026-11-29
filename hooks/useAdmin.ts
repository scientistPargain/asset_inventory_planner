"use client";

import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";

export function useAdmin() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile(user?.id);
  return { isAdmin: profile?.accessRole === "admin", loading: isLoading, profile };
}
