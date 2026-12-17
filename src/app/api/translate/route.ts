import { NextResponse, type NextRequest } from "next/server";

const LANG_NAMES: Record<string, string> = {
  es: "Spanish",
  hi: "Hindi",
  zh: "Simplified Chinese",
  fr: "French",
  de: "German",
  ja: "Japanese",
  ko: "Korean",
};

// In-memory cache per (slug + lang) so each article is only translated once per server instance.
const cache = new Map<string, { title: string; html: string }>();

async function translateWithGemini(apiKey: string, targetLang: string, title: string, html: string) {
  const prompt = `Translate the following article title and HTML body into ${targetLang}.
Rules:
- Preserve ALL HTML tags, attributes, href URLs, class names, tables, and code blocks (<pre>/<code>) intact.
- Do NOT translate code snippets, URLs, or EIP/ERC numbers (e.g. EIP-1559).
- Return ONLY valid JSON with keys "title" and "html".

Title: ${JSON.stringify(title)}
HTML: ${JSON.stringify(html)}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return JSON.parse(text) as { title: string; html: string };
}

async function translateWithChatAPI(
  endpoint: string,
  apiKey: string,
  model: string,
  targetLang: string,
  title: string,
  html: string,
) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `Translate the article title and HTML body into ${targetLang}. Preserve all HTML tags, attributes, URLs, tables, and <pre>/<code> blocks intact. Do NOT translate code snippets, URLs, or EIP/ERC numbers. Return JSON {"title": "...", "html": "..."}.`,
        },
        { role: "user", content: JSON.stringify({ title, html }) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Chat API error ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return JSON.parse(data.choices?.[0]?.message?.content ?? "{}") as { title: string; html: string };
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    slug?: string;
    lang?: string;
    title?: string;
    html?: string;
  } | null;

  const slug = body?.slug?.trim();
  const lang = body?.lang?.trim().toLowerCase();
  const title = body?.title ?? "";
  const html = body?.html ?? "";

  if (!slug || !lang || !LANG_NAMES[lang] || !html) {
    return NextResponse.json({ error: "Invalid translation request." }, { status: 400 });
  }

  const key = `${slug}:${lang}`;
  const hit = cache.get(key);
  if (hit) return NextResponse.json(hit);

  const xaiKey = process.env.XAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!xaiKey && !geminiKey && !openaiKey) {
    return NextResponse.json(
      { error: "Server translation key not configured. Use Chrome for on-device translation or set XAI_API_KEY / GEMINI_API_KEY / OPENAI_API_KEY." },
      { status: 503 },
    );
  }

  try {
    const result = xaiKey
      ? await translateWithChatAPI("https://api.x.ai/v1/chat/completions", xaiKey, "grok-3-mini", LANG_NAMES[lang], title, html)
      : geminiKey
        ? await translateWithGemini(geminiKey, LANG_NAMES[lang], title, html)
        : await translateWithChatAPI("https://api.openai.com/v1/chat/completions", openaiKey!, "gpt-4o-mini", LANG_NAMES[lang], title, html);
    if (!result?.html) throw new Error("Empty translation");
    cache.set(key, result);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Translation failed:", (err as Error).message);
    return NextResponse.json({ error: "Translation failed. Please try again." }, { status: 502 });
  }
}
