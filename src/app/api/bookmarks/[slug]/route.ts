import type { NextRequest } from "next/server";
import { forwardUserRequest } from "@/lib/auth";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return forwardUserRequest(`/bookmarks/${encodeURIComponent(slug)}`, request, "DELETE");
}
