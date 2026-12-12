// No test framework import, same rule as http.test.ts: nothing fetched at test time.
// Run with: deno test --allow-env supabase/functions/_shared/providers.test.ts

import { ScribeASR, stripBidiControls } from "./providers.ts";

function assertEquals<T>(actual: T, expected: T, msg = "assertEquals") {
  if (actual !== expected) {
    throw new Error(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

Deno.test("stripBidiControls removes U+202A..U+202E and nothing else", () => {
  assertEquals(stripBidiControls("\u202Bمرحبا بالعالم\u202C"), "مرحبا بالعالم");
  assertEquals(stripBidiControls("a\u202Ab\u202Bc\u202Cd\u202De\u202Ef"), "abcdef");
  // Neighbours of the range, and the Arabic letter mark, must survive.
  const keep = "\u2029x\u202Fy\u061Cz\u200F";
  assertEquals(stripBidiControls(keep), keep);
});

Deno.test("ScribeASR sends scribe_v2 and returns clean text", async () => {
  Deno.env.set("ELEVENLABS_API_KEY", "test-key");
  const realFetch = globalThis.fetch;
  let sent: FormData | undefined;
  globalThis.fetch = (_url: string | URL | Request, init?: RequestInit) => {
    sent = init?.body as FormData;
    return Promise.resolve(
      new Response(
        JSON.stringify({
          text: "\u202B طيب، أنا عايز أعمل حاجة. \u202C",
          language_code: "ara",
          words: [{ probability: 0.9 }, { probability: 0.7 }],
        }),
        { status: 200 },
      ),
    );
  };
  try {
    const out = await new ScribeASR().transcribe(new Blob(["x"]), "ar");
    assertEquals(sent?.get("model_id"), "scribe_v2");
    assertEquals(sent?.get("language_code"), "ara");
    assertEquals(sent?.get("tag_audio_events"), "false");
    assertEquals(out.text, "طيب، أنا عايز أعمل حاجة.");
    assertEquals(out.model, "scribe_v2");
    assertEquals(Math.round(out.confidence * 100), 80);
  } finally {
    globalThis.fetch = realFetch;
  }
});
