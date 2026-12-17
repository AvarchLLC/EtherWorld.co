import type { NextRequest } from "next/server";
import { forwardUserRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  return forwardUserRequest("/bookmarks", request, "GET");
}

export async function POST(request: NextRequest) {
  return forwardUserRequest("/bookmarks", request, "POST", await request.text());
}
