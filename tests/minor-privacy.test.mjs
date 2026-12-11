import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

function loadLibrary(path, dependencies) {
  const { outputText } = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const resolve = (name) => dependencies[name] ?? require(name);
  new Function("require", "module", "exports", outputText)(resolve, module, module.exports);
  return module.exports;
}

const api = loadLibrary("../lib/api.ts", {
  "./auth": { clearToken() {}, getToken() { return null; } },
});
const personal = loadLibrary("../lib/personal-data.ts", { "./api": api });
const privacy = loadLibrary("../lib/privacy.ts", { "./api": api });
const personalSettings = {
  age: 18,
  birth_date_visible: false,
  gender_identity_visible: false,
};

function mockFetch(t, ...responses) {
  const fetch = globalThis.fetch;
  const calls = [];
  t.after(() => { globalThis.fetch = fetch; });
  globalThis.fetch = async (url, options) => {
    const response = responses[calls.length];
    assert.ok(response, "unexpected request");
    calls.push({
      path: new URL(url).pathname,
      method: options.method ?? "GET",
      body: options.body ? JSON.parse(options.body) : undefined,
      cache: options.cache,
    });
    return Response.json(response.data, { status: response.status ?? 200 });
  };
  return calls;
}

test("ages 13, 15 and 17 see all three privacy controls locked to private values", () => {
  for (const age of [13, 15, 17]) {
    const conflicting = { age, birth_date_visible: true, gender_identity_visible: true };
    assert.deepEqual(personal.getPersonalVisibilityControls(conflicting, false), {
      canEdit: false, showAge: false, showGender: false,
    });
    assert.deepEqual(personal.getPersonalVisibilityChanges(conflicting, { birth_date_visible: true }, false, false), []);
    assert.deepEqual(privacy.getPrivacyControls(conflicting, "public"), {
      canEdit: false, under18: true, visibility: "private", showAge: false, showGender: false,
    });
  }
});

test("a fresh Django age of 18 unlocks private settings without sending any write", async (t) => {
  const calls = mockFetch(t,
    { data: { ...personalSettings, age: 17 } }, { data: { visibility: "private" } },
    { data: personalSettings }, { data: { visibility: "private" } },
  );
  const load = async () => {
    const person = await personal.getPersonalPrivacy();
    const profile = await privacy.getConfirmedProfilePrivacySettings();
    return {
      profile: privacy.getPrivacyControls(person, profile.visibility),
      personal: personal.getPersonalVisibilityControls(person, false),
    };
  };
  const minor = await load();
  assert.equal(minor.profile.canEdit, false);
  assert.equal(minor.personal.canEdit, false);
  const adult = await load();
  assert.deepEqual(adult.profile, {
    canEdit: true, under18: false, visibility: "private", showAge: false, showGender: false,
  });
  assert.deepEqual(adult.personal, { canEdit: true, showAge: false, showGender: false });
  assert.deepEqual(personal.getPersonalVisibilityChanges(personalSettings, {}, false, false), []);
  assert.ok(calls.every(({ method, cache }) => method === "GET" && cache === "no-store"));
});

test("missing, invalid and failed privacy responses cannot enable editing", async (t) => {
  mockFetch(t,
    { data: { ...personalSettings, age: null } },
    { data: { ...personalSettings, age: "18" } },
    { data: { age: 18, birth_date_visible: true } },
    { data: { visibility: null } },
    { status: 503, data: { detail: "Unavailable" } },
  );
  for (let i = 0; i < 2; i += 1) {
    assert.equal(privacy.getPrivacyControls(await personal.getPersonalPrivacy(), "public").canEdit, false);
  }
  await assert.rejects(personal.getPersonalPrivacy, /Incomplete personal privacy/);
  await assert.rejects(privacy.getConfirmedProfilePrivacySettings, /Missing profile visibility/);
  await assert.rejects(personal.getPersonalPrivacy, { status: 503 });
  assert.equal(privacy.getPrivacyControls(null, null).canEdit, false);
});

