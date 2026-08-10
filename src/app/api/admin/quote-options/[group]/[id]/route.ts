import { NextResponse } from "next/server";
import { quoteOptionFormSchema } from "@/application/dto/quote-option-schema";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

const LOCKED_GROUPS = new Set(["property-type"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ group: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = quoteOptionFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid option", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  const existing = await quoteOptionRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Option not found" }, { status: 404 });
  }

  // Never let the last visible property type get hidden — the quote form
  // would have nothing to show on that step.
  if (existing.group === "property-type" && !parsed.data.enabled) {
    const siblings = await quoteOptionRepository.listAll("property-type");
    const otherEnabled = siblings.some((o) => o.id !== id && o.enabled);
    if (!otherEnabled) {
      return NextResponse.json(
        { error: "At least one property type must stay visible on the quote form." },
        { status: 400 }
      );
    }
  }

  const updated = await quoteOptionRepository.update(id, parsed.data);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ group: string; id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await quoteOptionRepository.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Option not found" }, { status: 404 });
  }
  if (LOCKED_GROUPS.has(existing.group)) {
    return NextResponse.json(
      { error: "This list can't have options added or removed — only relabelled or hidden." },
      { status: 400 }
    );
  }

  await quoteOptionRepository.delete(id);
  return NextResponse.json({ ok: true });
}
