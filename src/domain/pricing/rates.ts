import type { PropertySize } from "@/domain/entities/quote-request";

/**
 * All example UK removal rates, in pence. Recalibrate these to real cost data
 * before going live — they're deliberately centralised in one file so that's
 * a business decision, not a code change scattered through the engine.
 */

export const BASE_CALLOUT_FEE_PENCE: Record<PropertySize, number> = {
  STUDIO: 12900,
  ONE_BED: 17900,
  TWO_BED: 24900,
  THREE_BED: 32900,
  FOUR_PLUS_BED: 42900,
  OFFICE_SMALL: 24900,
  OFFICE_LARGE: 44900,
};

export const INCLUDED_BOXES: Record<PropertySize, number> = {
  STUDIO: 15,
  ONE_BED: 25,
  TWO_BED: 40,
  THREE_BED: 60,
  FOUR_PLUS_BED: 90,
  OFFICE_SMALL: 30,
  OFFICE_LARGE: 80,
};

export const BASE_CREW_SIZE: Record<PropertySize, number> = {
  STUDIO: 2,
  ONE_BED: 2,
  TWO_BED: 2,
  THREE_BED: 3,
  FOUR_PLUS_BED: 3,
  OFFICE_SMALL: 2,
  OFFICE_LARGE: 4,
};

// Rough relative volume units used only to pick a sensibly sized vehicle.
export const SIZE_VOLUME_UNITS: Record<PropertySize, number> = {
  STUDIO: 18,
  ONE_BED: 32,
  TWO_BED: 55,
  THREE_BED: 85,
  FOUR_PLUS_BED: 130,
  OFFICE_SMALL: 45,
  OFFICE_LARGE: 150,
};

export const FREE_MILES = 10;
export const PENCE_PER_EXTRA_MILE = 110;
export const LONG_HAUL_THRESHOLD_MILES = 150;
export const LONG_HAUL_SURCHARGE_PENCE = 15000;

export const PENCE_PER_EXTRA_BOX = 90;
export const PENCE_PER_FLOOR_NO_LIFT = 1500;
export const PENCE_PER_FLOOR_WITH_LIFT = 500;
export const MAX_CHARGED_FLOORS = 10;

export const NO_PARKING_SURCHARGE_PENCE = 4000;
export const FREE_PARKING_DISTANCE_METERS = 20;
export const PENCE_PER_EXTRA_PARKING_METER = 50;
export const MAX_PARKING_DISTANCE_SURCHARGE_PENCE = 12000;

export const DISASSEMBLY_FEE_PENCE = 4500;
export const PENCE_PER_BOX_PACKED = 600;
export const MATERIALS_ONLY_FEE_PENCE = 2500;
export const PENCE_PER_STORAGE_WEEK = 2200;
export const INSURANCE_UPGRADE_FEE_PENCE = 3500;
export const CLEANING_ADDON_FEE_PENCE = 12000;
export const RUBBISH_REMOVAL_FEE_PENCE = 6500;
export const NARROW_ACCESS_SURCHARGE_PENCE = 3500;
export const WEEKEND_MOVE_SURCHARGE_RATE = 0.08; // applied to subtotal when moveDate falls on Sat/Sun

export const FLEXIBLE_DATE_DISCOUNT_RATE = 0.05;

export const LOW_ESTIMATE_MULTIPLIER = 0.92;
export const HIGH_ESTIMATE_MULTIPLIER = 1.15;
export const ROUND_TO_NEAREST_PENCE = 500; // round the final range to the nearest £5
