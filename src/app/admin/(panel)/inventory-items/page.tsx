import type { Metadata } from "next";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { INVENTORY_OPTION_GROUPS } from "@/domain/entities/quote-option";
import { InventoryItemsTabs } from "@/presentation/components/admin/inventory-items-tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inventory Checklist Items",
  robots: { index: false, follow: false },
};

export default async function AdminInventoryItemsPage() {
  const entries = await Promise.all(
    INVENTORY_OPTION_GROUPS.map(async (group) => [group, await quoteOptionRepository.listAll(group)] as const)
  );
  const initialOptionsByGroup = Object.fromEntries(entries) as Record<
    (typeof INVENTORY_OPTION_GROUPS)[number],
    Awaited<ReturnType<typeof quoteOptionRepository.listAll>>
  >;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Inventory checklist items</h1>
        <p className="mt-1 text-sm text-slate">
          Manage the room-by-room checklist shown on the Inventory step — add, rename, hide, or
          reorder items with drag-and-drop. Choose a property type, then a room, to edit its list.
          Changes apply to the quote form immediately.
        </p>
      </div>

      <InventoryItemsTabs initialOptionsByGroup={initialOptionsByGroup} />
    </div>
  );
}
