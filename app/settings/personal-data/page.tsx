"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "../../../lib/api";
import AppLogo from "../../../components/AppLogo";
import MobileDarkSelect from "../../../components/MobileDarkSelect";
import AccountSecuritySettings from "../../../components/settings/AccountSecuritySettings";
import { useAppBranding } from "../../../hooks/useAppBranding";
import { useI18n } from "../../../hooks/useI18n";
import {
  formatBirthDate,
  GenderIdentity,
  getAgeFromBirthDate,
  getPersonalData,
  getPersonalDataWithPrivacy,
  getPersonalPrivacy,
  getPersonalVisibilityChanges,
  getPersonalVisibilityControls,
  MINIMUM_AGE,
  PersonalData,
  PersonalDataPayload,
  updatePersonalAvatar,
  updatePersonalData,
  updatePersonalVisibility,
  type PersonalPrivacy,
  type PersonalVisibilityField,
} from "../../../lib/personal-data";

interface FormState {
  first_name: string;
  last_name: string;
  email: string;
  birth_date: string;
  age: string;
  gender_identity: GenderIdentity | "";
}

interface FormErrors {
  first_name?: string;
  last_name?: string;
  email?: string;
  birth_date?: string;
  general?: string;
}

class VisibilitySaveError extends Error {}

class AvatarUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AvatarUploadError";
  }
}

const genderOptions = [
  { value: "male", labelKey: "personalDataGenderMan" },
  { value: "female", labelKey: "personalDataGenderWoman" },
  { value: "non_binary", labelKey: "personalDataGenderNonBinary" },
  { value: "prefer_not_to_say", labelKey: "personalDataGenderPreferNotToSay" },
] as const;

const inputClassName =
  "w-full rounded-xl border border-zinc-700/85 bg-zinc-900/90 px-4 py-3 text-sm text-zinc-100 outline-none transition duration-200 hover:border-zinc-500/90 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-400/35";
const labelClassName = "text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-zinc-200";
const fileTriggerClassName =
  "inline-flex w-fit cursor-pointer items-center rounded-lg border border-zinc-500/70 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-100 transition duration-200 hover:border-zinc-300";
const minorBirthDateError = `Debes tener al menos ${MINIMUM_AGE} años para registrarte.`;
const birthDateConfirmationCopy = "Esta fecha no podrá modificarse después de crear la cuenta.";

function toFormState(data: PersonalData): FormState {
  const derivedAge = data.age;

  return {
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    birth_date: data.birth_date ?? "",
    age: derivedAge !== null ? String(derivedAge) : "",
    gender_identity: data.gender_identity ?? "",
  };
}

