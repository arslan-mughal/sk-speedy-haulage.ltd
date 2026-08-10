import type { Metadata } from "next";
import { quoteOptionRepository } from "@/infrastructure/repositories/quote-option-repository";
import { STANDARD_OPTION_GROUPS } from "@/domain/entities/quote-option";
import { QuoteOptionsTabs } from "@/presentation/components/admin/quote-options-tabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quote Form Options",
  robots: { index: false, follow: false },
};

export default async function AdminQuoteOptionsPage() {
  const entries = await Promise.all(
    STANDARD_OPTION_GROUPS.map(async (group) => [group, await quoteOptionRepository.listAll(group)] as const)
  );
  const initialOptionsByGroup = Object.fromEntries(entries) as Record<
    (typeof STANDARD_OPTION_GROUPS)[number],
    Awaited<ReturnType<typeof quoteOptionRepository.listAll>>
  >;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Quote form options</h1>
        <p className="mt-1 text-sm text-slate">
          Manage every dropdown and choice list on the public quote form from here — add, rename,
          hide, or reorder options with drag-and-drop. Changes apply to the quote form
          immediately.
        </p>
      </div>

      <QuoteOptionsTabs initialOptionsByGroup={initialOptionsByGroup} />
    </div>
  );
}
