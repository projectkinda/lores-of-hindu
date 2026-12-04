// Edge Function: get-audio-url
// Returns a 1-hour signed URL for an episode clip or a verse chant.
//
//   POST { story_id, lang, clip }        clip = "part1" | "part2" | "full"
//   POST { verse: "2.41" }                verse chant
//   → { url, expires_in }
//
// Access checks live in the database (audio_path_for / chant_path_for), run as
// the calling user. This function only signs the path they return.

import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const EXPIRES_IN = 3600;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "not signed in" }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  let body: { story_id?: string; lang?: string; clip?: string; verse?: string };
  try { body = await req.json(); } catch { return json({ error: "invalid json" }, 400); }

  let path: string | null = null;
  if (body.verse) {
    const m = /^(\d{1,2})\.(\d{1,3})$/.exec(body.verse);
    if (!m) return json({ error: "verse must look like 2.41" }, 400);
    const { data, error } = await asUser.rpc("chant_path_for", { p_chapter: +m[1], p_verse: +m[2] });
    if (error) return json({ error: error.message }, 400);
    path = data;
  } else {
    const { story_id, lang = "en", clip } = body;
    if (!story_id || !clip || !["part1", "part2", "full"].includes(clip)) {
      return json({ error: "story_id and clip (part1|part2|full) are required" }, 400);
    }
    const { data, error } = await asUser.rpc("audio_path_for", { p_story_id: story_id, p_lang: lang, p_clip: clip });
    if (error) {
      const status = error.code === "42501" ? 403 : error.code === "28000" ? 401 : 404;
      return json({ error: error.message }, status);
    }
    path = data;
  }
  if (!path) return json({ error: "audio not available yet" }, 404);

  const { data: signed, error: signError } = await admin.storage.from("audio").createSignedUrl(path, EXPIRES_IN);
  if (signError || !signed) return json({ error: "could not sign audio url" }, 500);
  return json({ url: signed.signedUrl, expires_in: EXPIRES_IN });
});
