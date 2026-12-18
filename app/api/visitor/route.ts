import { registerVisitor, VisitorSheetError, type VisitorDocument } from "@/lib/visitor/sheet";
import { isIsoDate, phoneError } from "@/lib/booking/validation";
import { genders, idTypes, maxDocuments, maxTotalBytes, visitorFields, type VisitorField } from "@/lib/visitor/fields";

// Drive uploads through Apps Script can take several seconds per file.
export const maxDuration = 60;

const json = (message: string, status: number) => Response.json({ message }, { status });

// Trust the file's bytes, not the browser-supplied type.
function sniffMimeType(bytes: Buffer): string | null {
  const ascii = (start: number, end: number) => bytes.subarray(start, end).toString("latin1");
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(0, 5) === "%PDF-") return "application/pdf";
  if (ascii(4, 8) === "ftyp" && /^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(ascii(8, 12))) return "image/heic";
  return null;
}

async function readBoundedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxTotalBytes + 256 * 1024) {
      await reader.cancel();
      return "too-large" as const;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return json("Forbidden.", 403);
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "multipart/form-data") {
    return json("Please send the form with its documents.", 415);
  }
  let form: FormData;
  try {
    const body = await readBoundedBody(request);
    if (body === "too-large") return json("The documents are too large. Keep the total under 4 MB.", 413);
    if (!body) throw new Error("Missing body");
    form = await new Response(body, { headers: { "content-type": request.headers.get("content-type")! } }).formData();
  } catch {
    return json("The form could not be read.", 400);
  }

  const fields = {} as Record<VisitorField, string>;
  for (const [key, rule] of Object.entries(visitorFields) as [VisitorField, { max: number; required: boolean }][]) {
    const raw = form.get(key);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (rule.required && !value) return json("Please complete every required field.", 400);
    if (value.length > rule.max) return json("One of the fields is too long.", 400);
    fields[key] = value;
  }
  const invalidPhone = phoneError(fields.phone);
  if (invalidPhone) return json(invalidPhone, 400);
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return json("Enter a valid email address.", 400);
  if (!(idTypes as readonly string[]).includes(fields.idType)) return json("Choose an ID type.", 400);
  if (fields.gender && !(genders as readonly string[]).includes(fields.gender)) return json("Choose a valid gender.", 400);
  if (!/^([1-9]|[1-3]\d)$/.test(fields.guests)) return json("Guests must be between 1 and 39.", 400);
  if (!isIsoDate(fields.checkIn)) return json("Choose a check-in date.", 400);
  if (fields.checkOut && (!isIsoDate(fields.checkOut) || fields.checkOut < fields.checkIn)) {
    return json("Check-out cannot be before check-in.", 400);
  }
  if (fields.dateOfBirth && (!isIsoDate(fields.dateOfBirth) || fields.dateOfBirth > fields.checkIn)) {
    return json("Enter a valid date of birth.", 400);
  }

  const uploads = form.getAll("documents").filter((value): value is File => value instanceof File && value.size > 0);
  if (uploads.length < 1) return json("Attach at least one ID document.", 400);
  if (uploads.length > maxDocuments) return json(`Attach at most ${maxDocuments} documents.`, 400);

  const files: VisitorDocument[] = [];
  for (const upload of uploads) {
    const bytes = Buffer.from(await upload.arrayBuffer());
    const mimeType = sniffMimeType(bytes);
    if (!mimeType) return json("Documents must be photos (JPEG, PNG, WebP, HEIC) or PDFs.", 400);
    files.push({ name: upload.name.slice(0, 100) || "document", mimeType, data: bytes.toString("base64") });
  }

  try {
    return Response.json(await registerVisitor(fields, files));
  } catch (error) {
    console.error("[visitor] save failed:", error instanceof Error ? error.message : error);
    return json(
      "The visitor could not be saved. Please try again.",
      error instanceof VisitorSheetError ? error.status : 502,
    );
  }
}
