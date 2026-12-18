/**
 * Kibber House physical visitor log.
 *
 * A standalone Apps Script project, separate from the booking-sheet bridge.
 * It stores visitor details in its own spreadsheet and their ID documents in a
 * Drive folder, with the documents' Drive links written into the sheet.
 *
 * Script properties (Project Settings → Script properties):
 *   VISITOR_API_SECRET       required; same value as VISITOR_SHEET_SECRET on the website
 *   VISITOR_SPREADSHEET_ID   optional; set automatically by setupVisitorLog()
 *   VISITOR_DOCS_FOLDER_ID   optional; overrides the default folder below
 *
 * Run setupVisitorLog() once, then deploy as a Web app that executes as you and
 * is accessible to anyone. The shared secret is checked on every request.
 */

// Documents are saved here. Files inherit the folder's sharing: keep it Restricted.
const DEFAULT_DOCS_FOLDER_ID = "15DTv7dkgo_TpBtFtEWz2H8rXei2Uemrb";
const SPREADSHEET_NAME = "Kibber House Visitor Log";
const LOG_SHEET = "Visitor Log";
const MAX_DOCUMENTS = 4;
const MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];
const FIELDS = [
  "fullName", "phone", "email", "gender", "dateOfBirth", "nationality", "address",
  "idType", "checkIn", "checkOut", "guests", "bookingId", "notes",
];
const HEADERS = [
  "visitor_id", "registered_at", "full_name", "phone", "email", "gender", "date_of_birth",
  "nationality", "address", "id_type", "check_in", "check_out", "guests",
  "booking_id", "notes", "document_count", "document_1", "document_2", "document_3", "document_4",
];

// Run once: creates the visitor-log spreadsheet in the documents folder (or
// reuses the one recorded in VISITOR_SPREADSHEET_ID) and adds the header row.
function setupVisitorLog() {
  const properties = PropertiesService.getScriptProperties();
  const folder = docsFolder_();
  if (!properties.getProperty("VISITOR_SPREADSHEET_ID")) {
    const created = SpreadsheetApp.create(SPREADSHEET_NAME);
    DriveApp.getFileById(created.getId()).moveTo(folder);
    properties.setProperty("VISITOR_SPREADSHEET_ID", created.getId());
  }
  const spreadsheet = spreadsheet_();
  const sheet = logSheet_();
  const blank = spreadsheet.getSheetByName("Sheet1");
  if (blank && blank.getSheetId() !== sheet.getSheetId() && blank.getLastRow() === 0) {
    spreadsheet.deleteSheet(blank);
  }
  if (!properties.getProperty("VISITOR_API_SECRET")) {
    Logger.log("Add the VISITOR_API_SECRET script property before deploying.");
  }
  Logger.log("Visitor log: " + spreadsheet.getUrl());
}

function doGet() {
  return json_({ ok: false, message: "Unknown action." });
}

function doPost(event) {
  try {
    const payload = JSON.parse(event.postData.contents || "{}");
    authorize_(payload.secret);
    if (payload.action !== "registerVisitor") return json_({ ok: false, message: "Unknown action." });
    return registerVisitor_(payload);
  } catch (error) {
    return json_({ ok: false, message: String(error.message || error) });
  }
}

function registerVisitor_(payload) {
  if (!clean_(payload.fullName) || !clean_(payload.phone)) {
    throw new Error("Name and phone are required.");
  }
  const files = Array.isArray(payload.files) ? payload.files : [];
  if (files.length < 1 || files.length > MAX_DOCUMENTS) {
    throw new Error("Attach between 1 and " + MAX_DOCUMENTS + " documents.");
  }

  const now = new Date();
  const visitorId = "KV-" + Utilities.formatDate(now, "UTC", "yyyyMMdd-HHmmss") + "-" +
    Utilities.getUuid().slice(0, 4).toUpperCase();
  const safeName = clean_(payload.fullName).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const folder = docsFolder_();

  const urls = files.map(function (file, index) {
    const mimeType = String((file && file.mimeType) || "");
    if (MIME_TYPES.indexOf(mimeType) === -1) throw new Error("Unsupported document type.");
    const extension = String(file.name || "").split(".").pop().replace(/[^A-Za-z0-9]/g, "").slice(0, 5) || "bin";
    const blob = Utilities.newBlob(
      Utilities.base64Decode(String(file.data || "")),
      mimeType,
      visitorId + "_" + safeName + "_" + (index + 1) + "." + extension
    );
    const saved = folder.createFile(blob);
    saved.setDescription("Visitor " + visitorId + ": " + clean_(payload.fullName));
    return saved.getUrl();
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const row = [visitorId, now]
      .concat(FIELDS.map(function (key) { return clean_(String(payload[key] || "").slice(0, 1500)); }))
      .concat([urls.length]);
    for (let i = 0; i < MAX_DOCUMENTS; i++) row.push(urls[i] || "");
    logSheet_().appendRow(row);
    return json_({ ok: true, visitorId: visitorId });
  } finally {
    lock.releaseLock();
  }
}

function spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty("VISITOR_SPREADSHEET_ID");
  if (!id) throw new Error("Run setupVisitorLog() first.");
  return SpreadsheetApp.openById(id);
}

function logSheet_() {
  const spreadsheet = spreadsheet_();
  const sheet = spreadsheet.getSheetByName(LOG_SHEET) || spreadsheet.insertSheet(LOG_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function docsFolder_() {
  const id = PropertiesService.getScriptProperties().getProperty("VISITOR_DOCS_FOLDER_ID") ||
    DEFAULT_DOCS_FOLDER_ID;
  return DriveApp.getFolderById(id);
}

function authorize_(provided) {
  const expected = PropertiesService.getScriptProperties().getProperty("VISITOR_API_SECRET");
  if (!expected || provided !== expected) throw new Error("Unauthorized.");
}

// Prefix values that Sheets would otherwise treat as formulas.
function clean_(value) {
  const text = String(value == null ? "" : value).trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
