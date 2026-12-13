// syncCanvasToSheets — mirrors a Build Studio canvas into a Google Sheet so the
// user has an external record of build progress and structural changes.
// The first sync creates the spreadsheet and remembers its id on the canvas;
// every later sync rewrites the rows in place.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

const SHEETS_CONNECTOR = "69db1fad3c50db37ad0ce8dd";
const SHEET_TAB = "Canvas";

const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const HEADER = [
  "Node ID",
  "Type",
  "Title",
  "Subtitle",
  "X",
  "Y",
  "Status",
  "Headline",
  "Body",
  "CTA",
  "Contact",
  "Canvas version",
  "Synced at",
];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: "Authentication required" }, 401);

    const body: any = await req.json().catch(() => ({}));
    const canvasId = typeof body?.canvas_id === "string" ? body.canvas_id : "";
    if (!canvasId) return json({ error: "canvas_id is required" }, 400);

    const canvas: any = await base44.entities.CanvasStudio.get(canvasId).catch((e: any) =>
      e?.status === 404 ? null : Promise.reject(e)
    );
    if (!canvas) return json({ error: "Canvas not found" }, 404);

    let connection: any = null;
    try {
      connection = await base44.asServiceRole.connectors.getCurrentAppUserConnection(
        SHEETS_CONNECTOR
      );
    } catch (e: any) {
      console.warn("syncCanvasToSheets: no app-user connection", e?.message);
      return json(
        { error: "Google Sheets isn't connected yet.", needs_connection: true },
        409
      );
    }

    const authHeaders = {
      Authorization: `Bearer ${connection.accessToken}`,
      "Content-Type": "application/json",
    };

    let sheetId = canvas.sheet_id || "";
    let sheetUrl = canvas.sheet_url || "";

    if (!sheetId) {
      const created = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          properties: { title: `Xtreme Build Canvas — ${canvas.name || "Build"}` },
          sheets: [{ properties: { title: SHEET_TAB } }],
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (!created.ok) {
        const detail = await created.text().catch(() => "");
        console.error("syncCanvasToSheets: create failed", created.status, detail.slice(0, 300));
        return json(
          {
            error: `Google Sheets couldn't create the spreadsheet (${created.status}).`,
            needs_connection: created.status === 401 || created.status === 403,
          },
          502
        );
      }
      const sheet: any = await created.json().catch(() => ({}));
      sheetId = sheet?.spreadsheetId || "";
      sheetUrl =
        sheet?.spreadsheetUrl ||
        (sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : "");
      if (!sheetId) return json({ error: "Google Sheets returned no spreadsheet id." }, 502);
    }

    const nodes = Array.isArray(canvas.nodes) ? canvas.nodes : [];
    const syncedAt = new Date().toISOString();
    const rows = [
      HEADER,
      ...nodes.map((n: any) => [
        n.id || "",
        n.type || "",
        n.title || "",
        n.subtitle || "",
        n.x ?? "",
        n.y ?? "",
        n.data?.status || "",
        n.data?.headline || "",
        n.data?.body || "",
        n.data?.cta || "",
        n.data?.contact_email || n.data?.contact_name || "",
        canvas.version || 1,
        syncedAt,
      ]),
    ];

    // Clear the old block first so removed nodes don't linger as stale rows.
    const clearRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(
        `${SHEET_TAB}!A1:M2000`
      )}:clear`,
      { method: "POST", headers: authHeaders, signal: AbortSignal.timeout(20000) }
    );
    if (!clearRes.ok) {
      const detail = await clearRes.text().catch(() => "");
      console.error("syncCanvasToSheets: clear failed", clearRes.status, detail.slice(0, 300));
    }

    const writeRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(
        `${SHEET_TAB}!A1`
      )}?valueInputOption=RAW`,
      {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ values: rows }),
        signal: AbortSignal.timeout(20000),
      }
    );
    if (!writeRes.ok) {
      const detail = await writeRes.text().catch(() => "");
      console.error("syncCanvasToSheets: write failed", writeRes.status, detail.slice(0, 300));
      return json({ error: `Google Sheets rejected the write (${writeRes.status}).` }, 502);
    }

    const updated = await base44.entities.CanvasStudio.update(canvas.id, {
      sheet_id: sheetId,
      sheet_url: sheetUrl,
      last_sheet_sync: syncedAt,
    });

    return json({
      sheet_id: sheetId,
      sheet_url: sheetUrl,
      rows: nodes.length,
      synced_at: syncedAt,
      canvas: updated,
    });
  } catch (error: any) {
    console.error("syncCanvasToSheets failed", error);
    return json({ error: error?.message || "Couldn't sync to Google Sheets." }, 500);
  }
}