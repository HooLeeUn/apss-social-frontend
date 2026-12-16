import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

function load(path, dependencies = {}) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    (name) => dependencies[name], module, module.exports,
  );
  return module.exports;
}

const personalData = load("../lib/personal-data.ts", { "./api": {} });
const { getRegistrationBirthDateError, getRegistrationBackendBirthDateError } =
  load("../lib/registration-age.ts", { "./personal-data": personalData });

test("signup requires 18 completed years on the exact birthday", () => {
  const today = new Date(2026, 11, 15);
  assert.equal(getRegistrationBirthDateError("2008-12-16", today), "minimumAge");
  assert.equal(getRegistrationBirthDateError("2008-12-15", today), null);
  assert.equal(getRegistrationBirthDateError("2000-06-05", today), null);
});

test("signup applies March 1 in non-leap years and handles a change of year", () => {
  assert.equal(getRegistrationBirthDateError("2008-02-29", new Date(2026, 1, 28)), "minimumAge");
  assert.equal(getRegistrationBirthDateError("2008-02-29", new Date(2026, 2, 1)), null);
  assert.equal(getRegistrationBirthDateError("2009-01-01", new Date(2026, 11, 31)), "minimumAge");
  assert.equal(getRegistrationBirthDateError("2009-01-01", new Date(2027, 0, 1)), null);
});

test("signup rejects missing, impossible and future birth dates", () => {
  const today = new Date(2026, 11, 15);
  assert.equal(getRegistrationBirthDateError("", today), "birthRequired");
  for (const date of ["2007-02-29", "2008-04-31", "2008-2-01", "2026-12-16", "0000-01-01"]) {
    assert.equal(getRegistrationBirthDateError(date, today), "birthInvalid", date);
  }
});

test("signup localizes Django's minimum-age rejection and validates before POST", () => {
  const key = getRegistrationBackendBirthDateError(["Debes tener al menos 18 años para registrarte."]);
  assert.equal(key, "minimumAge");
  assert.equal(getRegistrationBackendBirthDateError(["La fecha de nacimiento no puede ser futura."]), "birthInvalid");
  const translations = read("../lib/auth-translations.ts");
  assert.match(translations, /minimumAge: "Debes tener al menos 18 años para registrarte."/);
  assert.match(translations, /minimumAge: "You must be at least 18 years old to sign up."/);
  const page = read("../app/signup/page.tsx");
  assert.match(page, /getRegistrationBackendBirthDateError\(value\)/);
  assert.match(page, /const submitRegistration[\s\S]*?getRegistrationBirthDateError\(form.birth_date\)[\s\S]*?return;[\s\S]*?fetch\(\`\$\{API_BASE_URL\}\/register\//);
});
