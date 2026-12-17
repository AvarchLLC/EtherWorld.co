import type { NextRequest } from "next/server";
import { forwardUserRequest } from "@/lib/auth";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  return forwardUserRequest(`/comments/${encodeURIComponent(slug)}/${encodeURIComponent(id)}`, request, "DELETE");
}
