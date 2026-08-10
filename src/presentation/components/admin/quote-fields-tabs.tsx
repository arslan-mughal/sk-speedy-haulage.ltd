"use client";

import { useState } from "react";
import type { FieldConfigRecord, QuoteStep, FieldCatalogEntry } from "@/domain/entities/field-config";
import { QUOTE_STEPS } from "@/domain/entities/field-config";
import type { CustomFieldRecord } from "@/domain/entities/custom-field";
import { FieldConfigManager } from "@/presentation/components/admin/field-config-manager";
import { CustomFieldsManager } from "@/presentation/components/admin/custom-fields-manager";
import { TabList, TabButton } from "@/presentation/components/ui/tabs";

const STEP_LABELS: Record<QuoteStep, string> = {
  personal: "Personal information",
  "move-details": "Move details",
  collection: "Collection address",
  delivery: "Delivery address",
  inventory: "Inventory & extras",
};

export function QuoteFieldsTabs({
  fieldsByStep,
  catalogByKey,
  customFieldsByStep,
}: {
  fieldsByStep: Record<QuoteStep, FieldConfigRecord[]>;
  catalogByKey: Record<string, FieldCatalogEntry>;
  customFieldsByStep: Record<QuoteStep, CustomFieldRecord[]>;
}) {
  const [activeStep, setActiveStep] = useState<QuoteStep>("personal");

  return (
    <div className="flex flex-col gap-5">
      <TabList label="Quote form steps">
        {QUOTE_STEPS.map((step) => (
          <TabButton key={step} active={activeStep === step} onClick={() => setActiveStep(step)}>
            {STEP_LABELS[step]}
          </TabButton>
        ))}
      </TabList>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-ink">Standard fields</h2>
        <FieldConfigManager
          key={activeStep}
          step={activeStep}
          initialFields={fieldsByStep[activeStep]}
          catalogByKey={catalogByKey}
        />
      </div>

      <div className="flex flex-col gap-2 border-t border-ink/10 pt-5">
        <h2 className="text-sm font-semibold text-ink">Custom fields</h2>
        <CustomFieldsManager key={`custom-${activeStep}`} step={activeStep} initialFields={customFieldsByStep[activeStep]} />
      </div>
    </div>
  );
}
