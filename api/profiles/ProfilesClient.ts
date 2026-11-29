import { supabase } from "@/supabase/client";
import type { Profile } from "@/models/types";
import type { IProfilesClient, UpsertProfileInput } from "./IProfilesClient";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  organization: string;
  role: string;
  avatar_url: string;
  access_role?: "admin" | "member";
  created_at: string;
};

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name ?? "",
    phone: row.phone ?? "",
    organization: row.organization ?? "",
    role: row.role ?? "",
    avatarUrl: row.avatar_url ?? "",
    accessRole: row.access_role ?? "member",
    createdAt: row.created_at,
  };
}

export class ProfilesClient implements IProfilesClient {
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (error) throw error;
    return data ? mapProfile(data as ProfileRow) : null;
  }

  async listProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data as ProfileRow[]).map(mapProfile);
  }

  async upsertProfile(input: UpsertProfileInput): Promise<void> {
    const { error } = await supabase.from("profiles").upsert({
      id: input.id,
      email: input.email,
      full_name: input.fullName,
      phone: input.phone,
      organization: input.organization,
      role: input.role,
      avatar_url: input.avatarUrl,
    });
    if (error) throw error;
  }

  async updateAccessRole(userId: string, accessRole: Profile["accessRole"]): Promise<void> {
    const { error } = await supabase.from("profiles").update({ access_role: accessRole }).eq("id", userId);
    if (error) throw error;
  }
}

export const profilesClient = new ProfilesClient();
