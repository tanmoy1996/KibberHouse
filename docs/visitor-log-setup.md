# Visitor log setup (`/visitor`)

A staff-only page for the physical visitor log. It is separate from the booking
sheet: it has its own Apps Script project, spreadsheet and website variables,
and does not touch the booking integration.

For each visitor, the page saves their details and 1–4 ID documents. Staff can
take a photo with the device camera or upload an image or PDF. The website
sends everything to the visitor-log Apps Script, which:

1. saves each document into the Drive folder `15DTv7dkgo_TpBtFtEWz2H8rXei2Uemrb`, and
2. appends a row to the **Visitor Log** tab of the **Kibber House Visitor Log**
   spreadsheet, with one Drive link per document (`document_1` … `document_4`).

## 1. Apps Script

1. Create a new Apps Script project at script.google.com (not the booking one).
2. Replace its code with `google-apps-script/visitor-log/Code.gs`.
3. **Project Settings → Script properties → Add script property:**
   `VISITOR_API_SECRET` = a long random value (at least 32 characters).
4. Choose `setupVisitorLog` in the function dropdown and click **Run**. Approve
   the Drive and Sheets permissions. It creates the spreadsheet inside the
   documents folder, records it in `VISITOR_SPREADSHEET_ID`, and prints the
   spreadsheet link in the execution log.
   - To use an existing spreadsheet instead, set `VISITOR_SPREADSHEET_ID` to
     its ID before running setup.
   - To use another documents folder, set `VISITOR_DOCS_FOLDER_ID`.
5. **Deploy → New deployment → Web app**, Execute as **Me**, Who has access
   **Anyone**. Copy the `/exec` URL. After later code changes, use
   **Manage deployments → Edit → New version** to keep the same URL.

The account the script runs as must be able to edit the documents folder.

## 2. Website variables

Add these server-only variables to `.env.local` and to the hosting environment,
then restart or redeploy:

```env
VISITOR_SHEET_WEB_APP_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
VISITOR_SHEET_SECRET=the-same-value-as-VISITOR_API_SECRET
```

Never prefix them with `NEXT_PUBLIC_`. The page refuses submissions until both
are set.

## Privacy

- Every uploaded file and the spreadsheet inherit the folder's sharing. Keep the
  folder **Restricted** (not "Anyone with the link") and share it only with staff
  who need the documents.
- `/visitor` has no passcode. It is not linked from the site and carries a
  `noindex` tag, but anyone who knows the URL can submit visitors and upload
  files. Only same-site requests are accepted, and uploads are limited to
  4 documents and 4 MB per submission. Share the URL only with staff.

## Limits

- 1–4 documents per visitor, under 4 MB in total (most hosts cap requests near
  4.5 MB). Photos are resized in the browser before upload.
- Accepted: JPEG, PNG, WebP, HEIC and PDF. The server checks each file's bytes,
  not only its name.
