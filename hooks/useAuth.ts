"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { authClient } from "@/api/auth/AuthClient";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authClient.getUser().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
    return authClient.onAuthStateChange(setUser);
  }, []);

  return { user, loading, signOut: () => authClient.signOut() };
}