export default function PersonalDataPage() {
  const router = useRouter();
  const branding = useAppBranding();
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [birthDateLocked, setBirthDateLocked] = useState(false);
  const [savedForm, setSavedForm] = useState<FormState | null>(null);
  const [personalPrivacy, setPersonalPrivacy] = useState<PersonalPrivacy | null>(null);
  const [visibilityDraft, setVisibilityDraft] = useState<Partial<Record<PersonalVisibilityField, boolean>>>({});
  const [checkingVisibility, setCheckingVisibility] = useState(false);
  const privacyRequestActive = useRef(false);
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [showBirthDateModal, setShowBirthDateModal] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    first_name: "",
    last_name: "",
    email: "",
    birth_date: "",
    age: "",
    gender_identity: "",
  });

  const pendingBirthDateAge = useMemo(() => getAgeFromBirthDate(form.birth_date), [form.birth_date]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreviewUrl(null);
      return;
    }

    const localUrl = URL.createObjectURL(avatarFile);
    setAvatarPreviewUrl(localUrl);

    return () => {
      URL.revokeObjectURL(localUrl);
    };
  }, [avatarFile]);

  const displayedAvatar = avatarPreviewUrl || avatarUrl;
  const initialBirthDate = savedForm?.birth_date ?? "";
  const preferNotToSay = form.gender_identity === "prefer_not_to_say";
  const newlyWithheldGender = preferNotToSay && savedForm?.gender_identity !== "prefer_not_to_say";
  const hasPendingVisibility = Object.keys(visibilityDraft).length > 0
    || (newlyWithheldGender && personalPrivacy?.gender_identity_visible === true);
  const isSubmitLocked = !savedForm || saving || redirecting || (checkingVisibility && hasPendingVisibility);
  const visibilityControls = getPersonalVisibilityControls(personalPrivacy, preferNotToSay);
  const visibilityDisabled = checkingVisibility || isSubmitLocked || !visibilityControls.canEdit;
  const isGenderVisibilityLocked = visibilityDisabled || preferNotToSay;
  const ageVisibility = visibilityControls.canEdit
    && (visibilityDraft.birth_date_visible ?? visibilityControls.showAge) ? "yes" : "no";
  const genderVisibility = visibilityControls.canEdit && !preferNotToSay
    && (visibilityDraft.gender_identity_visible ?? visibilityControls.showGender) ? "yes" : "no";

  const applyLoadedData = (data: PersonalData, options?: { clearPendingAvatar?: boolean }) => {
    setForm(toFormState(data));
    setConfirmedEmail(data.email);
    setBirthDateLocked(data.birth_date_locked);
    setSavedForm(toFormState(data));
    setAvatarUrl(data.avatar);
    if (options?.clearPendingAvatar ?? true) {
      setAvatarFile(null);
    }
  };

  useEffect(() => {
    const loadPersonalData = async () => {
      try {
        const { data, privacy } = await getPersonalDataWithPrivacy();
        applyLoadedData(data);
        setPersonalPrivacy(privacy);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }

        setFeedback({ type: "error", message: "No se pudieron cargar tus datos personales." });
      } finally {
        setLoading(false);
      }
    };

    void loadPersonalData();
  }, [router]);

  useEffect(() => {
    const revalidateWhenVisible = async () => {
      if (document.visibilityState !== "visible" || loading || saving || privacyRequestActive.current) return;
      privacyRequestActive.current = true;
      setCheckingVisibility(true);
      try {
        const privacy = await getPersonalPrivacy();
        setPersonalPrivacy(privacy);
        setForm((current) => ({
          ...current,
          age: privacy.age === null ? "" : String(privacy.age),
        }));
        if (privacy.age === null || privacy.age < 18) setVisibilityDraft({});
      } catch {
        setPersonalPrivacy(null);
        setVisibilityDraft({});
      } finally {
        privacyRequestActive.current = false;
        setCheckingVisibility(false);
      }
    };

    document.addEventListener("visibilitychange", revalidateWhenVisible);
    return () => document.removeEventListener("visibilitychange", revalidateWhenVisible);
  }, [loading, saving]);

  const updateVisibility = (field: PersonalVisibilityField, visible: boolean) => {
    if (visibilityDisabled || privacyRequestActive.current || (field === "gender_identity_visible" && preferNotToSay)) return;
    setVisibilityDraft((current) => ({ ...current, [field]: visible }));
    setFeedback(null);
  };

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "birth_date") {
        const recalculatedAge = getAgeFromBirthDate(String(value));
        next.age = recalculatedAge !== null ? String(recalculatedAge) : "";
      }

      return next;
    });

    setErrors((current) => ({ ...current, [field]: undefined, general: undefined }));
    setFeedback(null);
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.first_name.trim()) {
      nextErrors.first_name = "El nombre es obligatorio.";
    }

    if (!form.last_name.trim()) {
      nextErrors.last_name = "El apellido es obligatorio.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "El email es obligatorio.";
    }

    if (!form.birth_date) {
      nextErrors.birth_date = t("personalDataRequiredBirthDate");
    } else if (!birthDateLocked) {
      const birthDateAge = getAgeFromBirthDate(form.birth_date);
      if (birthDateAge === null) {
        nextErrors.birth_date = "Ingresa una fecha de nacimiento válida.";
      } else if (birthDateAge < MINIMUM_AGE) {
        nextErrors.birth_date = minorBirthDateError;
      }
    }

    return nextErrors;
  };

  const persistChanges = async () => {
    const requestedEmail = form.email.trim();
    const emailWasEdited = requestedEmail.toLowerCase() !== confirmedEmail.trim().toLowerCase();
    const firstName = form.first_name.trim();
    const lastName = form.last_name.trim();
    const payload: PersonalDataPayload = {};
    if (firstName !== savedForm?.first_name) payload.first_name = firstName;
    if (lastName !== savedForm?.last_name) payload.last_name = lastName;
    if (emailWasEdited) payload.email = requestedEmail;
    if (!birthDateLocked && form.birth_date !== initialBirthDate) payload.birth_date = form.birth_date;
    if (form.gender_identity !== savedForm?.gender_identity) payload.gender_identity = form.gender_identity || null;

    const visibilityChanges = getPersonalVisibilityChanges(
      checkingVisibility || privacyRequestActive.current ? null : personalPrivacy,
      visibilityDraft,
      preferNotToSay,
      newlyWithheldGender,
    );
    const updatedPersonalData = Object.keys(payload).length > 0 ? await updatePersonalData(payload) : null;
    let finalData: PersonalData | null = updatedPersonalData;

    if (avatarFile) {
      let avatarUpdateResponse: PersonalData;
      try {
        avatarUpdateResponse = await updatePersonalAvatar(avatarFile);
      } catch (error) {
        throw new AvatarUploadError(
          error instanceof ApiError
            ? "No pudimos guardar la foto/avatar. Intenta nuevamente."
            : "No pudimos guardar la foto/avatar. Intenta nuevamente."
        );
      }

      finalData = avatarUpdateResponse;

      if (!avatarUpdateResponse.avatar) {
        finalData = await getPersonalData();
      }
    }

    if (finalData) {
      setBirthDateLocked(finalData.birth_date_locked);
      setSavedForm(toFormState(finalData));
      if (avatarFile || finalData.avatar) setAvatarUrl(finalData.avatar);
    }
    setAvatarFile(null);
    const activeEmail = updatedPersonalData?.email || confirmedEmail;
    setConfirmedEmail(activeEmail);
    setForm((current) => ({ ...current, email: activeEmail }));

    for (const [field, visible] of visibilityChanges) {
      try {
        const privacy = await updatePersonalVisibility(field, visible);
        if (privacy.age === null || privacy.age < 18 || privacy[field] !== visible) {
          throw new Error("Visibility change was not confirmed");
        }
        setPersonalPrivacy(privacy);
      } catch (error) {
        const confirmedPrivacy = await getPersonalPrivacy().catch(() => null);
        setPersonalPrivacy(confirmedPrivacy);
        setVisibilityDraft({});
        throw new VisibilitySaveError(
          confirmedPrivacy && error instanceof ApiError && error.status === 400 && error.fieldErrors[field]
            ? t("personalDataVisibilityRejected")
            : t("personalDataVisibilityError"),
        );
      }
    }
    setVisibilityDraft({});

    const emailChangePending =
      emailWasEdited && updatedPersonalData?.email_change_pending && updatedPersonalData.confirmation_email_sent;
    setFeedback({
      type: "success",
      message: emailChangePending
        ? `Guardamos tus cambios. El cambio de email todavía no está completado. Enviamos un enlace de confirmación a ${requestedEmail}. Debes revisar ese correo, abrir el enlace y confirmar el cambio. Hasta entonces, tu email actual seguirá activo.`
        : "Datos personales actualizados correctamente.",
    });

    if (typeof window !== "undefined") {
      window.localStorage.setItem("profile_avatar_updated_at", String(Date.now()));
    }
    if (!emailChangePending) {
      setRedirecting(true);
      router.push("/feed");
    }
  };

  const getSaveErrorMessage = (error: unknown): string => {
    if (error instanceof VisibilitySaveError) return error.message;
    if (!(error instanceof ApiError)) {
      return "No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.";
    }

    if (error.status === 401) return "Tu sesión venció. Inicia sesión nuevamente para guardar los cambios.";
    if (error.status === 429) return "Realizaste demasiadas solicitudes. Espera unos minutos e intenta nuevamente.";
    if (error.status === 409) return "Ese email ya está registrado o dejó de estar disponible.";
    if (error.status === 400) {
      const normalizedMessage = error.message.toLowerCase();
      if (normalizedMessage.includes("email") && (normalizedMessage.includes("send") || normalizedMessage.includes("correo"))) {
        return "No pudimos enviar el correo de confirmación. Tu email actual continúa activo; intenta nuevamente.";
      }
      return "El email ingresado no es válido o ya está registrado. Revisa el campo e intenta nuevamente.";
    }
    if (error.status >= 500) return "No pudimos guardar los cambios en este momento. Intenta nuevamente más tarde.";
    return "No se pudieron guardar los cambios. Revisa los datos e intenta nuevamente.";
  };

  const handleSave = async () => {
    if (isSubmitLocked || (privacyRequestActive.current && hasPendingVisibility)) return;

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback({ type: "error", message: "Revisa los datos marcados antes de guardar." });
      return;
    }

    if (!birthDateLocked && !initialBirthDate && form.birth_date) {
      setShowBirthDateModal(true);
      return;
    }

    setSaving(true);
    setErrors({});
    setFeedback(null);

    try {
      await persistChanges();
    } catch (error) {
      console.error(error);
      const isAvatarUploadError = error instanceof AvatarUploadError;
      setFeedback({
        type: "error",
        message: isAvatarUploadError ? "No pudimos guardar la foto/avatar. Intenta nuevamente." : getSaveErrorMessage(error),
      });
      setErrors((current) => ({ ...current, general: "Revisa los datos e intenta nuevamente." }));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmBirthDate = async () => {
    if (isSubmitLocked || (privacyRequestActive.current && hasPendingVisibility)) return;

    setShowBirthDateModal(false);
    setSaving(true);
    setErrors({});
    setFeedback(null);

    try {
      await persistChanges();
    } catch (error) {
      console.error(error);
      const isAvatarUploadError = error instanceof AvatarUploadError;
      setFeedback({
        type: "error",
        message: isAvatarUploadError ? "No pudimos guardar la foto/avatar. Intenta nuevamente." : getSaveErrorMessage(error),
      });
      setErrors((current) => ({ ...current, general: "Revisa los datos e intenta nuevamente." }));
    } finally {
      setSaving(false);
    }
  };

  const handleModifyBirthDate = () => {
    setShowBirthDateModal(false);
  };

  const handleCancelBirthDate = () => {
    setShowBirthDateModal(false);
    updateField("birth_date", initialBirthDate);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-zinc-100">
        <div className="mx-auto flex min-h-screen w-full max-w-[980px] items-center justify-center px-4 py-8">
          <div className="rounded-3xl border border-white/10 bg-zinc-950/70 px-6 py-5 text-sm text-zinc-300 shadow-[0_18px_45px_rgba(0,0,0,0.38)]">
            Cargando datos personales...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <div className="mx-auto w-full max-w-[980px] space-y-6 px-4 py-7 md:px-8 md:py-8">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 shadow-[0_14px_30px_rgba(0,0,0,0.35)]">
          <div>
            <h1 className="text-xl font-semibold tracking-wide text-zinc-100 md:text-2xl">{t("personalData")}</h1>
            <p className="mt-1 text-sm text-zinc-400">{t("personalDataSubtitle")}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/feed")}
            className="relative inline-flex h-14 w-[min(80vw,280px)] items-center overflow-visible rounded-lg bg-transparent px-1 py-1 transition md:h-16 md:w-[300px]"
            aria-label="Volver al feed"
          >
            <AppLogo
              branding={branding}
              slot="personal_data_logo_url"
              alt="Volver al feed"
              className="absolute left-1 top-1/2 block h-20 w-full max-w-none -translate-y-1/2 object-contain object-left md:left-auto md:right-1 md:h-24 md:object-right"
              textClassName="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-200"
            />
          </button>
        </header>

        <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-5 shadow-[0_20px_45px_rgba(0,0,0,0.3)]">
          <h2 className="mb-4 text-lg font-semibold text-zinc-100">{t("personalDataBasicInfo")}</h2>
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="first-name" className={labelClassName}>
                {t("personalDataFirstName")}
              </label>
              <input
                id="first-name"
                value={form.first_name}
                onChange={(event) => updateField("first_name", event.target.value)}
                className={inputClassName}
              />
              {errors.first_name ? <p className="text-sm text-red-300">{errors.first_name}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="last-name" className={labelClassName}>
                {t("personalDataLastName")}
              </label>
              <input
                id="last-name"
                value={form.last_name}
                onChange={(event) => updateField("last_name", event.target.value)}
                className={inputClassName}
              />
              {errors.last_name ? <p className="text-sm text-red-300">{errors.last_name}</p> : null}
            </div>

            <div className="space-y-2 xl:col-span-2">
              <label htmlFor="email" className={labelClassName}>
                {t("personalDataEmail")}
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className={inputClassName}
              />
              {errors.email ? <p className="text-sm text-red-300">{errors.email}</p> : null}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-5 shadow-[0_20px_45px_rgba(0,0,0,0.3)]">
          <h2 className="mb-4 text-lg font-semibold text-zinc-100">{t("personalDataPersonalInfo")}</h2>
          <div className="space-y-4">
            <div className="grid gap-4 xl:grid-cols-12">
              <div className="space-y-2 xl:col-span-5">
                <label htmlFor="birth-date" className={labelClassName}>
                  {t("personalDataBirthDate")}
                </label>
                <input
                  id="birth-date"
                  type="date"
                  value={form.birth_date}
                  disabled={birthDateLocked}
                  onChange={(event) => updateField("birth_date", event.target.value)}
                  className={`${inputClassName} disabled:cursor-not-allowed disabled:opacity-65`}
                />
                {birthDateLocked ? <p className="text-xs text-zinc-400">{t("personalDataLockedBirthDate")}</p> : null}
              </div>

              <div className="space-y-2 xl:col-span-3">
                <label htmlFor="age" className={labelClassName}>
                  {t("personalDataAge")}
                </label>
                <input id="age" value={form.age} readOnly className={`${inputClassName} cursor-default opacity-75`} />
              </div>

              <div className="space-y-2 xl:col-span-4">
                <label htmlFor="birth-date-visible" className={labelClassName}>
                  {t("personalDataVisible")}
                </label>
                <MobileDarkSelect
                  key={visibilityDisabled ? "disabled" : "enabled"}
                  ariaLabel={t("personalDataVisible")}
                  value={ageVisibility}
                  options={[{ value: "yes", label: t("personalDataYes") }, { value: "no", label: t("personalDataNo") }]}
                  onChange={(value) => updateVisibility("birth_date_visible", value === "yes")}
                  disabled={visibilityDisabled}
                  className={`${inputClassName} disabled:cursor-not-allowed disabled:opacity-65`}
                />
                <select
                  id="birth-date-visible"
                  value={ageVisibility}
                  onChange={(event) => updateVisibility("birth_date_visible", event.target.value === "yes")}
                  disabled={visibilityDisabled}
                  className={`${inputClassName} hidden disabled:cursor-not-allowed disabled:opacity-65 xl:block`}
                >
                  <option value="yes">{t("personalDataYes")}</option>
                  <option value="no">{t("personalDataNo")}</option>
                </select>
              </div>
            </div>

            {errors.birth_date ? (
              <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-sm text-red-200">{errors.birth_date}</div>
            ) : null}

            <div className="grid gap-4 xl:grid-cols-12">
              <div className="space-y-2 xl:col-span-8">
                <label htmlFor="gender-identity" className={labelClassName}>
                  {t("personalDataGenderIdentity")}
                </label>
                <MobileDarkSelect
                  ariaLabel={t("personalDataGenderIdentity")}
                  value={form.gender_identity}
                  options={[{ value: "", label: t("personalDataSelectOption") }, ...genderOptions.map((option) => ({ value: option.value, label: t(option.labelKey) }))]}
                  onChange={(value) => updateField("gender_identity", value)}
                  className={inputClassName}
                />
                <select
                  id="gender-identity"
                  value={form.gender_identity}
                  onChange={(event) => updateField("gender_identity", event.target.value as FormState["gender_identity"])}
                  className={`${inputClassName} hidden xl:block`}
                >
                  <option value="">{t("personalDataSelectOption")}</option>
                  {genderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {t(option.labelKey)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 xl:col-span-4">
                <label htmlFor="gender-visible" className={labelClassName}>
                  {t("personalDataVisible")}
                </label>
                <MobileDarkSelect
                  key={isGenderVisibilityLocked ? "disabled" : "enabled"}
                  ariaLabel={t("personalDataVisible")}
                  value={genderVisibility}
                  options={[{ value: "yes", label: t("personalDataYes") }, { value: "no", label: t("personalDataNo") }]}
                  onChange={(value) => updateVisibility("gender_identity_visible", value === "yes")}
                  disabled={isGenderVisibilityLocked}
                  className={`${inputClassName} disabled:cursor-not-allowed disabled:opacity-65`}
                />
                <select
                  id="gender-visible"
                  value={genderVisibility}
                  onChange={(event) => updateVisibility("gender_identity_visible", event.target.value === "yes")}
                  disabled={isGenderVisibilityLocked}
                  className={`${inputClassName} hidden disabled:cursor-not-allowed disabled:opacity-65 xl:block`}
                >
                  <option value="yes">{t("personalDataYes")}</option>
                  <option value="no">{t("personalDataNo")}</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-5 shadow-[0_20px_45px_rgba(0,0,0,0.3)]">
          <h2 className="mb-4 text-lg font-semibold text-zinc-100">{t("personalDataPhotoAvatar")}</h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 overflow-hidden rounded-full border border-white/20 bg-zinc-900/80">
              {displayedAvatar ? (
                <Image
                  src={displayedAvatar}
                  alt="Avatar actual"
                  width={80}
                  height={80}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs tracking-[0.18em] text-zinc-400">AVATAR</div>
              )}
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="avatar-file" className={labelClassName}>
                {t("personalDataUploadPhoto")}
              </label>
              <label htmlFor="avatar-file" className={fileTriggerClassName}>
                {t("personalDataChooseFile")}
              </label>
              <input
                id="avatar-file"
                type="file"
                accept="image/*"
                onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                className="sr-only"
              />
              {avatarFile ? (
                <p className="max-w-full truncate text-xs text-zinc-400">{t("personalDataSelectedFile")}: {avatarFile.name}</p>
              ) : avatarUrl ? null : (
                <p className="text-xs text-zinc-400">{t("personalDataNoFileSelected")}</p>
              )}
            </div>
          </div>
        </section>

        {feedback ? (
          <div
            role="status"
            className={`rounded-xl border px-3 py-2 text-sm ${
              feedback.type === "success"
                ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                : "border-red-400/35 bg-red-500/10 text-red-200"
            }`}
          >
            {feedback.message}
          </div>
        ) : null}
        {errors.general ? <p className="text-sm text-red-300">{errors.general}</p> : null}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={isSubmitLocked}
            onClick={() => void handleSave()}
            className="rounded-xl border border-zinc-100 bg-zinc-100 px-6 py-3 text-sm font-semibold text-zinc-900 shadow-[0_8px_28px_rgba(255,255,255,0.08)] transition duration-200 hover:bg-white hover:shadow-[0_12px_34px_rgba(255,255,255,0.15)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {redirecting ? "Redirigiendo..." : saving ? "Guardando..." : t("personalDataSaveChanges")}
          </button>
        </div>

        <AccountSecuritySettings />
      </div>

      {showBirthDateModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-zinc-950 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
            <h3 className="text-lg font-semibold text-zinc-100">Confirmar fecha de nacimiento</h3>
            <p className="mt-3 text-sm leading-6 text-zinc-300">
              Fecha seleccionada: <span className="font-medium text-zinc-100">{formatBirthDate(form.birth_date)}</span>
              <br />
              Edad calculada: <span className="font-medium text-zinc-100">{pendingBirthDateAge ?? "No disponible"}</span>
            </p>
            <p className="mt-3 text-sm text-amber-200">{birthDateConfirmationCopy}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelBirthDate}
                className="rounded-lg border border-white/25 px-3 py-2 text-sm text-zinc-200 hover:border-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleModifyBirthDate}
                className="rounded-lg border border-white/25 px-3 py-2 text-sm text-zinc-200 hover:border-white"
              >
                Modificar
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmBirthDate()}
                className="rounded-lg border border-zinc-100 bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-white"
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
