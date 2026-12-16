import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, BookOpen, Loader2, Search } from "lucide-react";
import KnowledgeIngest from "@/components/knowledge/KnowledgeIngest";
import KnowledgeCard from "@/components/knowledge/KnowledgeCard";

export default function Knowledge() {
  const [docs, setDocs] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async (term) => {
    setLoading(true);
    setError(null);
    const q = (term || "").trim();
    const filter = q
      ? {
          $or: [
            { title: { $regex: q, $options: "i" } },
            { summary: { $regex: q, $options: "i" } },
            { content: { $regex: q, $options: "i" } },
            { tags: { $regex: q, $options: "i" } },
          ],
        }
      : {};
    try {
      const page = await base44.entities.KnowledgeDocument.filter(filter, { sort: "-created_date", limit: 50 });
      setDocs(page.items || []);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Could not load the knowledge base");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load("");
  }, []);

  const onIngested = (doc) => {
    setDocs((prev) => [doc, ...prev.filter((d) => d.id !== doc.id)]);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5]">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/xtreme-builder"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2a2a2a] px-2.5 py-1.5 text-[11px] text-[#c9c9c9] transition-colors hover:border-[#FFEA00] hover:text-[#FFEA00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Builder
          </Link>
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#FFEA00]" />
            <h1 className="text-[15px] font-semibold">Company knowledge</h1>
          </div>
          <span className="ml-auto text-[11px] text-[#6b6b6b]">{docs.length} sources</span>
        </div>

        <p className="mt-2 text-[12px] leading-relaxed text-[#8a8a8a]">
          Drop in a URL and it becomes company context: the page text is extracted, summarised, and broken into key facts
          and tags the builder can read.
        </p>

        <KnowledgeIngest onIngested={onIngested} />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(query);
          }}
          className="relative mt-3"
        >
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5c5c5c]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the knowledge base…"
            className="w-full rounded-md border border-[#242424] bg-[#0a0a0a] py-2 pl-8 pr-2 text-[12px] text-[#e8e8e8] placeholder:text-[#5c5c5c] focus:border-[#FFEA00] focus:outline-none"
          />
        </form>

        {error && (
          <p className="mt-3 rounded-md border border-[#7f1d1d] bg-[#2a0f0f] px-3 py-2 text-[11px] text-[#fca5a5]">{error}</p>
        )}

        <div className="mt-3 space-y-2">
          {loading ? (
            <div className="flex items-center gap-2 py-8 text-[12px] text-[#6b6b6b]">
              <Loader2 className="h-4 w-4 animate-spin text-[#FFEA00]" /> Loading knowledge…
            </div>
          ) : docs.length === 0 ? (
            <p className="rounded-lg border border-[#1e1e1e] bg-[#101010] p-4 text-[12px] text-[#6b6b6b]">
              {query.trim() ? "Nothing matches that search yet." : "No sources yet. Ingest your first URL above."}
            </p>
          ) : (
            docs.map((doc) => (
              <KnowledgeCard
                key={doc.id}
                doc={doc}
                onDeleted={(id) => setDocs((prev) => prev.filter((d) => d.id !== id))}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}