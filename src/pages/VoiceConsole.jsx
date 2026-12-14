import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, Volume2, Radio } from "lucide-react";
import { VoiceOrb } from "@/components/operator/VoiceOrb";
import { cn } from "@/lib/utils";

const SESSION_KEY = "xps.operator.session";

const getSessionId = () => {
  const existing = localStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(SESSION_KEY, id);
  return id;
};

export default function VoiceConsole() {
  const [sessionId] = useState(getSessionId);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [supported, setSupported] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const handsFreeRef = useRef(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSupported(!!SR);
  }, []);

  useEffect(() => {
    (async () => {
      const res = await base44.entities.AssistantMessage
        .filter({ session_id: sessionId }, { sort: "created_date", limit: 50 })
        .catch(() => []);
      const items = Array.isArray(res) ? res : res?.items || [];
      setMessages(items.map((m) => ({ id: m.id, role: m.role, content: m.content })));
    })();
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.03;
    utter.onend = () => {
      if (handsFreeRef.current) startListening();
    };
    window.speechSynthesis.speak(utter);
  };

  const send = async (prompt, mode = "chat") => {
    const text = prompt.trim();
    if (!text || busy) return;
    setError(null);
    setBusy(true);
    setInput("");
    setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: "operator", content: text }]);
    try {
      const res = await base44.functions.invoke("askOperator", {
        prompt: text,
        session_id: sessionId,
        mode,
      });
      const data = res.data || {};
      setMessages((prev) => [...prev, { id: `reply-${Date.now()}`, role: "assistant", content: data.reply }]);
      setSuggested(data.suggested_action || "");
      speak(data.reply || "");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "The assistant could not answer");
    } finally {
      setBusy(false);
    }
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || busy) return;
    if (recognitionRef.current) return;

    const recognition = new SR();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) send(transcript, "voice");
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      setListening(false);
      return;
    }
    startListening();
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-3xl flex-col gap-3 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/40">Hands-free</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-black">Operator voice</h1>
        </div>
        <button
          onClick={() => setHandsFree((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
            handsFree ? "xa-gold border-black" : "border-black/15 bg-white text-black/60 hover:border-black"
          )}
        >
          <Radio className="h-3.5 w-3.5" />
          {handsFree ? "Hands-free on" : "Hands-free off"}
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-black/10 bg-white p-4">
        {messages.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-black/55">Tap the mic and talk, or type below.</p>
            <p className="mt-1 text-xs text-black/35">“What's on my desk today?” · “Ingest Apex Epoxy Floors.”</p>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={cn("flex", m.role === "operator" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed",
                m.role === "operator"
                  ? "xa-gold border border-black font-medium text-black"
                  : "border border-black/10 bg-black/[0.03] text-black"
              )}
            >
              {m.content}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-xs text-black/40">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {suggested && (
        <div className="rounded-xl border border-black/10 bg-amber-400/10 px-3.5 py-2.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/40">Proposed next action</p>
          <p className="mt-0.5 text-[13px] text-black">{suggested}</p>
          <p className="mt-1 text-[10px] text-black/35">Nothing is executed without your approval.</p>
        </div>
      )}

      {error && <p className="rounded-lg border border-red-500/30 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

      <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-white p-3">
        <VoiceOrb listening={listening} busy={busy} supported={supported} onPress={toggleListening} />
        <div className="min-w-0 flex-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input, "chat");
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={supported ? "Or type a request…" : "Voice input isn't available in this browser — type instead"}
              className="min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder-black/35 focus:border-black focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="xa-gold flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black disabled:opacity-40"
            >
              <Send className="h-4 w-4 text-black" />
            </button>
          </form>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-black/35">
            <Volume2 className="h-3 w-3" /> Replies are spoken aloud. Tap the mic to interrupt.
          </p>
        </div>
      </div>
    </div>
  );
}