import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const TAXONOMY = [
  { key: "01-strategy", name: "01 · Strategy", desc: "Vision, positioning, offers, pricing" },
  { key: "02-research", name: "02 · Research", desc: "Benchmarks, sources, citations, licences" },
  { key: "03-design", name: "03 · Design", desc: "Mockups, brand, copy" },
  { key: "04-build", name: "04 · Build", desc: "Code, schemas, prompts, MCP tools" },
  { key: "05-validation", name: "05 · Validation", desc: "Test evidence, findings, approvals" },
  { key: "06-deploy", name: "06 · Deploy", desc: "Infrastructure plans, releases, rollbacks" },
  { key: "07-operations", name: "07 · Operations", desc: "Runbooks, tasks, monitoring" },
  { key: "08-archive", name: "08 · Archive", desc: "Superseded work" },
];

const APPS_SCRIPT = `/**
 * Xtreme Builder — project folder bootstrap (Google Apps Script)
 * Paste into script.google.com > New project, set ROOT_FOLDER_ID, then Run.
 */
const ROOT_FOLDER_ID = 'PASTE_DRIVE_FOLDER_ID_HERE';

const TAXONOMY = [
  ['01 · Strategy',   ['vision.md', 'positioning.md', 'pricing.md']],
  ['02 · Research',   ['benchmarks.md', 'sources.md', 'licences.md']],
  ['03 · Design',     ['mockups.md', 'brand.md', 'copy.md']],
  ['04 · Build',      ['architecture.md', 'data-model.md', 'prompts.md', 'mcp-tools.md']],
  ['05 · Validation', ['test-plan.md', 'findings.md', 'approvals.md']],
  ['06 · Deploy',     ['infrastructure.md', 'release.md', 'rollback.md']],
  ['07 · Operations', ['runbook.md', 'tasks.md']],
  ['08 · Archive',    []]
];

function bootstrapWorkspace() {
  const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
  const index = [];
  index.push('# Xtreme Builder workspace');
  index.push('');
  index.push('Created ' + new Date().toISOString());
  index.push('');

  TAXONOMY.forEach(function (entry) {
    const name = entry[0];
    const files = entry[1];
    const folder = getOrCreateFolder(root, name);
    index.push('## ' + name);
    index.push(rootLink(folder));
    files.forEach(function (file) {
      const doc = getOrCreateFile(folder, file, '# ' + file.replace('.md', '') + '\\n\\n_Empty. Fill in as the build progresses._\\n');
      index.push('- ' + doc.getName() + ' — ' + doc.getUrl());
    });
    index.push('');
  });

  const indexFile = getOrCreateFile(root, 'INDEX.md', index.join('\\n'));
  Logger.log('Workspace ready: ' + indexFile.getUrl());
  return indexFile.getUrl();
}

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function getOrCreateFile(folder, name, content) {
  const it = folder.getFilesByName(name);
  if (it.hasNext()) return it.next();
  return folder.createFile(name, content, MimeType.PLAIN_TEXT);
}

function rootLink(folder) {
  return '[' + folder.getName() + '](' + folder.getUrl() + ')';
}
`;

async function drive(token, path, init = {}) {
  const res = await fetch(`https://www.googleapis.com/drive/v3/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

async function createFolder(token, name, parentId) {
  return drive(token, "files", {
    method: "POST",
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: [parentId] }),
  });
}

async function uploadText(token, name, parentId, content) {
  const boundary = "xb" + Math.random().toString(36).slice(2);
  const metadata = JSON.stringify({ name, parents: [parentId], mimeType: "text/markdown" });
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
    `--${boundary}\r\nContent-Type: text/markdown\r\n\r\n${content}\r\n--${boundary}--`;

  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": `multipart/related; boundary=${boundary}` },
    body,
  });
  const out = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body: out };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const requestedRoot = String(body.root_folder_id || "").trim();

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("googledrive");

    const about = await drive(accessToken, "about?fields=user(emailAddress)");
    const connectedEmail = about.body?.user?.emailAddress || "the connected account";

    let rootId = requestedRoot;
    let rootLink = "";

    if (rootId) {
      const meta = await drive(accessToken, `files/${rootId}?fields=id,name,webViewLink,capabilities(canAddChildren)`);
      if (!meta.ok) {
        return Response.json(
          {
            error:
              meta.status === 404
                ? `That folder is not visible to ${connectedEmail}. Share it with that address (Editor), or leave the field empty to create a new workspace folder.`
                : `Could not open the folder (HTTP ${meta.status}).`,
            connected_email: connectedEmail,
          },
          { status: 422 }
        );
      }
      rootLink = meta.body.webViewLink || "";
    } else {
      const created = await createFolder(accessToken, "Xtreme Builder Workspace", "root");
      if (!created.ok) return Response.json({ error: `Could not create the root folder (HTTP ${created.status}).` }, { status: 502 });
      rootId = created.body.id;
      const meta = await drive(accessToken, `files/${rootId}?fields=webViewLink`);
      rootLink = meta.body?.webViewLink || "";
    }

    const made = [];
    for (const item of TAXONOMY) {
      const res = await createFolder(accessToken, item.name, rootId);
      if (!res.ok) return Response.json({ error: `Failed creating “${item.name}” (HTTP ${res.status}).` }, { status: 502 });
      made.push({ name: item.name, desc: item.desc, id: res.body.id });
    }

    const indexContent = [
      "# Xtreme Builder workspace",
      "",
      `Owner: ${connectedEmail}`,
      `Created: ${new Date().toISOString()}`,
      "",
      ...made.flatMap((m) => [`## ${m.name}`, m.desc, ""]),
    ].join("\n");

    const indexFile = await uploadText(accessToken, "INDEX.md", rootId, indexContent);

    return Response.json({
      ok: true,
      connected_email: connectedEmail,
      root_id: rootId,
      root_url: rootLink,
      folders: made,
      index_url: indexFile.body?.webViewLink || "",
      apps_script: APPS_SCRIPT,
    });
  } catch (error) {
    console.error("xbBootstrapWorkspace failed", error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}