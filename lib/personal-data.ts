import { apiFetch } from "./api";

const PERSONAL_DATA_ENDPOINT = "/me/personal-data/";
export const MINIMUM_AGE = 13;

export type GenderIdentity = "male" | "female" | "non_binary" | "prefer_not_to_say";

export interface PersonalData {
  first_name: string;
  last_name: string;
  email: string;
  birth_date: string | null;
  age: number | null;
  birth_date_locked: boolean;
  birth_date_visible: boolean;
  gender_identity: GenderIdentity | null;
  gender_identity_visible: boolean;
  avatar: string | null;
}

export interface PersonalDataUpdateResponse extends PersonalData {
  detail: string;
  email_change_pending: boolean;
  confirmation_email_sent: boolean;
}

export interface EmailChangeConfirmationResponse {
  detail: string;
  email: string;
}

export type PersonalDataPayload = Partial<Pick<
  PersonalData,
  "first_name" | "last_name" | "email" | "birth_date" | "gender_identity"
>>;

export type PersonalVisibilityField = "birth_date_visible" | "gender_identity_visible";

export interface PersonalPrivacy {
  age: number | null;
  birth_date_visible: boolean;
  gender_identity_visible: boolean;
}

function parsePersonalPrivacy(payload: unknown): PersonalPrivacy {
  const data = payload as Partial<PersonalPrivacy> | null;
  if (typeof data?.birth_date_visible !== "boolean" || typeof data.gender_identity_visible !== "boolean") {
    throw new Error("Incomplete personal privacy settings");
  }

  const age = data.age;
  return {
    age: typeof age === "number" && Number.isSafeInteger(age) && age >= 0 ? age : null,
    birth_date_visible: data.birth_date_visible,
    gender_identity_visible: data.gender_identity_visible,
  };
}

export function getPersonalVisibilityControls(privacy: PersonalPrivacy | null, preferNotToSay: boolean) {
  const canEdit = privacy?.age != null && privacy.age >= 18;
  return {
    canEdit,
    showAge: canEdit && privacy.birth_date_visible,
    showGender: canEdit && !preferNotToSay && privacy.gender_identity_visible,
  };
}

export function getPersonalVisibilityChanges(
  privacy: PersonalPrivacy | null,
  draft: Partial<Record<PersonalVisibilityField, boolean>>,
  preferNotToSay: boolean,
  newlyWithheldGender: boolean,
): [PersonalVisibilityField, boolean][] {
  if (privacy?.age == null || privacy.age < 18) return [];
  const changes: [PersonalVisibilityField, boolean][] = [];
  const ageVisible = draft.birth_date_visible;
  if (ageVisible !== undefined && ageVisible !== privacy.birth_date_visible) {
    changes.push(["birth_date_visible", ageVisible]);
  }
  const genderVisible = preferNotToSay ? (newlyWithheldGender ? false : undefined) : draft.gender_identity_visible;
  if (genderVisible !== undefined && genderVisible !== privacy.gender_identity_visible) {
    changes.push(["gender_identity_visible", genderVisible]);
  }
  return changes;
}

export async function getPersonalPrivacy(): Promise<PersonalPrivacy> {
  return parsePersonalPrivacy(await apiFetch(PERSONAL_DATA_ENDPOINT, { cache: "no-store" }));
}

export async function updatePersonalVisibility(field: PersonalVisibilityField, visible: boolean): Promise<PersonalPrivacy> {
  const payload = await apiFetch(PERSONAL_DATA_ENDPOINT, {
    method: "PATCH",
    body: JSON.stringify({ [field]: visible }),
  });
  return parsePersonalPrivacy(payload);
}

export function getAgeFromBirthDate(birthDate: string): number | null {
  if (!birthDate) return null;

  const [year, month, day] = birthDate.split("-").map(Number);
  if (!year || !month || !day) return null;

  const today = new Date();
  const birth = new Date(year, month - 1, day);

  if (Number.isNaN(birth.getTime())) return null;

  let age = today.getFullYear() - birth.getFullYear();
  const hasBirthdayPassed =
    today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());

  if (!hasBirthdayPassed) {
    age -= 1;
  }

  return age >= 0 ? age : null;
}

export function formatBirthDate(date: string): string {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;

  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function toNullableString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toString(value: unknown): string {
  if (typeof value !== "string") return "";
  return value;
}

function toNullableNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }

  return null;
}

function toBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  return fallback;
}

function toGenderIdentity(value: unknown): GenderIdentity | null {
  if (value === "male" || value === "female" || value === "non_binary" || value === "prefer_not_to_say") {
    return value;
  }

  return null;
}

function normalizePersonalData(payload: unknown): PersonalData {
  const source = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};

  return {
    first_name: toString(source.first_name),
    last_name: toString(source.last_name),
    email: toString(source.email),
    birth_date: toNullableString(source.birth_date),
    age: toNullableNumber(source.age),
    birth_date_locked: toBoolean(source.birth_date_locked),
    birth_date_visible: toBoolean(source.birth_date_visible, true),
    gender_identity: toGenderIdentity(source.gender_identity),
    gender_identity_visible: toBoolean(source.gender_identity_visible, true),
    avatar: toNullableString(source.avatar),
  };
}

function normalizePersonalDataUpdate(payload: unknown): PersonalDataUpdateResponse {
  const source = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};

  return {
    ...normalizePersonalData(payload),
    detail: toString(source.detail),
    email_change_pending: toBoolean(source.email_change_pending),
    confirmation_email_sent: toBoolean(source.confirmation_email_sent),
  };
}

export async function getPersonalDataWithPrivacy() {
  const response = await apiFetch(PERSONAL_DATA_ENDPOINT, { cache: "no-store" });
  const data = normalizePersonalData(response);
  try {
    return { data, privacy: parsePersonalPrivacy(response) };
  } catch {
    return { data, privacy: null };
  }
}

export async function getPersonalData(): Promise<PersonalData> {
  const response = await apiFetch(PERSONAL_DATA_ENDPOINT, { cache: "no-store" });
  return normalizePersonalData(response);
}

export async function updatePersonalData(payload: PersonalDataPayload): Promise<PersonalDataUpdateResponse> {
  const response = await apiFetch(PERSONAL_DATA_ENDPOINT, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  return normalizePersonalDataUpdate(response);
}

export async function confirmEmailChange(token: string): Promise<EmailChangeConfirmationResponse> {
  const response = await apiFetch(`/me/confirm-email-change/${encodeURIComponent(token)}/`, {
    cache: "no-store",
  });
  const source = response && typeof response === "object" ? (response as Record<string, unknown>) : {};

  return {
    detail: toString(source.detail),
    email: toString(source.email),
  };
}

export async function updatePersonalAvatar(file: File): Promise<PersonalData> {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await apiFetch(PERSONAL_DATA_ENDPOINT, {
    method: "PATCH",
    body: formData,
  });

  return normalizePersonalData(response);
}
