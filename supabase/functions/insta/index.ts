// 인스타 게시물 링크 → 본문 글만 읽어서 돌려줘요. (AI 사용 없음, 비용 없음)
// 여행 암호가 맞을 때만 동작하고, 인스타그램 게시물 주소가 아니면 읽지 않아요.
// 배포: supabase functions deploy insta --project-ref <프로젝트> --no-verify-jwt
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const PUBLISHABLE = "sb_publishable_ZkX-cJ2WpXarHCZzBhvCmw_bYdlRK3L"; // 앱에도 들어 있는 공개 키
const ORIGINS = ["https://ptthdus-svg.github.io"];
const UA = { "User-Agent": "Mozilla/5.0", "Accept-Language": "en" };

const unescapeHtml = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

const codeOf = (u: string) => u.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]{5,40})/)?.[1] ?? "";
const isShare = (u: string) => /^https:\/\/(?:www\.)?instagram\.com\/share\/(?:(?:p|reel)\/)?[\w-]{5,40}\/?(?:\?|$)/.test(u);

async function get(url: string) {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(12000) });
    return { status: r.status, url: r.url, text: await r.text() };
  } catch {
    return { status: 0, url, text: "" };
  }
}

function fromEmbed(t: string) {
  const m = t.match(/class="Caption">([\s\S]*?)<div class="CaptionComments"/) ?? t.match(/class="Caption">([\s\S]*?)<\/div>/);
  if (!m) return { caption: "", author: "" };
  const author = m[1].match(/class="CaptionUsername"[^>]*>([^<]*)</)?.[1] ?? "";
  const body = m[1].replace(/<a class="CaptionUsername"[\s\S]*?<\/a>/, "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");
  return { caption: unescapeHtml(body).trim(), author };
}
function fromPage(t: string) {
  const title = unescapeHtml(t.match(/property="og:title" content="([^"]*)"/)?.[1] ?? "");
  return title.match(/Instagram\s*:\s*"([\s\S]*)"\s*$/)?.[1]?.trim() ?? "";
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const cors = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "content-type, apikey, authorization",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  const out = (o: unknown, status = 200) => Response.json(o, { status, headers: cors });
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return out({ ok: false, reason: "method" }, 405);

  let code = "", url = "";
  try {
    const b = await req.json();
    code = String(b.code ?? "").slice(0, 200);
    url = String(b.url ?? "").trim().slice(0, 500);
  } catch { return out({ ok: false, reason: "bad" }, 400); }
  let short = isShare(url) ? "" : codeOf(url); // share 주소도 모양이 비슷해서 먼저 걸러요
  if (!short && !isShare(url)) return out({ ok: false, reason: "link" });

  const chk = await fetch(`${SB_URL}/rest/v1/rpc/trip_ok`, {
    method: "POST", headers: { apikey: PUBLISHABLE, "Content-Type": "application/json" }, body: JSON.stringify({ p_code: code }),
  }).then((r) => r.ok ? r.json() : null).catch(() => null);
  if (chk === null) return out({ ok: false, reason: "server" });
  if (chk !== true) return out({ ok: false, reason: "code" });

  if (!short) { // 공유용 짧은 링크는 진짜 주소로 바꿔요
    short = codeOf((await get(url)).url);
    if (!short) return out({ ok: false, reason: "unread" });
  }
  const link = `https://www.instagram.com/p/${short}/`;
  const [embed, page] = await Promise.all([get(link + "embed/captioned/"), get(link)]);
  const a = fromEmbed(embed.text), b = fromPage(page.text);
  const caption = (b.length > a.caption.length ? b : a.caption).slice(0, 6000);
  if (!caption) return out({ ok: false, reason: "unread", link, key: short });
  return out({ ok: true, link, key: short, author: a.author, caption });
});
