"use client";

import { useState } from "react";
import type { QuoteOptionRecord, STANDARD_OPTION_GROUPS } from "@/domain/entities/quote-option";
import { QuoteOptionsManager } from "@/presentation/components/admin/quote-options-manager";
import { TabList, TabButton } from "@/presentation/components/ui/tabs";

// This page's tabs only ever cover the 5 "classic" groups — not the 12
// inventory-item groups (those live on their own page, see
// inventory-items-tabs.tsx) — so every group reference in this file is
// scoped to that narrower type, matching what page.tsx actually fetches.
type StandardGroup = (typeof STANDARD_OPTION_GROUPS)[number];

interface TabConfig {
  group: StandardGroup;
  label: string;
  hint: string;
  locked?: boolean;
  emptyHint?: string;
  addPlaceholder?: string;
}

const TABS: TabConfig[] = [
  {
    group: "crew-size",
    label: "Crew & van size",
    hint: "Shown on Move Details — e.g. \"1 Man + Van\", \"Self Loading\".",
    addPlaceholder: "Label, e.g. 2 Man + Van",
  },
  {
    group: "property-type",
    label: "Property type",
    hint: "The three property types are fixed (each has its own form fields), but you can rename or hide them.",
    locked: true,
  },
  {
    group: "office-size",
    label: "Office size",
    hint: "Shown when \"Office\" is selected as the property type.",
    addPlaceholder: "Label, e.g. Extra Large",
  },
  {
    group: "packing-type",
    label: "Packing service",
    hint: "Shown when the customer requests a packing service.",
    addPlaceholder: "Label, e.g. Fragile items only",
  },
  {
    group: "bedrooms",
    label: "Bedroom counts",
    hint: "The bedroom-count choices offered for houses and flats.",
    addPlaceholder: "Label, e.g. 6+ bedrooms",
  },
];

export function QuoteOptionsTabs({
  initialOptionsByGroup,
}: {
  /** Only the 5 groups this page's tabs actually cover — see STANDARD_OPTION_GROUPS. */
  initialOptionsByGroup: Record<StandardGroup, QuoteOptionRecord[]>;
}) {
  const [activeGroup, setActiveGroup] = useState<StandardGroup>("crew-size");
  const activeTab = TABS.find((t) => t.group === activeGroup)!;

  return (
    <div className="flex flex-col gap-5">
      <TabList label="Quote form option groups">
        {TABS.map((tab) => (
          <TabButton key={tab.group} active={activeGroup === tab.group} onClick={() => setActiveGroup(tab.group)}>
            {tab.label}
          </TabButton>
        ))}
      </TabList>

      <p className="text-sm text-slate">{activeTab.hint}</p>

      <QuoteOptionsManager
        key={activeTab.group}
        group={activeTab.group}
        initialOptions={initialOptionsByGroup[activeTab.group]}
        locked={activeTab.locked}
        emptyHint={activeTab.emptyHint}
        addPlaceholder={activeTab.addPlaceholder}
      />
    </div>
  );
}
