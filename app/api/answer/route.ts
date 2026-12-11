import { rejectAnonymous } from "@/lib/require-user";
import { answer } from "@/lib/answer";

export const maxDuration = 300;

/** "Just answer": one routed Command Code call. */
export async function POST(request: Request) {
  const rejected = await rejectAnonymous();
  if (rejected) return rejected;
  const { text } = (await request.json()) as { text?: string };
  if (!text?.trim()) return Response.json({ error: "text is required" }, { status: 400 });

  const { ok, status, body, router, routerError } = await answer(text);
  if (!ok) return Response.json(body, { status });
  return Response.json({ ...body, router, router_error: routerError });
}
