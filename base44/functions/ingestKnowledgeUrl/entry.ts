import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Turns a public URL into a company-knowledge record: fetches the page, strips it
// down to readable text, has the model catalogue it (summary, key facts, tags),
// then stores it. Re-ingesting the same URL refreshes the existing document.

const MAX_STORE_CHARS = 40000;
const MAX_PROMPT_CHARS = 12000;

function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|td|table)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function titleFromHtml(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/\s+/g, ' ').trim() : '';
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body.url || '').trim();
    if (!rawUrl) return Response.json({ error: 'A URL is required' }, { status: 400 });

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return Response.json({ error: 'That is not a valid URL' }, { status: 400 });
    }
    if (!/^https?:$/.test(parsed.protocol)) {
      return Response.json({ error: 'Only http and https URLs can be ingested' }, { status: 400 });
    }

    const pageRes = await fetch(parsed.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; XtremeKnowledgeBot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(20000),
    });
    if (!pageRes.ok) {
      return Response.json({ error: `That page returned ${pageRes.status}` }, { status: 400 });
    }

    const html = await pageRes.text();
    const pageTitle = titleFromHtml(html);
    const text = htmlToText(html).slice(0, MAX_STORE_CHARS);
    if (text.length < 40) {
      return Response.json({ error: 'No readable text was found at that URL' }, { status: 400 });
    }

    let title = pageTitle || parsed.hostname;
    let summary = '';
    let keyFacts: string[] = [];
    let tags: string[] = [];

    try {
      const ai: any = await base44.integrations.Core.InvokeLLM({
        prompt: `Catalogue this source for a company knowledge base. Read it and return:
- title: the page's real title, cleaned up (no site name suffix clutter).
- summary: 3 to 4 sentences on what the source actually says, in plain language.
- key_facts: up to 8 concrete facts worth remembering later (numbers, names, definitions, rules, prices). Only facts stated in the text.
- tags: 3 to 6 short lowercase topic tags.

PAGE TITLE: ${pageTitle || '(none)'}
SOURCE URL: ${parsed.toString()}

PAGE TEXT:
${text.slice(0, MAX_PROMPT_CHARS)}`,
        response_json_schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            key_facts: { type: 'array', items: { type: 'string' } },
            tags: { type: 'array', items: { type: 'string' } },
          },
        },
      });
      title = ai?.title || title;
      summary = ai?.summary || '';
      keyFacts = Array.isArray(ai?.key_facts) ? ai.key_facts.slice(0, 8) : [];
      tags = Array.isArray(ai?.tags) ? ai.tags.slice(0, 6) : [];
    } catch (aiError: any) {
      console.log('Knowledge enrichment failed, storing raw extract:', aiError?.message);
    }

    const payload = {
      title: String(title).slice(0, 300),
      url: parsed.toString(),
      source_type: 'url',
      summary,
      content: text,
      key_facts: keyFacts,
      tags,
      status: 'ready',
      word_count: text.split(/\s+/).filter(Boolean).length,
      ingested_at: new Date().toISOString(),
    };

    const existing = await base44.asServiceRole.entities.KnowledgeDocument.filter(
      { url: parsed.toString() },
      { limit: 1 }
    );
    const prior = existing?.items?.[0];

    const document = prior
      ? await base44.asServiceRole.entities.KnowledgeDocument.update(prior.id, payload)
      : await base44.asServiceRole.entities.KnowledgeDocument.create(payload);

    return Response.json({ document });
  } catch (error: any) {
    console.log('ingestKnowledgeUrl failed:', error?.message);
    return Response.json({ error: error?.message || 'Could not ingest that URL' }, { status: 500 });
  }
}