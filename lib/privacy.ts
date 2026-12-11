import type { PersonalPrivacy } from "./personal-data";
import { apiFetch } from "./api";

export type ProfileVisibility = "public" | "private";

export interface ProfilePrivacySettings {
  visibility: ProfileVisibility;
  friendRequestsRestricted: boolean;
}

export interface BlockedUser {
  id: number | string;
  username: string;
}

const PROFILE_PRIVACY_ENDPOINT = "/profile/privacy/";
const BLOCKED_USERS_ENDPOINT = "/profile/privacy/blocked-users/";
export const PROFILE_VISIBILITY_CHANGED_EVENT = "privacy:profile-visibility-changed";
export const USER_RESTRICTED_EVENT = "privacy:user-restricted";

function toRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function normalizeVisibility(value: unknown): ProfileVisibility {
  if (typeof value !== "string") return "public";
  return value.trim().toLowerCase() === "private" ? "private" : "public";
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.trim().toLowerCase() === "true";
  if (typeof value === "number") return value === 1;
  return false;
}

function hasFriendRequestsRestrictedField(payload: unknown): boolean {
  const record = toRecord(payload);
  const data = toRecord(record?.data);
  return Boolean(
    (record && "friend_requests_restricted" in record) || (data && "friend_requests_restricted" in data),
  );
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;

  const root = toRecord(payload);
  if (!root) return [];

  if (Array.isArray(root.results)) return root.results;
  if (Array.isArray(root.items)) return root.items;
  if (Array.isArray(root.blocked_users)) return root.blocked_users;

  const data = toRecord(root.data);
  if (!data) return [];

  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.blocked_users)) return data.blocked_users;

  return [];
}

function normalizeBlockedUser(value: unknown, index: number): BlockedUser | null {
  const record = toRecord(value);
  if (!record) return null;

  const nestedUser = toRecord(record.user) ?? toRecord(record.profile) ?? record;
  const id = nestedUser.id ?? nestedUser.user_id ?? record.id ?? `blocked-${index + 1}`;
  const usernameRaw = nestedUser.username ?? nestedUser.name ?? record.username;
  const username = typeof usernameRaw === "string" ? usernameRaw.trim() : "";

  if (!username) return null;

  return {
    id: id as number | string,
    username,
  };
}

export function parsePrivacySettings(payload: unknown): ProfilePrivacySettings {
  const record = toRecord(payload);
  const data = toRecord(record?.data);

  return {
    visibility: normalizeVisibility(record?.visibility ?? data?.visibility),
    friendRequestsRestricted: normalizeBoolean(
      record?.friend_requests_restricted ?? data?.friend_requests_restricted,
    ),
  };
}

export function parseVisibility(payload: unknown): ProfileVisibility {
  return parsePrivacySettings(payload).visibility;
}

export function parseBlockedUsers(payload: unknown): BlockedUser[] {
  return extractArray(payload)
    .map((entry, index) => normalizeBlockedUser(entry, index))
    .filter((entry): entry is BlockedUser => Boolean(entry));
}

export async function getProfilePrivacySettings(): Promise<ProfilePrivacySettings> {
  const payload = await apiFetch(PROFILE_PRIVACY_ENDPOINT);
  return parsePrivacySettings(payload);
}

export async function getProfileVisibility(): Promise<ProfileVisibility> {
  return (await getProfilePrivacySettings()).visibility;
}

function parseConfirmedPrivacySettings(payload: unknown): ProfilePrivacySettings {
  const record = toRecord(payload);
  const data = toRecord(record?.data);
  const visibility = record?.visibility ?? data?.visibility;
  if (visibility !== "public" && visibility !== "private") {
    throw new Error("Missing profile visibility");
  }
  return parsePrivacySettings(payload);
}

export async function getConfirmedProfilePrivacySettings(): Promise<ProfilePrivacySettings> {
  const payload = await apiFetch(PROFILE_PRIVACY_ENDPOINT, { cache: "no-store" });
  return parseConfirmedPrivacySettings(payload);
}

