-- Generalize crew_options into a single, group-keyed quote_options table so
-- office size, packing type, bedroom counts, and property type labels can
-- all be managed from the same admin UI as crew size.

-- 1. Add the group column, backfilling existing rows as "crew-size" (the
--    only group that existed before this migration). The default is only
--    needed to satisfy existing rows during this backfill — schema.prisma
--    doesn't declare one (every write sets `group` explicitly), so it's
--    dropped immediately after to keep the column in sync with the schema.
ALTER TABLE "crew_options" ADD COLUMN "group" TEXT NOT NULL DEFAULT 'crew-size';
ALTER TABLE "crew_options" ALTER COLUMN "group" DROP DEFAULT;

-- 2. Replace the old single-column uniqueness/index set with group-scoped
--    equivalents.
DROP INDEX "crew_options_value_key";
DROP INDEX "crew_options_enabled_idx";
DROP INDEX "crew_options_sortOrder_idx";

CREATE UNIQUE INDEX "quote_options_group_value_key" ON "crew_options"("group", "value");
CREATE INDEX "quote_options_group_enabled_idx" ON "crew_options"("group", "enabled");
CREATE INDEX "quote_options_group_sortOrder_idx" ON "crew_options"("group", "sortOrder");

-- 3. Rename the table itself now that it holds more than crew options.
ALTER TABLE "crew_options" RENAME TO "quote_options";

-- 4. Office size / packing type move from fixed Postgres enums to
--    admin-managed free text, same pattern as crewSize/crewSizeLabel —
--    existing values are preserved as-is (e.g. "SMALL", "FULL") so they
--    line up with the QuoteOption rows seeded for these groups.
ALTER TABLE "quote_requests" ALTER COLUMN "officeSize" TYPE TEXT USING "officeSize"::TEXT;
ALTER TABLE "quote_requests" ADD COLUMN "officeSizeLabel" TEXT;
UPDATE "quote_requests" SET "officeSizeLabel" = CASE "officeSize"
  WHEN 'SMALL' THEN 'Small'
  WHEN 'MEDIUM' THEN 'Medium'
  WHEN 'LARGE' THEN 'Large'
  ELSE "officeSize"
END
WHERE "officeSize" IS NOT NULL;

ALTER TABLE "quote_requests" ALTER COLUMN "packingType" TYPE TEXT USING "packingType"::TEXT;
ALTER TABLE "quote_requests" ADD COLUMN "packingTypeLabel" TEXT;
UPDATE "quote_requests" SET "packingTypeLabel" = CASE "packingType"
  WHEN 'FULL' THEN 'Full packing service'
  WHEN 'PARTIAL' THEN 'Partial packing service'
  WHEN 'MATERIALS_ONLY' THEN 'Packing materials only'
  ELSE "packingType"
END
WHERE "packingType" IS NOT NULL;

DROP TYPE "office_size";
DROP TYPE "packing_type";
