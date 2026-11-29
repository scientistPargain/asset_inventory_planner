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
  listProfiles: () => Promise<Profile[]>;
  upsertProfile: (input: UpsertProfileInput) => Promise<void>;
  updateAccessRole: (userId: string, accessRole: Profile["accessRole"]) => Promise<void>;
}
