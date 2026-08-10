import { NextResponse } from "next/server";
import { quoteOptionFormSchema, quoteOptionGroupSchema } from "@/application/dto/quote-option-schema";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";

// property-type is structural (it decides which whole sub-form renders), so
// admins can rename/hide the three fixed values but not add a fourth —
// adding one with no matching house/flat/office fields would break the form.
const LOCKED_GROUPS = new Set(["property-type"]);

export async function GET(_request: Request, { params }: { params: Promise<{ group: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const groupParsed = quoteOptionGroupSchema.safeParse((await params).group);
  if (!groupParsed.success) {
    return NextResponse.json({ error: "Unknown option group" }, { status: 404 });
  }

  const options = await quoteOptionRepository.listAll(groupParsed.data);
  return NextResponse.json(options);
}

export async function POST(request: Request, { params }: { params: Promise<{ group: string }> }) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const groupParsed = quoteOptionGroupSchema.safeParse((await params).group);
  if (!groupParsed.success) {
    return NextResponse.json({ error: "Unknown option group" }, { status: 404 });
  }

  if (LOCKED_GROUPS.has(groupParsed.data)) {
    return NextResponse.json(
      { error: "This list can't have options added or removed — only relabelled or hidden." },
      { status: 400 }
    );
  }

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

  const created = await quoteOptionRepository.create(groupParsed.data, parsed.data);
  return NextResponse.json(created, { status: 201 });
}
