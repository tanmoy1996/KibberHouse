// Client for the visitor-log Apps Script (google-apps-script/visitor-log/Code.gs).
// Separate from the booking-sheet bridge: its own deployment URL and secret.

export type VisitorDocument = { name: string; mimeType: string; data: string };

export class VisitorSheetError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

// Uploads go to Drive through Apps Script, which can take several seconds per file.
const timeoutMs = 55_000;

export async function registerVisitor(fields: Record<string, string>, files: VisitorDocument[]) {
  const endpoint = process.env.VISITOR_SHEET_WEB_APP_URL;
  const secret = process.env.VISITOR_SHEET_SECRET;
  if (!endpoint || !secret) {
    throw new VisitorSheetError("Visitor log integration is not configured.", 503);
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...fields, files, action: "registerVisitor", secret }),
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new VisitorSheetError(
      `The visitor log could not be reached (Apps Script returned HTTP ${response.status}; ` +
        "401/403 usually means the web app's access is not set to Anyone).",
      502,
    );
  }
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new VisitorSheetError("The visitor log returned a web page instead of JSON; check the deployment URL and access.", 502);
  }

  const result = (await response.json()) as { ok: boolean; visitorId?: string; message?: string };
  if (!result.ok || !result.visitorId) {
    throw new VisitorSheetError(result.message || "The visitor could not be saved.", 502);
  }
  return { ok: true as const, visitorId: result.visitorId };
}