test("privacy changes use the correct endpoints and write one field per request", async (t) => {
  const calls = mockFetch(t,
    { data: { visibility: "public", friend_requests_restricted: false } },
    { data: { ...personalSettings, birth_date_visible: true } },
    { data: { ...personalSettings, birth_date_visible: true, gender_identity_visible: true } },
    { data: { first_name: "Updated" } },
  );
  await privacy.updateProfileVisibility("public");
  await personal.updatePersonalVisibility("birth_date_visible", true);
  await personal.updatePersonalVisibility("gender_identity_visible", true);
  await personal.updatePersonalData({ first_name: "Updated" });
  assert.deepEqual(calls.map(({ path, method, body }) => [path, method, body]), [
    ["/api/profile/privacy/", "PATCH", { visibility: "public" }],
    ["/api/me/personal-data/", "PATCH", { birth_date_visible: true }],
    ["/api/me/personal-data/", "PATCH", { gender_identity_visible: true }],
    ["/api/me/personal-data/", "PATCH", { first_name: "Updated" }],
  ]);
});

test("each Django 400 retains the protected field and the screen reloads confirmed data on rejection", async (t) => {
  const fields = ["visibility", "birth_date_visible", "gender_identity_visible"];
  mockFetch(t, ...fields.map((field) => ({ status: 400, data: { [field]: ["Unavailable"] } })));
  for (const field of fields) {
    const write = field === "visibility"
      ? privacy.updateProfileVisibility("public")
      : personal.updatePersonalVisibility(field, true);
    await assert.rejects(write, (error) => {
      assert.equal(error.status, 400);
      assert.deepEqual(error.fieldErrors[field], ["Unavailable"]);
      return true;
    });
  }
  const page = read("../app/privacy-security/page.tsx");
  const personalPage = read("../app/settings/personal-data/page.tsx");
  assert.match(page, /error\.fieldErrors\.visibility[\s\S]*?await loadPrivacy\(\)/);
  assert.match(personalPage, /catch \(error\) \{\s+const confirmedPrivacy = await getPersonalPrivacy\(\)[\s\S]*?error\.fieldErrors\[field\]/);
});

test("adult drafts only save changes and prefer not to say keeps gender hidden", () => {
  const settings = { ...personalSettings, birth_date_visible: true, gender_identity_visible: true };
  assert.deepEqual(personal.getPersonalVisibilityControls(settings, false), {
    canEdit: true, showAge: true, showGender: true,
  });
  assert.deepEqual(personal.getPersonalVisibilityControls(settings, true), {
    canEdit: true, showAge: true, showGender: false,
  });
  assert.deepEqual(personal.getPersonalVisibilityChanges(settings, { birth_date_visible: false }, false, false), [
    ["birth_date_visible", false],
  ]);
  assert.deepEqual(personal.getPersonalVisibilityChanges(settings, { gender_identity_visible: true }, true, true), [
    ["gender_identity_visible", false],
  ]);
  assert.deepEqual(personal.getPersonalVisibilityChanges(settings, {}, true, false), []);
});

test("incomplete privacy does not prevent loading other personal data", async (t) => {
  mockFetch(t, { data: { first_name: "ReCCool", age: 18, birth_date_visible: true } });
  const { data, privacy: settings } = await personal.getPersonalDataWithPrivacy();
  assert.equal(data.first_name, "ReCCool");
  assert.equal(settings, null);
  assert.equal(personal.getPersonalVisibilityControls(settings, false).canEdit, false);
});

test("visibility selects return to their original responsive Personal Data rows", () => {
  const page = read("../app/privacy-security/page.tsx");
  const personalPage = read("../app/settings/personal-data/page.tsx");
  const section = personalPage.split('t("personalDataPersonalInfo")')[1].split('t("personalDataPhotoAvatar")')[0];
  assert.doesNotMatch(page, /birth_date_visible|gender_identity_visible|privacySecurityShowAge|privacySecurityShowGender/);
  assert.match(section, /xl:col-span-5">\s*<label htmlFor="birth-date"[\s\S]*?xl:col-span-3">\s*<label htmlFor="age"[\s\S]*?xl:col-span-4">\s*<label htmlFor="birth-date-visible"/);
  assert.match(section, /xl:col-span-8">\s*<label htmlFor="gender-identity"[\s\S]*?xl:col-span-4">\s*<label htmlFor="gender-visible"/);
  for (const [id, lock] of [["birth-date-visible", "visibilityDisabled"], ["gender-visible", "isGenderVisibilityLocked"]]) {
    const block = section.split(`<label htmlFor="${id}"`)[1].split("</select>")[0];
    assert.match(block, new RegExp(`<MobileDarkSelect[\\s\\S]+?disabled=\\{${lock}\\}`));
    assert.match(block, new RegExp(`<select[\\s\\S]+?disabled=\\{${lock}\\}[\\s\\S]+?xl:block`));
  }
  const dataWrite = personalPage.split("const payload: PersonalDataPayload")[1].split("await updatePersonalData(payload)")[0];
  assert.doesNotMatch(dataWrite, /birth_date_visible|gender_identity_visible/);
  assert.match(section, /id="age"[^>]+readOnly/);
  assert.match(section, /id="birth-date"[\s\S]*?disabled=\{birthDateLocked\}/);
});

test("only public profiles show restriction sections and public-to-private still confirms", () => {
  const page = read("../app/privacy-security/page.tsx");
  assert.equal(privacy.getPrivacyControls({ ...personalSettings, age: 15 }, "public").visibility, "private");
  assert.equal(privacy.getPrivacyControls(personalSettings, "private").visibility, "private");
  assert.equal(privacy.getPrivacyControls(personalSettings, "public").visibility, "public");
  assert.match(page, /!loadingVisibility && controls\.visibility === "public" \? \([\s\S]*?handleFriendRequestsRestrictionChange[\s\S]*?handleBlockUser[\s\S]*?handleUnblockUser/);
  assert.match(page, /visibility === "public" && nextVisibility === "private"[\s\S]*?setShowConfirmPrivate\(true\)/);
  assert.match(page, /showConfirmPrivate \? \([\s\S]*?executeVisibilityUpdate\("private"\)/);
  assert.match(page, /disabled=\{privacyDisabled\}\s+aria-pressed=\{controls.visibility === "public"\}/);
});

test("both pages revalidate on foreground without polling", () => {
  for (const path of ["../app/privacy-security/page.tsx", "../app/settings/personal-data/page.tsx"]) {
    const page = read(path);
    assert.match(page, /document\.addEventListener\("visibilitychange", revalidateWhenVisible\)/);
    assert.doesNotMatch(page, /setInterval\(/);
  }
});


test("profile visibility notifications only publish a confirmed Django value", async (t) => {
  const events = [];
  const originalWindow = globalThis.window;
  globalThis.window = { dispatchEvent(event) { events.push(event); } };
  t.after(() => {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  });
  mockFetch(t,
    { data: { visibility: "private" } },
    { status: 400, data: { visibility: ["Unavailable"] } },
    { data: {} },
    { data: { visibility: "public" } },
  );

  await privacy.updateProfileVisibility("private");
  await assert.rejects(() => privacy.updateProfileVisibility("public"), { status: 400 });
  await assert.rejects(() => privacy.updateProfileVisibility("public"), /Missing profile visibility/);
  await privacy.updateProfileVisibility("public");
  assert.deepEqual(events.map(({ type, detail }) => [type, detail]), [
    [privacy.PROFILE_VISIBILITY_CHANGED_EVENT, "private"],
    [privacy.PROFILE_VISIBILITY_CHANGED_EVENT, "public"],
  ]);
});
