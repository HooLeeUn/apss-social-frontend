import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { NextRequest } = require("next/server");

function load(path, dependencies = {}) {
  const code = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    (name) => dependencies[name] ?? require(name), module, module.exports,
  );
  return module.exports;
}

const upstream = load("../app/api/reaction-playback/upstream.ts");
const content = load("../app/api/reaction-playback/[id]/route.ts", { "../upstream": upstream });
const session = load("../app/api/reaction-playback/session/route.ts", { "../upstream": upstream });

test("protects issuance from CSRF and keeps the DRF token and grant out of the client response", async (t) => {
  const token = "a".repeat(40);
  const fetchMock = t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.equal(options.headers.Authorization, `Token ${token}`);
    assert.equal(options.redirect, "error");
    return Response.json({ grant: "signed-grant", max_age: 300 });
  });
  const url = "https://staging.reccool.test/api/reaction-playback/session/";
  const request = (origin, authenticated = true) => new NextRequest(url, {
    method: "POST",
    headers: { Origin: origin, ...(authenticated ? { Authorization: `Token ${token}` } : {}) },
  });
  assert.equal((await session.POST(request("https://other.test"))).status, 403);
  assert.equal(fetchMock.mock.callCount(), 0);
  const response = await session.POST(request("https://staging.reccool.test"));
  const cookie = response.headers.get("Set-Cookie");
  assert.equal(response.status, 204);
  assert.equal(await response.text(), "");
  assert.match(cookie, /reccool_reaction_grant=signed-grant/);
  for (const flag of [/HttpOnly/i, /Secure/i, /SameSite=strict/i, /Max-Age=300/i, /Path=\/api\/reaction-playback\//i]) {
    assert.match(cookie, flag);
  }
  assert.doesNotMatch(cookie, new RegExp(token));
  const logout = await session.POST(request("https://staging.reccool.test", false));
  assert.match(logout.headers.get("Set-Cookie"), /Max-Age=0/i);
});

test("streams a seek response, forwards HEAD and exposes only playback headers", async (t) => {
  const calls = [];
  const bytes = [8, 9];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    const head = options.method === "HEAD";
    const responseBody = head ? null : new ReadableStream({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
    return new Response(responseBody, {
      status: head ? 200 : 206,
      headers: {
        "Content-Range": "bytes 8-9/10",
        "Content-Length": head ? "10" : "2",
        "Accept-Ranges": "bytes",
        "Content-Type": "video/mp4",
        "Set-Cookie": "private-upstream=secret",
        "Location": "https://origin.test/private",
      },
    });
  });
  const url = "https://staging.reccool.test/api/reaction-playback/17/";
  const params = { params: Promise.resolve({ id: "17" }) };
  const partial = await content.GET(new NextRequest(url, {
    headers: { Range: "bytes=8-", Cookie: "reccool_reaction_grant=grant; other=secret", Authorization: "Token secret" },
  }), params);
  assert.equal(partial.status, 206);
  assert.deepEqual([...new Uint8Array(await partial.arrayBuffer())], bytes);
  assert.equal(partial.headers.get("Content-Range"), "bytes 8-9/10");
  assert.equal(partial.headers.get("Location"), null);
  assert.equal(partial.headers.get("Set-Cookie"), null);
  assert.match(partial.headers.get("Cache-Control"), /no-store/);
  assert.equal(calls[0].url.pathname, "/api/reaction-playback/17/");
  assert.equal(calls[0].options.headers.get("Range"), "bytes=8-");
  assert.equal(calls[0].options.headers.get("X-Reaction-Playback-Grant"), "grant");
  assert.equal(calls[0].options.headers.has("Authorization"), false);
  assert.equal(calls[0].options.headers.has("Cookie"), false);
  const head = await content.HEAD(new NextRequest(url, { method: "HEAD" }), params);
  assert.equal(calls[1].options.method, "HEAD");
  assert.equal(head.body, null);
  assert.equal(head.headers.get("Content-Length"), "10");
});

test("preserves native playback controls and waits for the session before attaching a protected source", () => {
  let ready = false;
  const { ReactionVideo } = load("../components/ReactionVideo.tsx", {
    react: { useEffect() {}, useState: () => [ready, () => {}] },
    "../lib/auth": {},
  });
  const ref = { current: null };
  const onLoadedData = () => {};
  const onEnded = () => {};
  const src = "/api/reaction-playback/17/";
  const config = { src, ref, onLoadedData, onEnded, autoPlay: true, muted: true, playsInline: true };

  assert.equal(ReactionVideo(config).props.src, undefined);
  ready = true;
  const element = ReactionVideo(config);
  assert.equal(element.type, "video");
  for (const [name, value] of Object.entries(config)) assert.equal(element.props[name], value);
  ready = false;
  const legacy = "https://media.example.test/video_comments/legacy.mp4";
  assert.equal(ReactionVideo({ src: legacy }).props.src, legacy);
});

test("forwards a full 50 MiB transfer as a stream", async (t) => {
  const chunk = new Uint8Array(1024 * 1024);
  const chunks = 50;
  let sent = 0;
  const body = new ReadableStream({
    pull(controller) {
      if (sent === chunks) return controller.close();
      sent += 1;
      controller.enqueue(chunk);
    },
  });
  t.mock.method(globalThis, "fetch", async () => new Response(body, {
    headers: { "Content-Length": String(chunks * chunk.length), "Content-Type": "video/mp4" },
  }));
  const url = "https://staging.reccool.test/api/reaction-playback/17/";
  const response = await content.GET(new NextRequest(url), { params: Promise.resolve({ id: "17" }) });
  assert.equal(response.status, 200);
  assert.equal(response.body, body);
  assert.ok(sent < chunks);
  let received = 0;
  for await (const block of response.body) received += block.length;
  assert.equal(received, 50 * 1024 * 1024);
});

test("a transient renewal failure keeps the current video source attached", async (t) => {
  let ready = false;
  let succeeds = true;
  let effect;
  let refresh;
  const oldWindow = globalThis.window;
  globalThis.window = {
    setInterval(callback) { refresh = callback; },
    clearInterval() {},
    addEventListener() {},
    removeEventListener() {},
  };
  t.after(() => { globalThis.window = oldWindow; });
  const { ReactionVideo } = load("../components/ReactionVideo.tsx", {
    react: {
      useEffect(callback) { effect = callback; },
      useState: () => [ready, (value) => { ready = value; }],
    },
    "../lib/auth": {
      getToken: () => "current user token",
      preparePlaybackSession: async () => succeeds,
    },
  });
  const src = "/api/reaction-playback/17/";
  assert.equal(ReactionVideo({ src }).props.src, undefined);
  const cleanup = effect();
  await Promise.resolve();
  assert.equal(ReactionVideo({ src }).props.src, src);
  succeeds = false;
  await refresh();
  assert.equal(ReactionVideo({ src }).props.src, src);
  cleanup();
});
