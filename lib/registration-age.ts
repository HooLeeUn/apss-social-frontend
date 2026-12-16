import { getAgeFromBirthDate } from "./personal-data";

export const MINIMUM_REGISTRATION_AGE = 18;

export function getRegistrationBirthDateError(birthDate: string, today = new Date()) {
  if (!birthDate) return "birthRequired";

  const age = getAgeFromBirthDate(birthDate, today);
  if (age === null) return "birthInvalid";
  if (age < MINIMUM_REGISTRATION_AGE) return "minimumAge";
  return null;
}

export function getRegistrationBackendBirthDateError(errors: unknown[]) {
  if (errors.includes(`Debes tener al menos ${MINIMUM_REGISTRATION_AGE} años para registrarte.`)) {
    return "minimumAge";
  }
  return "birthInvalid";
}
