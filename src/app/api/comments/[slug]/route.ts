import type { NextRequest } from "next/server";
import { forwardUserRequest } from "@/lib/auth";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return forwardUserRequest(`/comments/${encodeURIComponent(slug)}`, request, "GET");
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return forwardUserRequest(`/comments/${encodeURIComponent(slug)}`, request, "POST", await request.text());
}
