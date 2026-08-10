import { NextResponse } from "next/server";
import { fieldConfigFormSchema } from "@/application/dto/field-config-schema";
import { fieldConfigRepository } from "@/infrastructure/repositories/field-config-repository";
import { getAdminSession } from "@/infrastructure/auth/require-admin-session";
import { FIELD_CATALOG, fieldSupportsRequiredToggle } from "@/domain/entities/field-config";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ fieldKey: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { fieldKey } = await params;
  const catalogEntry = FIELD_CATALOG.find((f) => f.key === fieldKey);
  if (!catalogEntry) {
    return NextResponse.json({ error: "Unknown field" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = fieldConfigFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid field config", issues: parsed.error.issues },
      { status: 422 }
    );
  }

  // Locked fields (structural — e.g. property type, office size) can only
  // be relabelled, never hidden or made optional.
  const data = catalogEntry.locked
    ? { ...parsed.data, enabled: true, required: true }
    : {
        ...parsed.data,
        required: fieldSupportsRequiredToggle(catalogEntry) ? parsed.data.required : true,
      };

  const updated = await fieldConfigRepository.update(fieldKey, data);
  return NextResponse.json(updated);
}
