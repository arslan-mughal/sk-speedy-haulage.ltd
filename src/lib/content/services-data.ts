export interface ServiceItem {
  slug: string;
  icon:
    | "home"
    | "building2"
    | "truck"
    | "package"
    | "warehouse"
    | "wrench"
    | "piano"
    | "globe";
  title: string;
  summary: string;
  details: string[];
}

export const services: ServiceItem[] = [
  {
    slug: "home-removals",
    icon: "home",
    title: "Home Removals",
    summary:
      "Full-service house moves, local or the length of the country, with a dedicated crew from first box to last.",
    details: [
      "Studio flats through to five-bedroom houses",
      "Protective blankets, floor and doorway guards as standard",
      "Fixed crew size confirmed before moving day, not on it",
    ],
  },
  {
    slug: "office-relocation",
    icon: "building2",
    title: "Office & Commercial Relocation",
    summary:
      "Out-of-hours and weekend office moves planned around your business, not the other way round.",
    details: [
      "IT equipment, server racks and desks handled and labelled by floor plan",
      "Confidential waste and archive box moves",
      "Phased moves for teams that can't all go dark at once",
    ],
  },
  {
    slug: "man-and-van",
    icon: "truck",
    title: "Man & Van",
    summary:
      "A driver and a van for single items, small flat moves, or the odd sofa that won't fit in your car.",
    details: [
      "Priced by the hour with a clear minimum call-out",
      "Ideal for single-room moves, eBay collections and student moves",
      "Same-week availability in most areas",
    ],
  },
  {
    slug: "packing-materials",
    icon: "package",
    title: "Packing & Materials",
    summary:
      "Full or part packing service, or just drop off the boxes and let you get on with it.",
    details: [
      "Double-walled boxes, tape, bubble wrap and wardrobe boxes",
      "Room-by-room labelling so unpacking makes sense",
      "Fragile and high-value items packed and listed separately",
    ],
  },
  {
    slug: "storage",
    icon: "warehouse",
    title: "Storage Solutions",
    summary:
      "Clean, dry, monitored storage by the week or month — on its own or bolted onto a move.",
    details: [
      "Container and pallet storage options",
      "Inventoried in and out, so nothing goes missing in between",
      "Flexible notice, no long lock-in contracts",
    ],
  },
  {
    slug: "disassembly",
    icon: "wrench",
    title: "Furniture Disassembly & Reassembly",
    summary:
      "Beds, wardrobes and flat-pack furniture taken apart, moved, and rebuilt where it needs to go.",
    details: [
      "Fixings bagged and taped to the matching piece",
      "Wardrobes, beds, cots, desks and modular furniture",
      "Rebuilt on arrival as part of the same visit",
    ],
  },
  {
    slug: "specialist-items",
    icon: "piano",
    title: "Piano & Specialist Items",
    summary:
      "Pianos, safes, pool tables and other awkward, heavy, or high-value items moved with the right gear.",
    details: [
      "Purpose-built piano boards, skates and ramps",
      "Two-plus crew as standard for specialist lifts",
      "Available as an add-on to a full house move or on its own",
    ],
  },
  {
    slug: "haulage",
    icon: "globe",
    title: "Haulage & Pallet Delivery",
    summary:
      "Van and driver hire for business deliveries, pallet runs and one-off haulage jobs across the UK.",
    details: [
      "3.5T to 7.5T vehicles depending on the load",
      "Scheduled or same-day availability",
      "Proof of delivery on every drop",
    ],
  },
];
