import { spawn } from "node:child_process";
import { promises as fs, createReadStream } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse, type NextRequest } from "next/server";
import { getPostBySlug } from "@/lib/ghost";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CACHE_DIR = process.env.TTS_CACHE_DIR || "/var/cache/etherworld-tts";
const PIPER_BIN = process.env.PIPER_BIN || "/opt/piper/piper";
const PIPER_MODEL = process.env.PIPER_MODEL || "/opt/piper/voices/en_US-lessac-medium.onnx";

const inFlight = new Map<string, Promise<string>>();

function htmlToSpokenText(title: string, rawHtml: string): string {
  const cleaned = rawHtml
    .replace(/<(script|style|pre|code|svg|noscript)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<figure[^>]*class="[^"]*kg-embed-card[^"]*"[^>]*>[\s\S]*?<\/figure>/gi, " ")
    .replace(/<\/(p|h1|h2|h3|h4|h5|h6|li|blockquote|div)>/gi, ". ")
    .replace(/<br\s*\/?>/gi, ". ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, " and ")
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/gi, '"')
    .replace(/&mdash;|&ndash;/gi, ", ")
    .replace(/\b(EIP|ERC)-(\d+)\b/gi, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();

  const combined = `${title}. ${cleaned}`.slice(0, 25000);
  return combined;
}

function runCommand(cmd: string, args: string[], stdinText?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["pipe", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited with ${code}: ${stderr.slice(0, 300)}`));
    });
    if (stdinText !== undefined) {
      child.stdin.write(stdinText);
    }
    child.stdin.end();
  });
}

async function ensureMp3(slug: string): Promise<string> {
  const target = path.join(CACHE_DIR, `${slug}.mp3`);
  try {
    const st = await fs.stat(target);
    if (st.size > 1024) return target;
  } catch {
    // not cached yet
  }

  const existing = inFlight.get(slug);
  if (existing) return existing;

  const job = (async () => {
    const post = await getPostBySlug(slug);
    if (!post || post.visibility !== "public") {
      throw new Error("NOT_FOUND");
    }

    await fs.mkdir(CACHE_DIR, { recursive: true });
    const spoken = htmlToSpokenText(post.title, post.html ?? "");
    const wavTmp = path.join(CACHE_DIR, `${slug}.${process.pid}.wav`);
    const mp3Tmp = path.join(CACHE_DIR, `${slug}.${process.pid}.mp3`);

    try {
      await runCommand(PIPER_BIN, ["--model", PIPER_MODEL, "--output_file", wavTmp], spoken);
      await runCommand("ffmpeg", ["-y", "-loglevel", "error", "-i", wavTmp, "-codec:a", "libmp3lame", "-b:a", "64k", mp3Tmp]);
      await fs.rename(mp3Tmp, target);
      return target;
    } finally {
      await fs.unlink(wavTmp).catch(() => {});
      await fs.unlink(mp3Tmp).catch(() => {});
    }
  })().finally(() => {
    inFlight.delete(slug);
  });

  inFlight.set(slug, job);
  return job;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]+$/i.test(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  let filePath: string;
  try {
    filePath = await ensureMp3(slug);
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Audio generation unavailable" }, { status: 503 });
  }

  const stat = await fs.stat(filePath);
  const total = stat.size;
  const range = request.headers.get("range");

  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!m) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    const start = m[1] ? Number(m[1]) : 0;
    const end = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
    if (start > end || start >= total) {
      return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    }
    const stream = createReadStream(filePath, { start, end });
    return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
      status: 206,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(end - start + 1),
        "Content-Range": `bytes ${start}-${end}/${total}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  const stream = createReadStream(filePath);
  return new NextResponse(Readable.toWeb(stream) as ReadableStream, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(total),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
