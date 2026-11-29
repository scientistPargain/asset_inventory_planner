import type { Profile } from "@/models/types";

export interface UpsertProfileInput {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  organization: string;
  role: string;
  avatarUrl: string;
}

export interface IProfilesClient {
  getProfile: (userId: string) => Promise<Profile | null>;
  upsertProfile: (input: UpsertProfileInput) => Promise<void>;
}
