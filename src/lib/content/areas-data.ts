export interface AreaRegion {
  region: string;
  tier: "core" | "extended" | "nationwide";
  towns: string[];
}

// "core" = next-day availability and the tightest pricing
// "extended" = regular routes, usually booked a few days out
// "nationwide" = covered UK-wide by arrangement, typically long-distance moves
export const areaRegions: AreaRegion[] = [
  {
    region: "West Midlands",
    tier: "core",
    towns: ["Birmingham", "Coventry", "Wolverhampton", "Solihull", "Dudley", "Walsall"],
  },
  {
    region: "East & South Midlands",
    tier: "extended",
    towns: ["Leicester", "Nottingham", "Derby", "Northampton", "Milton Keynes"],
  },
  {
    region: "Greater London",
    tier: "extended",
    towns: ["Central London", "Croydon", "Ealing", "Romford", "Kingston upon Thames"],
  },
  {
    region: "South West",
    tier: "extended",
    towns: ["Bristol", "Bath", "Gloucester", "Exeter", "Swindon"],
  },
  {
    region: "South East",
    tier: "extended",
    towns: ["Oxford", "Reading", "Brighton", "Southampton", "Portsmouth"],
  },
  {
    region: "North West",
    tier: "nationwide",
    towns: ["Manchester", "Liverpool", "Preston", "Chester"],
  },
  {
    region: "Yorkshire",
    tier: "nationwide",
    towns: ["Leeds", "Sheffield", "York", "Hull"],
  },
  {
    region: "Wales",
    tier: "nationwide",
    towns: ["Cardiff", "Swansea", "Newport"],
  },
  {
    region: "Scotland",
    tier: "nationwide",
    towns: ["Glasgow", "Edinburgh"],
  },
];

export const tierLabels: Record<AreaRegion["tier"], string> = {
  core: "Core coverage — next-day availability",
  extended: "Extended coverage — regular routes",
  nationwide: "Nationwide — by arrangement",
};
