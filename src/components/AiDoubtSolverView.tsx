import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Paperclip, RotateCcw, Send, Sparkles, Trash2, X } from 'lucide-react';
import { SUBJECT_CONFIGS } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  error?: boolean;
  retryPayload?: {
    question: string;
    subject: string;
    fileBase64?: string;
    fileMimeType?: string;
    attachmentName?: string;
  };
}

interface AiDoubtSolverViewProps {
  initialPrompt?: { subject: string; text: string } | null;
  onClearInitialPrompt: () => void;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const SUBJECT_STARTERS: Record<string, { label: string; text: string }[]> = {
  maths: [
    { label: 'Prove √5 is Irrational', text: 'Prove that √5 is irrational in full CBSE Class 10 Board Exam marking-scheme format.' },
    { label: 'BPT / Thales Theorem', text: 'State and prove the Basic Proportionality Theorem (Thales Theorem) with diagram steps for 5 marks.' },
    { label: 'Trigonometry Identity', text: 'Solve a challenging 3-mark trigonometric identity board PYQ step by step.' },
  ],
  science: [
    { label: "Ohm's Law & Circuit 3M", text: "Explain Ohm's Law, V-I graph slope, and solve a 3-mark parallel resistor board numerical." },
    { label: 'Double Circulation', text: 'Explain human double circulation and why complete separation of blood is needed in mammals (3M).' },
    { label: 'Esterification & Saponification', text: 'Compare esterification and saponification with balanced chemical equations and uses.' },
  ],
  sst: [
    { label: 'Non-Cooperation 5M', text: 'Give 5 crisp board-exam value points on how the Non-Cooperation Movement unfolded in towns and countryside.' },
    { label: 'Federalism Features', text: 'List 5 key features of Indian Federalism with Union/State/Concurrent examples for a 5-mark answer.' },
    { label: 'SHGs in Rural Credit', text: 'How do Self-Help Groups (SHGs) help overcome lack of collateral for poor borrowers? (3M)' },
  ],
  english: [
    { label: 'SWOT Analytical Paragraph', text: 'How do I write a 5-mark Analytical Paragraph from a SWOT table in 100–120 words?' },
    { label: 'Letter to Editor Format', text: 'Show the exact CBSE Class 10 Letter to the Editor format with a 120-word example on e-waste.' },
    { label: 'Nelson Mandela Character', text: 'Explain Mandela’s twin obligations and meaning of courage in 40–50 words.' },
  ],
  hindi: [
    { label: 'वाक्य भेद नियम', text: 'सरल, संयुक्त और मिश्र वाक्य में अंतर उदाहरण सहित स्पष्ट कीजिए।' },
    { label: 'विज्ञापन लेखन प्रारूप', text: '40 शब्दों में एक आकर्षक हिंदी विज्ञापन लेखन का प्रारूप और उदाहरण दीजिए।' },
  ],
};

export function AiDoubtSolverView({ initialPrompt, onClearInitialPrompt, onToast }: AiDoubtSolverViewProps) {
  const [subject, setSubject] = useState('Mathematics Standard');
  const [input, setInput] = useState('');
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask any CBSE Class 10 doubt (Maths, Science, SST, English, Hindi, IT/AI) or upload a photo/PDF of a question. Replies follow the 8-part CBSE board format with step-wise marks and MathJax equations.',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [fileBase64, setFileBase64] = useState('');
  const [fileMimeType, setFileMimeType] = useState('');
  const [fileName, setFileName] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const theme = getSubjectTheme(subject);

  const starters = useMemo(() => {
    const s = subject.toLowerCase();
    if (s.includes('sci') && !s.includes('social')) return SUBJECT_STARTERS.science;
    if (s.includes('social') || s.includes('sst')) return SUBJECT_STARTERS.sst;
    if (s.includes('eng')) return SUBJECT_STARTERS.english;
    if (s.includes('hin')) return SUBJECT_STARTERS.hindi;
    return SUBJECT_STARTERS.maths;
  }, [subject]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d && typeof d.aiConfigured === 'boolean') {
          setAiConfigured(d.aiConfigured);
        }
      })
      .catch(() => {
        if (active) setAiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onToast('Answer copied to clipboard', 'success');
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onToast('Could not copy text', 'error');
    }
  };

  const sendMessage = async (
    questionText: string,
    overrideSubject?: string,
    retryOpts?: ChatMessage['retryPayload']
  ) => {
    const trimmed = (retryOpts?.question ?? questionText).trim();
    const payloadBase64 = retryOpts?.fileBase64 ?? fileBase64;
    const payloadMime = retryOpts?.fileMimeType ?? fileMimeType;
    const payloadAttachmentName = retryOpts?.attachmentName ?? fileName;
    if (!trimmed && !payloadBase64) return;
    const activeSubject = retryOpts?.subject ?? overrideSubject ?? subject;

    let nextHistory = messages;
    if (!retryOpts) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed || `Analyze attached file: ${payloadAttachmentName}`,
        attachmentName: payloadAttachmentName || undefined,
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
      setFileBase64('');
      setFileMimeType('');
      setFileName('');
    } else {
      nextHistory = messages.filter((m) => !m.error);
      setMessages(nextHistory);
    }

    setLoading(true);

    try {
      const res = await fetch('/api/ai/doubt-solver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          subject: activeSubject,
          history: nextHistory
            .filter((m) => !m.error)
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
          fileBase64: payloadBase64 || undefined,
          fileMimeType: payloadMime || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data.message ||
          (res.status === 503
            ? 'Live AI tutor service is not configured yet on the server.'
            : 'Could not resolve doubt.');
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: msg,
            error: true,
            retryPayload: {
              question: trimmed,
              subject: activeSubject,
              fileBase64: payloadBase64 || undefined,
              fileMimeType: payloadMime || undefined,
              attachmentName: payloadAttachmentName || undefined,
            },
          },
        ]);
        onToast(msg, 'error');
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
        },
      ]);
    } catch {
      const netMsg = 'Network error contacting AI Tutor. Check connection and retry.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: netMsg,
          error: true,
          retryPayload: {
            question: trimmed,
            subject: activeSubject,
            fileBase64: payloadBase64 || undefined,
            fileMimeType: payloadMime || undefined,
            attachmentName: payloadAttachmentName || undefined,
          },
        },
      ]);
      onToast(netMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt) {
      setSubject(initialPrompt.subject);
      sendMessage(initialPrompt.text, initialPrompt.subject);
      onClearInitialPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      onToast('Keep uploaded images or PDFs under 6 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      if (comma !== -1) {
        setFileBase64(res.slice(comma + 1));
        setFileMimeType(file.type || 'image/png');
        setFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 animate-panel-in">
      {/* Subject-Colored Tutor Header */}
      <div className={`rounded-2xl bg-gradient-to-r ${theme.heroAccentClass} text-white p-5 sm:p-6 shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/80 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 8-Part CBSE Marking-Scheme Format
            </div>
            <h1 className="text-xl md:text-2xl font-bold">
              AI Doubt Solver
            </h1>
            <p className="text-xs md:text-sm text-white/85">
              Ask doubts or attach a question photo/PDF for step-wise board answers with MathJax.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-semibold backdrop-blur-sm focus:outline-none [&>option]:text-slate-900"
            >
              {SUBJECT_CONFIGS.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMessages(messages.slice(0, 1))}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>
      </div>

      {aiConfigured === false && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span>
            Live AI Tutor needs server AI setup before answering new questions. All offline NCERT notes, PYQs, Official SQPs, and SST maps work immediately.
          </span>
        </div>
      )}

      {/* Subject-Dynamic Starter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {starters.map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(p.text, subject)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border ${theme.borderClass} bg-white dark:bg-slate-900 hover:brightness-95 dark:hover:brightness-110 text-xs font-semibold ${theme.textClass} whitespace-nowrap shrink-0 transition`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[65dvh] sm:h-[68vh] shadow-sm overflow-hidden">
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === 'user'
                    ? 'bg-[#0F2942] text-white'
                    : m.error
                      ? 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                      : 'bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${m.role === 'user' ? 'text-blue-200' : theme.textClass}`}>
                    {m.role === 'user' ? 'You' : 'BoardMate Tutor'}
                  </span>
                  {m.role === 'assistant' && !m.error && m.id !== 'welcome' && (
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.text)}
                      className="text-[10px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1"
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedId === m.id ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
                {m.attachmentName && (
                  <div className="text-[11px] opacity-80 mb-1">Attached: {m.attachmentName}</div>
                )}
                {m.error ? (
                  <div className="space-y-2">
                    <div className="flex items-start gap-2 text-xs font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                      <span>{m.text}</span>
                    </div>
                    {m.retryPayload && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => sendMessage('', undefined, m.retryPayload)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" /> Retry
                      </button>
                    )}
                  </div>
                ) : m.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{m.text}</p>
                ) : (
                  <MathContent content={m.text} />
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs font-medium text-slate-500 px-2">
              BoardMate AI Tutor is writing a step-wise NCERT solution...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/70 dark:bg-slate-900"
        >
          {fileName && (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-xs text-[#2563EB] dark:text-blue-300">
              <span className="truncate max-w-[220px]">{fileName}</span>
              <button
                type="button"
                onClick={() => {
                  setFileBase64('');
                  setFileMimeType('');
                  setFileName('');
                }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer shrink-0" title="Attach image or PDF">
              <Paperclip className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={handleFileAttach}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a ${subject.split(' ')[0]} doubt...`}
              className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <Send className="w-4 h-4" /> Ask
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
