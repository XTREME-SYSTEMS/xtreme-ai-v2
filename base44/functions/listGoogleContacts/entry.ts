// listGoogleContacts — reads the signed-in user's Google Contacts (People API)
// so the Build Studio side panel can list them for drag-and-drop onto the canvas.
// Per-user connection: each app user connects their own Google account.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";

const CONTACTS_CONNECTOR = "6ad9dfffef86c988847dbbe8";

const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user) return json({ error: "Authentication required" }, 401);

    let connection: any = null;
    try {
      connection = await base44.asServiceRole.connectors.getCurrentAppUserConnection(
        CONTACTS_CONNECTOR
      );
    } catch (e: any) {
      console.warn("listGoogleContacts: no app-user connection", e?.message);
      return json(
        { error: "Google Contacts isn't connected yet.", needs_connection: true },
        409
      );
    }

    const url =
      "https://people.googleapis.com/v1/people/me/connections" +
      "?pageSize=50&sortOrder=LAST_MODIFIED_DESCENDING" +
      "&personFields=names,emailAddresses,phoneNumbers,organizations,photos";

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${connection.accessToken}` },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("listGoogleContacts: People API error", res.status, detail.slice(0, 300));
      return json(
        {
          error: `Google Contacts returned ${res.status}.`,
          needs_connection: res.status === 401 || res.status === 403,
        },
        502
      );
    }

    const data: any = await res.json().catch(() => ({}));
    const contacts = (Array.isArray(data?.connections) ? data.connections : [])
      .map((p: any) => {
        const org = p?.organizations?.[0] || {};
        return {
          id: p?.resourceName || p?.names?.[0]?.displayName || p?.emailAddresses?.[0]?.value || "",
          name: p?.names?.[0]?.displayName || "",
          email: p?.emailAddresses?.[0]?.value || "",
          phone: p?.phoneNumbers?.[0]?.value || "",
          company: org.name || "",
          title: org.title || "",
          photo: p?.photos?.[0]?.url || "",
        };
      })
      .filter((c: any) => c.name || c.email);

    return json({ contacts });
  } catch (error: any) {
    console.error("listGoogleContacts failed", error);
    return json({ error: error?.message || "Couldn't read your contacts." }, 500);
  }
}