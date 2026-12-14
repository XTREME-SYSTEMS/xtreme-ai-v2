import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    domain: { type: 'string' },
    industry: { type: 'string' },
    summary: { type: 'string' },
    brand: {
      type: 'object',
      properties: {
        tagline: { type: 'string' },
        voice: { type: 'string' },
        primary_color: { type: 'string' },
        accent_color: { type: 'string' },
      },
    },
    products: { type: 'array', items: { type: 'string' } },
    services: { type: 'array', items: { type: 'string' } },
    locations: { type: 'array', items: { type: 'string' } },
    differentiators: { type: 'array', items: { type: 'string' } },
    sources: { type: 'array', items: { type: 'string' } },
    knowledge: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          title: { type: 'string' },
          content: { type: 'string' },
          confidence: { type: 'number' },
          source_url: { type: 'string' },
        },
      },
    },
  },
};

const CATEGORIES = ['brand', 'product', 'service', 'process', 'pricing', 'customer', 'industry', 'person', 'other'];

// Ingests a company into the shared knowledge system: researches it, writes a
// profile, and stores the findings as knowledge entries awaiting approval.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const companyName = (body.company_name || '').trim();
    const domain = (body.domain || '').trim();
    if (!companyName) return Response.json({ error: 'company_name is required' }, { status: 400 });

    const profile = await base44.entities.CompanyProfile.create({
      name: companyName,
      domain,
      status: 'ingesting',
    });

    const prompt = `Research the company "${companyName}"${domain ? ` (website: ${domain})` : ''} and build a complete operating profile.

Find and report:
1. What the company actually sells — products and services, named specifically.
2. Its brand: tagline, tone of voice, primary and accent colours (hex if you can infer them), positioning.
3. Where it operates — cities, regions, service areas.
4. What genuinely differentiates it from competitors.
5. At least 12 discrete, useful facts an AI operator would need to run outreach, answer customers, or write content for this company. Each fact needs a category (brand, product, service, process, pricing, customer, industry, person, other), a short title, and a self-contained sentence of content.
6. The URLs you used as sources.

Only report what you can support with public evidence. Where something is unknown, leave it empty rather than inventing it.`;

    let result;
    try {
      result = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: true,
        model: 'gemini_3_8_flash',
        response_json_schema: SCHEMA,
      });
    } catch (llmError) {
      await base44.entities.CompanyProfile.update(profile.id, {
        status: 'failed',
        error: llmError.message,
      });
      console.error('ingestCompany LLM failure', llmError.message);
      return Response.json({ error: `Research failed: ${llmError.message}` }, { status: 502 });
    }

    const knowledge = Array.isArray(result?.knowledge) ? result.knowledge : [];
    const entries = knowledge
      .filter((k) => k && k.title)
      .slice(0, 25)
      .map((k) => ({
        company_id: profile.id,
        category: CATEGORIES.includes(String(k.category || '').toLowerCase())
          ? String(k.category).toLowerCase()
          : 'other',
        title: k.title,
        content: k.content || '',
        source_url: k.source_url || '',
        confidence: Number.isFinite(k.confidence) ? Math.max(0, Math.min(100, k.confidence)) : 70,
        approved: false,
      }));

    const updated = await base44.entities.CompanyProfile.update(profile.id, {
      name: result?.name || companyName,
      domain: result?.domain || domain,
      industry: result?.industry || '',
      summary: result?.summary || '',
      brand: result?.brand || {},
      products: result?.products || [],
      services: result?.services || [],
      locations: result?.locations || [],
      differentiators: result?.differentiators || [],
      sources: result?.sources || [],
      status: 'ready',
      error: '',
    });

    const savedEntries = entries.length ? await base44.entities.KnowledgeEntry.bulkCreate(entries) : [];

    return Response.json({ profile: updated, entries: savedEntries, count: savedEntries.length });
  } catch (error) {
    console.error('ingestCompany failed', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}