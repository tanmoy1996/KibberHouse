"use client";

import { useEffect, useState } from "react";
import { contact, contactPeople } from "@/content/contact";
import { house } from "@/content/house";
import { rooms } from "@/content/rooms";
import type { MealCode, RoomCategoryId } from "@/content/tariff";
import { formatInr } from "@/lib/booking/estimate";
import { nightsBetween, rupeesInWords, tariffLines } from "@/lib/bill/calc";

type Line = { id: string; description: string; qty: string; rate: string; auto: boolean };

const paymentModes = ["Cash", "UPI", "Card", "Bank transfer"] as const;
const extras = ["Laundry", "Transport", "Snacks", "Extra pillow and blanket", "Activity / permit", "Other"];

const num = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const formatDate = (iso: string) => (iso ? longDate.format(new Date(`${iso}T00:00:00Z`)) : "—");
const newId = () => crypto.randomUUID();

export function BillGenerator() {
  const [billNo, setBillNo] = useState("");
  const [billDate, setBillDate] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestAddress, setGuestAddress] = useState("");
  const [bookingRef, setBookingRef] = useState("");

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomCounts, setRoomCounts] = useState<Record<RoomCategoryId, number>>({ deluxe: 1, "super-deluxe": 0 });
  const [meal, setMeal] = useState<MealCode>("CP");

  const [lines, setLines] = useState<Line[]>([]);
  const [discount, setDiscount] = useState("");
  const [paid, setPaid] = useState("");
  const [paymentMode, setPaymentMode] = useState<string>("UPI");
  const [notes, setNotes] = useState("");
  const [calcMessage, setCalcMessage] = useState<string | null>(null);

  // Dates depend on the device's clock, so set them after mount.
  useEffect(() => {
    const today = localToday();
    /* eslint-disable react-hooks/set-state-in-effect -- one-time defaults from the browser clock */
    setBillDate(today);
    setCheckOut(today);
    setBillNo(`KH-${today.replaceAll("-", "")}-01`);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const totalRooms = rooms.reduce((sum, room) => sum + (roomCounts[room.id] || 0), 0);
  const subtotal = lines.reduce((sum, line) => sum + num(line.qty) * num(line.rate), 0);
  const discountAmount = Math.min(num(discount), subtotal);
  const total = subtotal - discountAmount;
  const paidAmount = num(paid);
  const balance = total - paidAmount;

  function calculate() {
    if (nights <= 0) {
      setCalcMessage("Choose a check-out date after check-in.");
      return;
    }
    if (totalRooms <= 0) {
      setCalcMessage("Choose at least one room.");
      return;
    }
    const fresh = tariffLines({ checkIn, checkOut, roomCounts, meal, adults, children }).map((line) => ({
      id: newId(),
      description: line.description,
      qty: String(line.qty),
      rate: String(line.rate),
      auto: true,
    }));
    // Replace the previous tariff lines; keep extras added by hand.
    setLines((current) => [...fresh, ...current.filter((line) => !line.auto)]);
    setCalcMessage(
      fresh.some((line) => line.rate === "0")
        ? "Some nights fall in Aug–Sep, which has no published rate: enter those rates by hand."
        : null,
    );
  }

  const updateLine = (id: string, patch: Partial<Line>) =>
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  const addLine = (description = "") =>
    setLines((current) => [...current, { id: newId(), description, qty: "1", rate: "", auto: false }]);

  function print() {
    const previous = document.title;
    // Browsers use the page title as the suggested PDF file name.
    document.title = ["Kibber House bill", billNo, guestName].filter(Boolean).join(" - ");
    window.print();
    document.title = previous;
  }

  const guests = [`${adults} ${adults === 1 ? "adult" : "adults"}`, children ? `${children} ${children === 1 ? "child" : "children"}` : ""]
    .filter(Boolean)
    .join(", ");
  const roomSummary = rooms
    .filter((room) => roomCounts[room.id])
    .map((room) => `${roomCounts[room.id]} × ${room.name}`)
    .join(", ");
  const printableLines = lines.filter((line) => line.description.trim() || num(line.qty) * num(line.rate));

  return (
    <div className="bill-layout">
      <div className="bill-editor">
        <fieldset className="book-step">
          <legend>
            <span className="home-kicker">01 · Bill</span>
            <span className="book-step__title">Who is it for?</span>
          </legend>
          <div className="book-grid">
            <label className="book-field">
              <span className="book-field__label">Bill number</span>
              <input value={billNo} onChange={(e) => setBillNo(e.currentTarget.value)} maxLength={40} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Bill date</span>
              <input type="date" value={billDate} onChange={(e) => setBillDate(e.currentTarget.value)} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Guest name</span>
              <input value={guestName} onChange={(e) => setGuestName(e.currentTarget.value)} maxLength={100} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Phone (optional)</span>
              <input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.currentTarget.value)} maxLength={30} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Address (optional)</span>
              <input value={guestAddress} onChange={(e) => setGuestAddress(e.currentTarget.value)} maxLength={200} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Booking reference (optional)</span>
              <input value={bookingRef} onChange={(e) => setBookingRef(e.currentTarget.value)} maxLength={40} />
            </label>
          </div>
        </fieldset>

        <fieldset className="book-step">
          <legend>
            <span className="home-kicker">02 · Stay</span>
            <span className="book-step__title">What did they stay for?</span>
          </legend>
          <div className="book-grid">
            <label className="book-field">
              <span className="book-field__label">Check-in</span>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.currentTarget.value)} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Check-out</span>
              <input type="date" value={checkOut} min={checkIn || undefined} onChange={(e) => setCheckOut(e.currentTarget.value)} />
            </label>
            {rooms.map((room) => (
              <label key={room.id} className="book-field">
                <span className="book-field__label">{room.name} rooms</span>
                <input
                  type="number"
                  min={0}
                  max={room.count}
                  value={roomCounts[room.id]}
                  onChange={(e) =>
                    setRoomCounts((current) => ({
                      ...current,
                      [room.id]: Math.min(room.count, Math.max(0, Math.floor(Number(e.currentTarget.value) || 0))),
                    }))
                  }
                />
              </label>
            ))}
            <label className="book-field">
              <span className="book-field__label">Adults</span>
              <input type="number" min={1} max={30} value={adults} onChange={(e) => setAdults(Math.max(1, Math.floor(Number(e.currentTarget.value) || 1)))} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Children 5–11 (under 5 free)</span>
              <input type="number" min={0} max={20} value={children} onChange={(e) => setChildren(Math.max(0, Math.floor(Number(e.currentTarget.value) || 0)))} />
            </label>
            <label className="book-field book-field--wide">
              <span className="book-field__label">Meal plan</span>
              <select value={meal} onChange={(e) => setMeal(e.currentTarget.value as MealCode)}>
                {house.mealPlans.map((plan) => (
                  <option key={plan.code} value={plan.code}>
                    {plan.code} — {plan.description}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="bill-actions">
            <button type="button" className="bill-button" onClick={calculate}>
              {lines.some((line) => line.auto) ? "Recalculate from tariff" : "Calculate from tariff"}
            </button>
            {nights > 0 && <span className="book-field__hint">{nights} {nights === 1 ? "night" : "nights"}</span>}
          </div>
          {calcMessage && <p className="bill-message" role="status">{calcMessage}</p>}
        </fieldset>

        <fieldset className="book-step">
          <legend>
            <span className="home-kicker">03 · Charges</span>
            <span className="book-step__title">Line items</span>
          </legend>
          {lines.length === 0 ? (
            <p className="book-field__hint">Calculate from the tariff above, or add lines by hand.</p>
          ) : (
            <div className="bill-lines">
              <div className="bill-lines__head" aria-hidden="true">
                <span>Description</span>
                <span>Qty</span>
                <span>Rate ₹</span>
                <span>Amount</span>
                <span />
              </div>
              {lines.map((line, index) => (
                <div key={line.id} className="bill-lines__row">
                  <input
                    aria-label={`Line ${index + 1} description`}
                    value={line.description}
                    onChange={(e) => updateLine(line.id, { description: e.currentTarget.value })}
                    placeholder="Description"
                  />
                  <input
                    aria-label={`Line ${index + 1} quantity`}
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={line.qty}
                    onChange={(e) => updateLine(line.id, { qty: e.currentTarget.value })}
                  />
                  <input
                    aria-label={`Line ${index + 1} rate`}
                    type="number"
                    min={0}
                    step="any"
                    inputMode="decimal"
                    value={line.rate}
                    data-missing={line.rate === "0" || line.rate === "" ? "" : undefined}
                    onChange={(e) => updateLine(line.id, { rate: e.currentTarget.value })}
                  />
                  <output>{formatInr(num(line.qty) * num(line.rate))}</output>
                  <button
                    type="button"
                    className="bill-lines__remove"
                    aria-label={`Remove line ${index + 1}`}
                    onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="bill-actions">
            <button type="button" className="bill-button" onClick={() => addLine()}>
              Add line
            </button>
            {extras.map((extra) => (
              <button key={extra} type="button" className="bill-chip" onClick={() => addLine(extra === "Other" ? "" : extra)}>
                + {extra}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="book-step">
          <legend>
            <span className="home-kicker">04 · Payment</span>
            <span className="book-step__title">Discount and payment</span>
          </legend>
          <div className="book-grid">
            <label className="book-field">
              <span className="book-field__label">Discount ₹</span>
              <input type="number" min={0} step="any" inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.currentTarget.value)} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Amount paid ₹</span>
              <input type="number" min={0} step="any" inputMode="decimal" value={paid} onChange={(e) => setPaid(e.currentTarget.value)} />
            </label>
            <label className="book-field">
              <span className="book-field__label">Payment mode</span>
              <select value={paymentMode} onChange={(e) => setPaymentMode(e.currentTarget.value)}>
                {paymentModes.map((mode) => <option key={mode}>{mode}</option>)}
              </select>
            </label>
            <label className="book-field book-field--wide">
              <span className="book-field__label">Note on bill (optional)</span>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.currentTarget.value)} maxLength={500} />
            </label>
          </div>
        </fieldset>

        <div className="bill-actions bill-actions--final">
          <button type="button" className="book-summary__submit" onClick={print} disabled={!printableLines.length}>
            Print / Save as PDF
          </button>
          <p className="book-field__hint">
            In the print dialog, choose “Save as PDF” to share the bill on WhatsApp or email. Nothing is stored.
          </p>
        </div>
      </div>

      <article className="bill-sheet" aria-label="Bill preview">
        <header className="bill-sheet__header">
          <div>
            <p className="bill-sheet__brand">Kibber House</p>
            <p>Family homestay · Kibber Village, Spiti Valley</p>
            <p>Himachal Pradesh, India</p>
          </div>
          <div className="bill-sheet__contact">
            <p>{contactPeople[0].phone}</p>
            {contact.email && <p>{contact.email}</p>}
            <p>{contact.website.replace(/^https?:\/\//, "")}</p>
          </div>
        </header>

        <div className="bill-sheet__title">
          <h2>Bill</h2>
          <dl>
            <div><dt>Bill no.</dt><dd>{billNo || "—"}</dd></div>
            <div><dt>Date</dt><dd>{formatDate(billDate)}</dd></div>
          </dl>
        </div>

        <div className="bill-sheet__parties">
          <div>
            <p className="bill-sheet__label">Billed to</p>
            <p className="bill-sheet__strong">{guestName || "—"}</p>
            {guestPhone && <p>{guestPhone}</p>}
            {guestAddress && <p>{guestAddress}</p>}
            {bookingRef && <p>Booking ref: {bookingRef}</p>}
          </div>
          <dl className="bill-sheet__stay">
            <div><dt>Check-in</dt><dd>{formatDate(checkIn)}</dd></div>
            <div><dt>Check-out</dt><dd>{formatDate(checkOut)}</dd></div>
            <div><dt>Nights</dt><dd>{nights > 0 ? nights : "—"}</dd></div>
            <div><dt>Guests</dt><dd>{guests}</dd></div>
            <div><dt>Rooms</dt><dd>{roomSummary || "—"}</dd></div>
            <div><dt>Meal plan</dt><dd>{meal}</dd></div>
          </dl>
        </div>

        <table className="bill-sheet__table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Description</th>
              <th scope="col">Qty</th>
              <th scope="col">Rate</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {printableLines.length === 0 ? (
              <tr>
                <td colSpan={5} className="bill-sheet__empty">No charges yet</td>
              </tr>
            ) : (
              printableLines.map((line, index) => (
                <tr key={line.id}>
                  <td>{index + 1}</td>
                  <td>{line.description}</td>
                  <td>{num(line.qty)}</td>
                  <td>{formatInr(num(line.rate))}</td>
                  <td>{formatInr(num(line.qty) * num(line.rate))}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <dl className="bill-sheet__totals">
          <div><dt>Subtotal</dt><dd>{formatInr(subtotal)}</dd></div>
          {discountAmount > 0 && <div><dt>Discount</dt><dd>− {formatInr(discountAmount)}</dd></div>}
          <div className="bill-sheet__grand"><dt>Total</dt><dd>{formatInr(total)}</dd></div>
          {paidAmount > 0 && <div><dt>Paid ({paymentMode})</dt><dd>{formatInr(paidAmount)}</dd></div>}
          {paidAmount > 0 && (
            <div className="bill-sheet__balance">
              <dt>{balance < 0 ? "To refund" : "Balance due"}</dt>
              <dd>{formatInr(Math.abs(balance))}</dd>
            </div>
          )}
        </dl>
        <p className="bill-sheet__words">{rupeesInWords(total)}</p>

        {notes && <p className="bill-sheet__note">{notes}</p>}

        <footer className="bill-sheet__footer">
          <p>Thank you for staying with us. Julley!</p>
          <p className="bill-sheet__sign">For Kibber House</p>
        </footer>
      </article>
    </div>
  );
}
