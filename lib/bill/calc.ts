import { rooms } from "@/content/rooms";
import { seasonOf, tariff, type MealCode, type RoomCategoryId, type Season } from "@/content/tariff";

export type TariffLine = { description: string; qty: number; rate: number };

export type StayInput = {
  checkIn: string;
  checkOut: string;
  roomCounts: Record<RoomCategoryId, number>;
  meal: MealCode;
  adults: number;
  children: number;
};

const dayMs = 86_400_000;
const addDays = (iso: string, days: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * dayMs).toISOString().slice(0, 10);
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const short = (iso: string) => shortDate.format(new Date(`${iso}T00:00:00Z`));
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function nightsBetween(checkIn: string, checkOut: string) {
  const nights = Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / dayMs);
  return Number.isFinite(nights) ? nights : 0;
}

// Consecutive nights at the same rate. A null season (Aug–Sep) has no published tariff.
function segments(checkIn: string, nights: number) {
  const result: { season: Season | null; start: string; nights: number }[] = [];
  for (let i = 0; i < nights; i++) {
    const date = addDays(checkIn, i);
    const season = seasonOf(date);
    const last = result.at(-1);
    if (last && last.season === season) last.nights++;
    else result.push({ season, start: date, nights: 1 });
  }
  return result;
}

// Bill lines from the website tariff (content/tariff.ts). Room rent is per room,
// the same for one or two guests; adults beyond two per room pay the extra-adult
// rate and children 5–11 the child rate. Food is per person per night for every
// adult and child 5–11. Nights without a tariff get a 0 rate to fill in.
export function tariffLines(stay: StayInput): TariffLine[] {
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const totalRooms = rooms.reduce((sum, room) => sum + (stay.roomCounts[room.id] || 0), 0);
  if (nights <= 0 || totalRooms <= 0) return [];

  const parts = segments(stay.checkIn, nights);
  const extraAdults = Math.max(0, stay.adults - totalRooms * 2);
  const guests = stay.adults + stay.children;
  const lines: TariffLine[] = [];

  for (const part of parts) {
    const range = parts.length > 1 ? ` (${short(part.start)} – ${short(addDays(part.start, part.nights))})` : "";
    const season = part.season ? tariff.seasons[part.season].label.toLowerCase() : "rate on request";
    const times = (count: number, one: string, many?: string) =>
      `${plural(count, one, many)} × ${plural(part.nights, "night")}`;

    for (const room of rooms) {
      const count = stay.roomCounts[room.id] || 0;
      if (!count) continue;
      lines.push({
        description: `${room.name} room, ${season}${range} — ${times(count, "room")}`,
        qty: count * part.nights,
        rate: part.season ? tariff.rooms[room.id][part.season] : 0,
      });
    }
    if (extraAdults > 0) {
      lines.push({
        description: `Extra adult, ${season}${range} — ${times(extraAdults, "adult")}`,
        qty: extraAdults * part.nights,
        rate: part.season ? tariff.extraAdult[part.season] : 0,
      });
    }
    if (stay.children > 0) {
      lines.push({
        description: `Child (5–11 yrs), ${season}${range} — ${times(stay.children, "child", "children")}`,
        qty: stay.children * part.nights,
        rate: part.season ? tariff.child[part.season] : 0,
      });
    }
    if (tariff.meals[stay.meal] > 0 && guests > 0) {
      lines.push({
        description: `Food, meal plan ${stay.meal}${range} — ${times(guests, "person", "people")}`,
        qty: guests * part.nights,
        rate: tariff.meals[stay.meal],
      });
    }
  }
  return lines;
}

const ones = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven",
  "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

const twoDigits = (n: number) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""}`);
const threeDigits = (n: number) =>
  [n >= 100 ? `${ones[Math.floor(n / 100)]} Hundred` : "", twoDigits(n % 100)].filter(Boolean).join(" ");

// Indian numbering: crore, lakh, thousand.
function integerInWords(n: number): string {
  if (n === 0) return "Zero";
  const crore = Math.floor(n / 10_000_000);
  const lakh = Math.floor(n / 100_000) % 100;
  const thousand = Math.floor(n / 1000) % 100;
  return [
    crore ? `${integerInWords(crore)} Crore` : "",
    lakh ? `${twoDigits(lakh)} Lakh` : "",
    thousand ? `${twoDigits(thousand)} Thousand` : "",
    threeDigits(n % 1000),
  ].filter(Boolean).join(" ");
}

export function rupeesInWords(amount: number) {
  const value = Math.max(0, Math.round(amount * 100));
  const rupees = Math.floor(value / 100);
  const paise = value % 100;
  return `Rupees ${integerInWords(rupees)}${paise ? ` and ${twoDigits(paise)} Paise` : ""} Only`;
}