export function getPrivacyControls(personal: PersonalPrivacy | null, visibility: ProfileVisibility | null) {
  const under18 = personal?.age != null && personal.age < 18;
  return {
    under18,
    canEdit: personal?.age != null && personal.age >= 18 && visibility !== null,
    visibility: under18 ? "private" : visibility,
    showAge: under18 ? false : personal?.birth_date_visible ?? false,
    showGender: under18 ? false : personal?.gender_identity_visible ?? false,
  };
}

export async function updateProfileVisibility(visibility: ProfileVisibility): Promise<ProfilePrivacySettings> {
  const payload = await apiFetch(PROFILE_PRIVACY_ENDPOINT, {
    method: "PATCH",
    body: JSON.stringify({ visibility }),
  });

  const settings = parseConfirmedPrivacySettings(payload);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PROFILE_VISIBILITY_CHANGED_EVENT, { detail: settings.visibility }));
  }
  return settings;
}

export async function updateFriendRequestsRestriction(friendRequestsRestricted: boolean): Promise<boolean> {
  const payload = await apiFetch(PROFILE_PRIVACY_ENDPOINT, {
    method: "PATCH",
    body: JSON.stringify({ friend_requests_restricted: friendRequestsRestricted }),
  });

  if (!hasFriendRequestsRestrictedField(payload)) return friendRequestsRestricted;

  return parsePrivacySettings(payload).friendRequestsRestricted;
}

export async function getBlockedUsers(): Promise<BlockedUser[]> {
  const payload = await apiFetch(BLOCKED_USERS_ENDPOINT);
  const users = parseBlockedUsers(payload);
  blockedUserIds = new Set(users.map((user) => String(user.id)));
  notifyBlockedUsersChanged();
  return users;
}

let blockedUserIds: Set<string> | null = null;
let blockedUsersRequest: Promise<BlockedUser[]> | null = null;
const blockedUsersListeners = new Set<() => void>();

function notifyBlockedUsersChanged() {
  blockedUsersListeners.forEach((listener) => listener());
}

export function isBlockedUser(userId: number | string): boolean | undefined {
  return blockedUserIds?.has(String(userId));
}

export function subscribeToBlockedUsers(listener: () => void): () => void {
  blockedUsersListeners.add(listener);
  return () => blockedUsersListeners.delete(listener);
}

export function ensureBlockedUsers(): Promise<BlockedUser[]> {
  if (blockedUserIds) return Promise.resolve([]);
  blockedUsersRequest ??= getBlockedUsers().finally(() => { blockedUsersRequest = null; });
  return blockedUsersRequest;
}

export async function blockUser(userId: number | string): Promise<void> {
  await apiFetch(BLOCKED_USERS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
  });
  blockedUserIds ??= new Set();
  blockedUserIds.add(String(userId));
  notifyBlockedUsersChanged();
  window.dispatchEvent(new CustomEvent(USER_RESTRICTED_EVENT, { detail: { userId: String(userId) } }));
}

export async function unblockUser(userId: number | string): Promise<void> {
  await apiFetch(`${BLOCKED_USERS_ENDPOINT}${encodeURIComponent(String(userId))}/`, {
    method: "DELETE",
  });
  blockedUserIds?.delete(String(userId));
  notifyBlockedUsersChanged();
}

export async function searchUsersToRestrict(query: string): Promise<BlockedUser[]> {
  const trimmed = query.trim();
  const normalizedQuery = trimmed.startsWith("@") ? `@${trimmed.slice(1).trim()}` : trimmed;
  if (!normalizedQuery || normalizedQuery === "@") return [];

  const payload = await apiFetch(
    `${BLOCKED_USERS_ENDPOINT}?${new URLSearchParams({ q: normalizedQuery }).toString()}`,
  );
  return parseBlockedUsers(payload);
}
