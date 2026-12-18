import type { rooms } from "@/content/rooms";

export type RoomCategoryId = (typeof rooms)[number]["id"];
export type MealCode = "EP" | "CP" | "MAP" | "AP";
export type Season = "on" | "off";

// All amounts in ₹, per room per night. INR is what guests pay; USD is shown only
// as a guide, converted at `usdRate`. Source: "Booking at a glance" sheet,
// rates valid 1 Oct 2026 to 31 Jul 2027.
export const tariff = {
  usdRate: 93,
  validity: "1 Oct 2026 – 31 Jul 2027",
  seasons: {
    on: { label: "On-season", dates: "1 Oct – 31 Mar" },
    off: { label: "Off-season", dates: "1 Apr – 31 Jul" },
  },
  onRequest: { dates: "1 Aug – 30 Sep", note: "Rates on request — write to us with your dates." },
  // Room rent with tea twice daily (EP), per room: the same for one or two guests.
  rooms: {
    "super-deluxe": { on: 7000, off: 4000 },
    deluxe: { on: 6000, off: 3000 },
  } satisfies Record<RoomCategoryId, Record<Season, number>>,
  // Food, per person per night, for every guest aged 5 and over, in any room and season.
  meals: { EP: 0, CP: 500, MAP: 700, AP: 1000 } satisfies Record<MealCode, number>,
  // Extra occupancy beyond two per room, per night, before food.
  extraAdult: { on: 1000, off: 1000 },
  child: { on: 700, off: 700 },
  notIncluded: [
    "Transportation",
    "Snacks and personal expenses",
    "Activities and permits, where applicable",
    "Extra pillow and blanket",
    "Basic laundry",
  ],
} as const;

// On-season Oct–Mar, off-season Apr–Jul; Aug–Sep is quoted on request (null).
export function seasonOf(iso: string): Season | null {
  const month = Number(iso.slice(5, 7));
  if (month >= 10 || month <= 3) return "on";
  if (month <= 7) return "off";
  return null;
}
