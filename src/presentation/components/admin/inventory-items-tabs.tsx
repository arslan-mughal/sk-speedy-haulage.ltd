"use client";

import { useState } from "react";
import type { QuoteOptionRecord, INVENTORY_OPTION_GROUPS } from "@/domain/entities/quote-option";
import { QuoteOptionsManager } from "@/presentation/components/admin/quote-options-manager";
import { TabList, TabButton } from "@/presentation/components/ui/tabs";

// This page's rooms only ever cover the 12 inventory-item groups — not the
// 5 "classic" groups (those live on their own page, see
// quote-options-tabs.tsx) — so every group reference in this file is
// scoped to that narrower type, matching what page.tsx actually fetches.
type InventoryGroup = (typeof INVENTORY_OPTION_GROUPS)[number];

interface RoomTab {
  group: InventoryGroup;
  label: string;
}

interface SectionTab {
  key: string;
  label: string;
  rooms: RoomTab[];
}

const SECTIONS: SectionTab[] = [
  {
    key: "house",
    label: "House",
    rooms: [
      { group: "inventory-house-living", label: "Living room" },
      { group: "inventory-house-kitchen", label: "Kitchen & dining" },
      { group: "inventory-house-bedroom", label: "Bedroom" },
      { group: "inventory-house-garage", label: "Garage" },
      { group: "inventory-house-garden", label: "Garden" },
    ],
  },
  {
    key: "flat",
    label: "Flat",
    rooms: [
      { group: "inventory-flat-main", label: "Main living area" },
      { group: "inventory-flat-kitchen", label: "Kitchen" },
      { group: "inventory-flat-bedroom", label: "Bedroom" },
      { group: "inventory-flat-balcony", label: "Balcony / storage" },
    ],
  },
  {
    key: "office",
    label: "Office",
    rooms: [
      { group: "inventory-office-furniture", label: "Furniture" },
      { group: "inventory-office-it", label: "IT equipment" },
      { group: "inventory-office-meeting", label: "Meeting room" },
    ],
  },
];

export function InventoryItemsTabs({
  initialOptionsByGroup,
}: {
  /** Only the 12 inventory-item groups — see INVENTORY_OPTION_GROUPS. */
  initialOptionsByGroup: Record<InventoryGroup, QuoteOptionRecord[]>;
}) {
  // SECTIONS is static, non-empty, hardcoded data — the `!`/`?? SECTIONS[0]!`
  // fallbacks below are safe by construction, and needed because plain
  // array indexing is `T | undefined` under this project's
  // noUncheckedIndexedAccess setting.
  const firstSection = SECTIONS[0]!;
  const [activeSectionKey, setActiveSectionKey] = useState(firstSection.key);
  const activeSection = SECTIONS.find((s) => s.key === activeSectionKey) ?? firstSection;
  const [activeGroup, setActiveGroup] = useState<InventoryGroup>(activeSection.rooms[0]!.group);

  function selectSection(key: string) {
    const section = SECTIONS.find((s) => s.key === key) ?? firstSection;
    setActiveSectionKey(key);
    setActiveGroup(section.rooms[0]!.group);
  }

  const activeRoom = activeSection.rooms.find((r) => r.group === activeGroup) ?? activeSection.rooms[0]!;

  return (
    <div className="flex flex-col gap-5">
      <TabList label="Property type">
        {SECTIONS.map((section) => (
          <TabButton
            key={section.key}
            active={activeSectionKey === section.key}
            onClick={() => selectSection(section.key)}
          >
            {section.label}
          </TabButton>
        ))}
      </TabList>

      <TabList label="Room" variant="nested">
        {activeSection.rooms.map((room) => (
          <TabButton
            key={room.group}
            active={activeGroup === room.group}
            onClick={() => setActiveGroup(room.group)}
            size="sm"
          >
            {room.label}
          </TabButton>
        ))}
      </TabList>

      <p className="text-sm text-slate">
        These are the items customers can add quantities for under &ldquo;{activeRoom.label}&rdquo; when
        they select {activeSection.label.toLowerCase()} on the quote form.
        {activeRoom.group.endsWith("-bedroom") &&
          " The same list is repeated for every bedroom the customer tells us about."}
      </p>

      <QuoteOptionsManager
        key={activeRoom.group}
        group={activeRoom.group}
        initialOptions={initialOptionsByGroup[activeRoom.group]}
        addPlaceholder={`Item name, e.g. ${activeRoom.label === "Living room" ? "Floor lamp" : "New item"}`}
        emptyHint="No items yet — add one below."
      />
    </div>
  );
}
