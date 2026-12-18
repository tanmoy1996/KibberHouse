"use client";

import { Fragment, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { phoneError } from "@/lib/booking/validation";
import { documentAccept, genders, idTypes, maxDocuments, maxTotalBytes } from "@/lib/visitor/fields";

type Status = { kind: "idle" | "submitting" | "success" | "error"; message?: string };
type Doc = { id: string; file: File; preview: string | null };

const maxImageEdge = 2000;

const today = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};
const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Phone photos are often 3–8 MB; shrink them to a legible JPEG before upload.
// Formats the browser cannot decode (e.g. HEIC outside Safari) are sent unchanged.
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 400 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxImageEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function VisitorRegisterForm() {
  const statusRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState<string | null>(null);
  const [checkIn, setCheckIn] = useState("");
  // Bumped after a save to remount (and so clear) the visitor fields.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the local date is only known in the browser
    setCheckIn(today());
  }, []);

  useEffect(() => {
    if (status.kind !== "success" && status.kind !== "error") return;
    statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    statusRef.current?.focus({ preventScroll: true });
  }, [status]);

  // Release preview URLs when documents are removed or the page closes.
  const docsRef = useRef(docs);
  useEffect(() => {
    docsRef.current = docs;
  }, [docs]);
  useEffect(() => () => docsRef.current.forEach((doc) => doc.preview && URL.revokeObjectURL(doc.preview)), []);

  const totalBytes = docs.reduce((sum, doc) => sum + doc.file.size, 0);

  async function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const picked = Array.from(input.files ?? []);
    input.value = "";
    if (!picked.length) return;
    const room = maxDocuments - docs.length;
    if (room <= 0) {
      setStatus({ kind: "error", message: `You can attach up to ${maxDocuments} documents.` });
      return;
    }
    setPreparing(true);
    const prepared = await Promise.all(picked.slice(0, room).map(compressImage));
    setPreparing(false);
    setDocs((current) => [
      ...current,
      ...prepared.map((file) => ({
        id: crypto.randomUUID(),
        file,
        preview: /^image\/(jpeg|png|webp)$/.test(file.type) ? URL.createObjectURL(file) : null,
      })),
    ]);
    if (picked.length > room) {
      setStatus({ kind: "error", message: `Only the first ${room} file(s) were added; the limit is ${maxDocuments}.` });
    } else if (status.kind === "error") {
      setStatus({ kind: "idle" });
    }
  }

  function removeDoc(id: string) {
    setDocs((current) => {
      const doc = current.find((item) => item.id === id);
      if (doc?.preview) URL.revokeObjectURL(doc.preview);
      return current.filter((item) => item.id !== id);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting" || preparing) return;
    const form = event.currentTarget;
    const phone = form.elements.namedItem("phone") as HTMLInputElement;
    const invalidPhone = phoneError(phone.value);
    phone.setCustomValidity(invalidPhone ?? "");
    setPhoneMessage(invalidPhone);
    if (!form.reportValidity()) return;
    if (!docs.length) {
      setStatus({ kind: "error", message: "Add a photo or scan of the visitor's ID document." });
      return;
    }
    if (totalBytes > maxTotalBytes) {
      setStatus({ kind: "error", message: `The documents total ${formatBytes(totalBytes)}. Keep them under ${formatBytes(maxTotalBytes)}.` });
      return;
    }

    const data = new FormData(form);
    for (const doc of docs) data.append("documents", doc.file, doc.file.name);
    setStatus({ kind: "submitting" });
    try {
      const response = await fetch("/api/visitor", { method: "POST", body: data });
      const result = (await response.json().catch(() => ({}))) as { message?: string; visitorId?: string };
      if (!response.ok || !result.visitorId) throw new Error(result.message || "The visitor could not be saved.");
      // Clear the visitor, ready for the next guest.
      setFormKey((key) => key + 1);
      docs.forEach((doc) => doc.preview && URL.revokeObjectURL(doc.preview));
      setDocs([]);
      setCheckIn(today());
      setStatus({ kind: "success", message: `Saved as ${result.visitorId}. The form is ready for the next visitor.` });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "The visitor could not be saved." });
    }
  }

  const busy = status.kind === "submitting" || preparing;

  return (
    <form className="visitor-form" onSubmit={submit}>
      <Fragment key={formKey}>
      <fieldset className="book-step">
        <legend>
          <span className="home-kicker">01 · Visitor</span>
          <span className="book-step__title">Who is checking in?</span>
        </legend>
        <div className="book-grid">
          <label className="book-field book-field--wide">
            <span className="book-field__label">Full name (as on ID)</span>
            <input name="fullName" autoComplete="off" required maxLength={100} />
          </label>
          <label className="book-field" data-invalid={phoneMessage ? "" : undefined}>
            <span className="book-field__label">Phone</span>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              required
              maxLength={30}
              placeholder="+91 98765 43210"
              aria-describedby="visitor-phone-hint"
              onBlur={(event) => {
                const message = event.currentTarget.value.trim() ? phoneError(event.currentTarget.value) : null;
                event.currentTarget.setCustomValidity(message ?? "");
                setPhoneMessage(message);
              }}
              onChange={(event) => {
                if (phoneMessage && !phoneError(event.currentTarget.value)) {
                  event.currentTarget.setCustomValidity("");
                  setPhoneMessage(null);
                }
              }}
            />
            <span id="visitor-phone-hint" className="book-field__hint" aria-live="polite">
              {phoneMessage ?? "Country code if outside India."}
            </span>
          </label>
          <label className="book-field">
            <span className="book-field__label">Email (optional)</span>
            <input name="email" type="email" autoComplete="off" maxLength={200} />
          </label>
          <label className="book-field">
            <span className="book-field__label">Gender (optional)</span>
            <select name="gender" defaultValue="">
              <option value="">—</option>
              {genders.map((gender) => <option key={gender}>{gender}</option>)}
            </select>
          </label>
          <label className="book-field">
            <span className="book-field__label">Date of birth (optional)</span>
            <input name="dateOfBirth" type="date" max={checkIn || undefined} />
          </label>
          <label className="book-field">
            <span className="book-field__label">Nationality</span>
            <input name="nationality" required maxLength={60} defaultValue="Indian" />
          </label>
          <label className="book-field">
            <span className="book-field__label">Guests in party</span>
            <input name="guests" type="number" inputMode="numeric" required min={1} max={39} defaultValue={1} />
          </label>
          <label className="book-field book-field--wide">
            <span className="book-field__label">Home address</span>
            <textarea name="address" rows={2} required maxLength={500} />
          </label>
        </div>
      </fieldset>

      <fieldset className="book-step">
        <legend>
          <span className="home-kicker">02 · Stay</span>
          <span className="book-step__title">When are they staying?</span>
        </legend>
        <div className="book-grid">
          <label className="book-field">
            <span className="book-field__label">Check-in</span>
            <input name="checkIn" type="date" required value={checkIn} onChange={(event) => setCheckIn(event.currentTarget.value)} />
          </label>
          <label className="book-field">
            <span className="book-field__label">Check-out (optional)</span>
            <input name="checkOut" type="date" min={checkIn || undefined} />
          </label>
          <label className="book-field">
            <span className="book-field__label">Booking reference (optional)</span>
            <input name="bookingId" maxLength={40} placeholder="KH-…" autoComplete="off" />
          </label>
          <label className="book-field book-field--wide">
            <span className="book-field__label">Notes (optional)</span>
            <textarea name="notes" rows={2} maxLength={1000} placeholder="Vehicle number, onward destination, anything else" />
          </label>
        </div>
      </fieldset>

      <fieldset className="book-step">
        <legend>
          <span className="home-kicker">03 · Identity</span>
          <span className="book-step__title">ID document</span>
        </legend>
        <div className="book-grid">
          <label className="book-field">
            <span className="book-field__label">ID type</span>
            <select name="idType" required defaultValue="">
              <option value="" disabled>Choose…</option>
              {idTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        </div>

        <div className="visitor-docs">
          <p className="book-field__label">Photos or scans · up to {maxDocuments}, front and back</p>
          <div className="visitor-docs__actions">
            <button type="button" className="visitor-docs__button" disabled={busy || docs.length >= maxDocuments} onClick={() => cameraRef.current?.click()}>
              Take photo
            </button>
            <button type="button" className="visitor-docs__button" disabled={busy || docs.length >= maxDocuments} onClick={() => fileRef.current?.click()}>
              Upload file
            </button>
            {/* Unnamed, so not submitted: files are appended from state after compression. */}
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={addFiles} />
            <input ref={fileRef} type="file" accept={documentAccept} multiple hidden onChange={addFiles} />
          </div>
          {preparing && <p className="book-field__hint">Preparing photo…</p>}
          {docs.length > 0 && (
            <ul className="visitor-docs__list">
              {docs.map((doc, index) => (
                <li key={doc.id} className="visitor-docs__item">
                  <span className="visitor-docs__thumb">
                    {doc.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                      <img src={doc.preview} alt={`Document ${index + 1}`} />
                    ) : (
                      <span>{doc.file.type === "application/pdf" ? "PDF" : "IMG"}</span>
                    )}
                  </span>
                  <span className="visitor-docs__meta">
                    <span>{doc.file.name}</span>
                    <small>{formatBytes(doc.file.size)}</small>
                  </span>
                  <button type="button" className="visitor-docs__remove" disabled={busy} onClick={() => removeDoc(doc.id)} aria-label={`Remove ${doc.file.name}`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="book-field__hint" data-over={totalBytes > maxTotalBytes ? "" : undefined}>
            {docs.length ? `${formatBytes(totalBytes)} of ${formatBytes(maxTotalBytes)}` : "Images or PDF. Photos are resized automatically."}
          </p>
        </div>
      </fieldset>
      </Fragment>

      <div className="visitor-form__footer">
        <button type="submit" className="book-summary__submit" disabled={busy}>
          {status.kind === "submitting" ? "Uploading…" : "Save visitor"}
        </button>
        <p className="book-summary__note">
          Documents are stored in a private Google Drive folder and linked from the visitor log.
        </p>
        <div ref={statusRef} className="book-summary__status" role="status" aria-live="polite" tabIndex={-1} data-status={status.kind}>
          {(status.kind === "success" || status.kind === "error") && (
            <>
              <span className="book-summary__status-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  {status.kind === "success" ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 7v6M12 16.5v.5" />}
                </svg>
              </span>
              <strong>{status.kind === "success" ? "Visitor saved" : "Not saved"}</strong>
              <p>{status.message}</p>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
