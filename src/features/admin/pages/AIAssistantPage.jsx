import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sparkles, Copy, Check, RefreshCcw, Eraser, Cpu, Send, User, Bot,
  ClipboardPaste, FileText, MessageSquare, ExternalLink, Activity,
  History, ShieldCheck, PanelRightClose, PanelRightOpen, Trash2,
  Clock, Zap, AlertTriangle, ChevronDown, ChevronRight, Download,
} from 'lucide-react';
import { adminAiReply, adminAiInfo } from '../api';

const STORAGE_SESSIONS_KEY = 'armalo_ai_agent_sessions_v1';
const STORAGE_LOGS_KEY = 'armalo_ai_agent_logs_v1';

const prettyModel = (id) => {
  if (!id) return '—';
  const m = id.match(/claude-(opus|sonnet|haiku)-(\d+)-(\d+)/i);
  if (!m) return id;
  const tier = m[1][0].toUpperCase() + m[1].slice(1);
  return `Claude ${tier} ${m[2]}.${m[3]}`;
};

const fmtTime = (ts) => {
  try {
    return new Date(ts).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '--:--:--';
  }
};

const estTokens = (txt) => (txt ? Math.ceil(txt.length / 3.5) : 0);

const EXAMPLES = [
  '¿Me pasas tu catálogo de sets?',
  '¿Tienes sets de Darth Vader o naves de Star Wars?',
  'Busco un auto F1 o supercar de bloques para regalo, presupuesto S/ 250',
  'Cotízame 2 sets coleccionables con envío a Lima y pago con tarjeta',
  'Cliente: Hola, me interesa el casco de Vader, ¿tienen stock o es por encargo?',
];

const QUICK_FOLLOWUPS = [
  { label: 'Cotizar formal', prompt: 'Ármame la cotización formal con transferencia, tarjeta (+4.5%) y reserva 20%.', mode: 'quote' },
  { label: 'Objeción: lo pienso', prompt: 'El cliente dice: "Lo voy a pensar y te aviso".', mode: 'chat' },
  { label: 'Envío y stock', prompt: 'El cliente pregunta: "¿Cuánto demora el envío a Lima/provincia y tienen boleta?"', mode: 'chat' },
];

const GUARDRAILS = [
  { title: 'Catálogo 100% real', desc: 'Solo recomienda sets activos del catálogo (stock Lima + por encargo).' },
  { title: 'Cero proveedores / origen', desc: 'Nunca expone tiendas origen ni datos internos de importación.' },
  { title: 'Cotización completa', desc: 'Calcula transferencia, tarjeta (+4.5%) y reserva 20% automáticamente.' },
  { title: 'Prompt Caching 1h', desc: 'Del 2do turno en adelante lectura cacheada casi gratuita.' },
  { title: 'Regla de 3 opciones', desc: 'Opción central destacada + alternativa económica + coleccionable.' },
];

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const CopyButton = ({ text, label = 'Copiar' }) => {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-brand-border-md bg-brand-surface font-mono text-[10px] uppercase tracking-[0.08em] text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors"
    >
      {copied ? <><Check size={11} /> Copiado</> : <><Copy size={11} /> {label}</>}
    </button>
  );
};

const AIAssistantPage = () => {
  const [sessions, setSessions] = useState(() => loadJson(STORAGE_SESSIONS_KEY, []));
  const [activeSessionId, setActiveSessionId] = useState(() => {
    const saved = loadJson(STORAGE_SESSIONS_KEY, []);
    return saved[0]?.id || null;
  });
  const [history, setHistory] = useState(() => {
    const saved = loadJson(STORAGE_SESSIONS_KEY, []);
    return saved[0]?.messages || [];
  });
  const [logs, setLogs] = useState(() => loadJson(STORAGE_LOGS_KEY, []));
  const [expandedLog, setExpandedLog] = useState(null);

  const [input, setInput] = useState('');
  const [mode, setMode] = useState('chat'); // 'chat' | 'quote'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalCost, setTotalCost] = useState({ usd: 0, pen: 0 });
  const [rightOpen, setRightOpen] = useState(true);
  const [rightTab, setRightTab] = useState('logs'); // 'logs' | 'sessions' | 'rules'

  const taRef = useRef(null);
  const scrollRef = useRef(null);

  const { data: info } = useQuery({
    queryKey: ['admin-ai-info'],
    queryFn: adminAiInfo,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => { taRef.current?.focus(); }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions.slice(0, 20))); } catch {}
  }, [sessions]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs.slice(0, 60))); } catch {}
  }, [logs]);

  const persistSession = useCallback((sid, nextMessages) => {
    const firstUser = nextMessages.find(m => m.role === 'user')?.content || 'Nueva consulta';
    const title = firstUser.replace(/\s+/g, ' ').slice(0, 48);
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === sid);
      const updated = { id: sid, title, updatedAt: Date.now(), messages: nextMessages };
      if (idx >= 0) {
        const copy = [...prev];
        copy.splice(idx, 1);
        return [updated, ...copy].slice(0, 20);
      }
      return [updated, ...prev].slice(0, 20);
    });
  }, []);

  const appendLog = useCallback((entry) => {
    setLogs(prev => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ts: Date.now(), ...entry }, ...prev].slice(0, 60));
  }, []);

  const pasteConversation = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip && clip.trim()) {
        setInput(prev => (prev.trim() ? `${prev}\n${clip.trim()}` : clip.trim()));
        taRef.current?.focus();
      }
    } catch {
      setError('No se pudo leer el portapapeles. Pega con Ctrl+V directamente en el cuadro.');
    }
  };

  const send = async (overrideMode, overrideText) => {
    const text = (overrideText !== undefined ? overrideText : input).trim();
    const activeMode = overrideMode || mode;
    if (!text || loading) return;

    const sid = activeSessionId || `s-${Date.now()}`;
    if (!activeSessionId) setActiveSessionId(sid);

    const newUserMsg = { role: 'user', content: text, mode: activeMode, ts: Date.now() };
    const nextHistory = [...history, newUserMsg];
    setHistory(nextHistory);
    if (overrideText === undefined) setInput('');
    setLoading(true);
    setError('');

    const t0 = performance.now();
    try {
      const data = await adminAiReply({
        messages: nextHistory.map(({ role, content }) => ({ role, content })),
        mode: activeMode,
      });
      const latencyMs = Math.round(performance.now() - t0);
      const assistantMsg = {
        role: 'assistant',
        content: data.reply || '',
        mode: activeMode,
        ts: Date.now(),
        latencyMs,
        recommended_products: data.recommended_products || [],
        meta: {
          model: data.model,
          catalog_size: data.catalog_size,
          catalog_total: data.catalog_total,
          input_token_cap: data.input_token_cap,
          messages_dropped: data.messages_dropped,
          usage: data.usage,
          cost: data.cost,
        },
      };
      const finalHistory = [...nextHistory, assistantMsg];
      setHistory(finalHistory);
      persistSession(sid, finalHistory);

      if (data.cost) {
        setTotalCost(prev => ({
          usd: +(prev.usd + (data.cost.usd || 0)).toFixed(6),
          pen: +(prev.pen + (data.cost.pen || 0)).toFixed(4),
        }));
      }

      const u = data.usage || {};
      const cacheHit = (u.cache_read_input_tokens || 0) > 0;
      appendLog({
        status: 'OK',
        mode: activeMode,
        latencyMs,
        model: data.model,
        cacheHit,
        inputTokens: u.input_tokens || 0,
        outputTokens: u.output_tokens || 0,
        cacheRead: u.cache_read_input_tokens || 0,
        cacheWrite: u.cache_creation_input_tokens || 0,
        catalogSize: `${data.catalog_size}/${data.catalog_total}`,
        productsFound: (data.recommended_products || []).length,
        costPen: data.cost?.pen || 0,
        preview: text.slice(0, 80),
      });
    } catch (e) {
      const latencyMs = Math.round(performance.now() - t0);
      const detail = e?.response?.data?.detail || e?.message || 'Error desconocido';
      setError(detail);
      setHistory(h => h.slice(0, -1));
      if (overrideText === undefined) setInput(text);
      appendLog({
        status: 'ERR',
        mode: activeMode,
        latencyMs,
        error: detail,
        preview: text.slice(0, 80),
      });
    } finally {
      setLoading(false);
      taRef.current?.focus();
    }
  };

  const regenerateLast = async (targetMode) => {
    if (loading || history.length < 2) return;
    const lastUserIdx = [...history].map(m => m.role).lastIndexOf('user');
    if (lastUserIdx < 0) return;
    const trimmed = history.slice(0, lastUserIdx);
    const lastUserText = history[lastUserIdx].content;
    setHistory(trimmed);
    await send(targetMode || mode, lastUserText);
  };

  const startNewSession = () => {
    setActiveSessionId(null);
    setHistory([]);
    setInput('');
    setError('');
    setTotalCost({ usd: 0, pen: 0 });
    taRef.current?.focus();
  };

  const openSession = (s) => {
    setActiveSessionId(s.id);
    setHistory(s.messages || []);
    setError('');
  };

  const deleteSession = (e, id) => {
    e.stopPropagation();
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) startNewSession();
  };

  const exportLogs = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `armalo-ai-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') send();
  };

  const avgLatency = logs.length
    ? Math.round(logs.filter(l => l.status === 'OK').reduce((acc, l) => acc + (l.latencyMs || 0), 0) / Math.max(1, logs.filter(l => l.status === 'OK').length))
    : 0;

  return (
    <div className="flex flex-col h-[calc(100vh-1px)] w-full overflow-hidden">

      {/* Odoo-style Top Control Bar */}
      <div className="shrink-0 border-b border-brand-border bg-brand-panel px-4 md:px-6 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded bg-brand-accent/15 border border-brand-accent/40 flex items-center justify-center text-brand-accent shrink-0">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-faint">CRM / Ventas</span>
              <span className="text-brand-faint text-[10px]">/</span>
              <h1 className="font-display text-[16px] font-semibold text-brand-text tracking-tight">
                Agente IA & Cotizador Ármalo
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-brand-accent/40 bg-brand-accent/10 font-mono text-[10px] text-brand-accent">
                <Cpu size={10} /> {prettyModel(info?.model)}
              </span>
              {info && !info.configured && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-brand-red/40 bg-brand-red/10 font-mono text-[10px] text-brand-red">
                  <AlertTriangle size={10} /> Sin API Key
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded border border-brand-border bg-brand-surface p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                mode === 'chat' ? 'bg-brand-accent text-brand-bg font-semibold' : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              <MessageSquare size={11} /> Responder
            </button>
            <button
              type="button"
              onClick={() => setMode('quote')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                mode === 'quote' ? 'bg-brand-accent text-brand-bg font-semibold' : 'text-brand-muted hover:text-brand-text'
              }`}
            >
              <FileText size={11} /> Cotizar (n8n)
            </button>
          </div>

          <button
            type="button"
            onClick={startNewSession}
            disabled={loading}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-brand-border-md text-brand-muted hover:border-brand-text hover:text-brand-text font-mono text-[10px] uppercase tracking-[0.08em] transition-colors"
          >
            <Eraser size={11} /> Nuevo hilo
          </button>

          <button
            type="button"
            onClick={() => setRightOpen(v => !v)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-brand-border-md text-brand-muted hover:border-brand-accent hover:text-brand-accent font-mono text-[10px] uppercase tracking-[0.08em] transition-colors"
            title="Mostrar/ocultar panel de logs e historial"
          >
            {rightOpen ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}
            <span className="hidden sm:inline">Logs ({logs.length})</span>
          </button>
        </div>
      </div>

      {/* Main Odoo 2-Column Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">

        {/* LEFT COLUMN: Chatter Timeline + Smart Composer */}
        <div className="flex-1 flex flex-col min-w-0 bg-brand-surface/40">

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {history.length === 0 && !loading && (
              <div className="max-w-2xl mx-auto my-8 rounded-lg border border-brand-border bg-brand-panel p-6 text-center space-y-4">
                <div className="w-11 h-11 mx-auto rounded-lg bg-brand-accent/10 border border-brand-accent/30 flex items-center justify-center text-brand-accent">
                  <Bot size={22} />
                </div>
                <div>
                  <h2 className="font-display text-[17px] font-semibold text-brand-text">
                    Asistente de Ventas & Cotizador Ármalo Perú
                  </h2>
                  <p className="text-[13px] text-brand-muted mt-1 leading-relaxed">
                    Pega una conversación entera de WhatsApp o Instagram. La IA lee todo el catálogo (stock Lima + por encargo), calcula transferencia, tarjeta (+4.5%) y reserva 20%, y genera el mensaje listo para enviar.
                  </p>
                </div>
                <div className="flex gap-1.5 flex-wrap justify-center pt-1">
                  {EXAMPLES.map(ex => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setInput(ex)}
                      className="px-2.5 py-1 rounded border border-brand-border-md bg-brand-surface font-mono text-[10px] text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors text-left"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.map((msg, i) => {
              const isUser = msg.role === 'user';
              return (
                <div key={i} className={`max-w-3xl mx-auto rounded-lg border ${
                  isUser
                    ? 'border-brand-border bg-brand-panel'
                    : 'border-brand-accent/35 bg-brand-panel shadow-sm'
                }`}>
                  <div className="px-4 py-2 border-b border-brand-border/70 flex items-center justify-between gap-2 flex-wrap bg-brand-surface/50 rounded-t-lg">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded flex items-center justify-center border ${
                        isUser
                          ? 'border-brand-border-md text-brand-muted bg-brand-panel'
                          : 'border-brand-accent/40 text-brand-accent bg-brand-accent/10'
                      }`}>
                        {isUser ? <User size={12} /> : <Sparkles size={12} />}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-brand-text">
                        {isUser ? 'Cliente / Conversación' : msg.mode === 'quote' ? 'Cotización (n8n)' : 'Respuesta sugerida'}
                      </span>
                      {msg.ts && (
                        <span className="font-mono text-[10px] text-brand-faint">{fmtTime(msg.ts)}</span>
                      )}
                      {msg.latencyMs && (
                        <span className="inline-flex items-center gap-0.5 font-mono text-[10px] text-brand-accent">
                          <Zap size={10} /> {msg.latencyMs}ms
                        </span>
                      )}
                    </div>

                    {!isUser && msg.content && (
                      <div className="flex items-center gap-1.5">
                        {i === history.length - 1 && (
                          <button
                            type="button"
                            onClick={() => regenerateLast(msg.mode === 'quote' ? 'chat' : 'quote')}
                            disabled={loading}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-brand-border-md bg-brand-surface font-mono text-[10px] uppercase text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors"
                          >
                            <RefreshCcw size={10} /> {msg.mode === 'quote' ? 'Modo chat' : 'Pasar a cotización'}
                          </button>
                        )}
                        <CopyButton text={msg.content} label="Copiar WhatsApp" />
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-3">
                    <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed text-brand-text">
                      {msg.content}
                    </pre>

                    {!isUser && msg.recommended_products?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-brand-border/60 grid gap-2 sm:grid-cols-2">
                        {msg.recommended_products.map((p) => (
                          <div
                            key={p.id}
                            className="rounded border border-brand-border bg-brand-surface px-3 py-2.5 flex flex-col justify-between gap-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-[12px] font-semibold text-brand-text leading-snug">{p.name}</p>
                              <span className={`shrink-0 px-1.5 py-0.5 rounded font-mono text-[9px] uppercase border ${
                                p.stock > 0
                                  ? 'border-brand-accent/40 text-brand-accent bg-brand-accent/5'
                                  : 'border-yellow-500/40 text-yellow-500 bg-yellow-500/5'
                              }`}>
                                {p.stock > 0 ? `Stock: ${p.stock}` : 'Encargo 20%'}
                              </span>
                            </div>
                            <div className="font-mono text-[10px] text-brand-muted flex flex-wrap gap-x-3 gap-y-0.5">
                              <span>Transf: <strong className="text-brand-text">S/ {Math.round(p.effective_price).toLocaleString('es-PE')}</strong></span>
                              <span>Tarjeta: S/ {p.card_price.toLocaleString('es-PE')}</span>
                              {p.stock <= 0 && <span>20%: S/ {p.deposit_20.toLocaleString('es-PE')}</span>}
                            </div>
                            <div className="flex items-center gap-3 pt-1">
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[10px] text-brand-muted hover:text-brand-accent"
                              >
                                <ExternalLink size={10} /> Ver ficha
                              </a>
                              <Link
                                to="/admin/cotizar"
                                className="inline-flex items-center gap-1 font-mono text-[10px] text-brand-accent hover:underline"
                              >
                                <FileText size={10} /> Abrir Proforma →
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isUser && msg.meta && (
                      <div className="mt-2.5 pt-2 border-t border-brand-border/40 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[9.5px] text-brand-faint">
                        <span>catálogo: {msg.meta.catalog_size}/{msg.meta.catalog_total}</span>
                        <span>in: {msg.meta.usage?.input_tokens}t · out: {msg.meta.usage?.output_tokens}t</span>
                        {msg.meta.usage?.cache_read_input_tokens > 0 && (
                          <span className="text-brand-accent">cache hit: {msg.meta.usage.cache_read_input_tokens}t</span>
                        )}
                        {msg.meta.cost && (
                          <span className="text-brand-muted">S/ {msg.meta.cost.pen?.toFixed(4)} (${msg.meta.cost.usd?.toFixed(5)})</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="max-w-3xl mx-auto rounded-lg border border-brand-accent/30 bg-brand-panel px-4 py-3 flex items-center gap-3">
                <RefreshCcw size={15} className="animate-spin text-brand-accent shrink-0" />
                <span className="font-mono text-[11px] text-brand-muted">
                  {mode === 'quote' ? 'Consultando catálogo real y armando cotización…' : 'Analizando hilo y redactando respuesta…'}
                </span>
              </div>
            )}

            {error && (
              <div className="max-w-3xl mx-auto rounded-lg border border-brand-red/40 bg-brand-red/10 px-4 py-3 text-[13px] text-brand-red">
                {error}
              </div>
            )}
          </div>

          {/* Odoo-style Bottom Composer */}
          <div className="shrink-0 border-t border-brand-border bg-brand-panel px-4 md:px-6 py-3">
            <div className="max-w-3xl mx-auto space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={pasteConversation}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-brand-border-md bg-brand-surface font-mono text-[10px] uppercase text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors"
                  >
                    <ClipboardPaste size={11} /> Pegar chat
                  </button>
                  {history.length > 0 && QUICK_FOLLOWUPS.map(q => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => send(q.mode, q.prompt)}
                      disabled={loading}
                      className="px-2 py-1 rounded border border-brand-border bg-brand-surface font-mono text-[10px] text-brand-faint hover:border-brand-accent hover:text-brand-accent transition-colors"
                    >
                      + {q.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[10px] text-brand-faint">
                  ~{estTokens(input)} tokens · Ctrl+Enter
                </span>
              </div>

              <div className="rounded-lg border border-brand-border-md bg-brand-surface focus-within:border-brand-accent transition-colors overflow-hidden">
                <textarea
                  ref={taRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKey}
                  placeholder="Pega aquí un mensaje suelto o toda la conversación copiada de WhatsApp / Instagram…"
                  rows={3}
                  className="w-full bg-transparent px-3.5 py-2.5 text-[13.5px] text-brand-text placeholder:text-brand-faint focus:outline-none resize-y"
                />
                <div className="px-3 py-2 border-t border-brand-border/70 flex items-center justify-between gap-2 bg-brand-panel/60">
                  <span className="font-mono text-[10px] text-brand-faint">
                    {totalCost.usd > 0 ? `Sesión: S/ ${totalCost.pen.toFixed(4)}` : 'Caché 1h activo'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => send('quote')}
                      disabled={loading || !input.trim()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-brand-accent text-brand-accent font-medium text-[12px] disabled:opacity-40 hover:bg-brand-accent/10 transition-colors"
                    >
                      <FileText size={12} /> Cotizar directo
                    </button>
                    <button
                      type="button"
                      onClick={() => send()}
                      disabled={loading || !input.trim()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-brand-accent text-brand-bg font-semibold text-[12.5px] disabled:opacity-40 hover:opacity-90 transition-opacity"
                    >
                      {loading ? <RefreshCcw size={13} className="animate-spin" /> : <Send size={13} />}
                      {mode === 'quote' ? 'Generar cotización' : 'Enviar'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Odoo Activity / Execution Logs + Saved Sessions + Guardrails */}
        {rightOpen && (
          <aside className="hidden lg:flex w-[340px] shrink-0 border-l border-brand-border bg-brand-panel flex-col min-h-0">
            <div className="shrink-0 grid grid-cols-3 border-b border-brand-border bg-brand-surface/50">
              {[
                { id: 'logs', label: 'Logs', icon: Activity, count: logs.length },
                { id: 'sessions', label: 'Hilos', icon: History, count: sessions.length },
                { id: 'rules', label: 'Reglas', icon: ShieldCheck, count: null },
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRightTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] border-b-2 transition-colors ${
                    rightTab === t.id
                      ? 'border-brand-accent text-brand-accent font-semibold bg-brand-panel'
                      : 'border-transparent text-brand-faint hover:text-brand-text'
                  }`}
                >
                  <t.icon size={11} />
                  {t.label}
                  {t.count !== null && <span className="opacity-70">({t.count})</span>}
                </button>
              ))}
            </div>

            {rightTab === 'logs' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="shrink-0 px-3 py-2 border-b border-brand-border/70 flex items-center justify-between gap-2 bg-brand-surface/30">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-brand-muted">
                    <Clock size={11} className="text-brand-accent" />
                    <span>Prom: <strong className="text-brand-text">{avgLatency ? `${avgLatency}ms` : '—'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={exportLogs}
                      disabled={logs.length === 0}
                      className="p-1 rounded border border-brand-border text-brand-faint hover:text-brand-accent disabled:opacity-30"
                      title="Exportar logs JSON"
                    >
                      <Download size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogs([])}
                      disabled={logs.length === 0}
                      className="p-1 rounded border border-brand-border text-brand-faint hover:text-brand-red disabled:opacity-30"
                      title="Limpiar logs"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {logs.length === 0 ? (
                    <p className="text-center text-[12px] text-brand-faint py-10">
                      Sin ejecuciones registradas aún. Cada consulta mostrará latencia, tokens, caché y sets detectados.
                    </p>
                  ) : logs.map(log => {
                    const isExp = expandedLog === log.id;
                    return (
                      <div key={log.id} className="rounded border border-brand-border bg-brand-surface/60 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedLog(isExp ? null : log.id)}
                          className="w-full px-2.5 py-2 text-left flex items-center justify-between gap-2 hover:bg-brand-surface transition-colors"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isExp ? <ChevronDown size={11} className="text-brand-faint shrink-0" /> : <ChevronRight size={11} className="text-brand-faint shrink-0" />}
                            <span className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                              log.status === 'OK' ? 'bg-brand-accent/15 text-brand-accent' : 'bg-brand-red/15 text-brand-red'
                            }`}>
                              {log.status}
                            </span>
                            <span className="font-mono text-[9.5px] uppercase text-brand-muted">{log.mode}</span>
                            {log.cacheHit && (
                              <span className="px-1 rounded bg-emerald-500/15 text-emerald-500 font-mono text-[8.5px]">CACHE</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono text-[9.5px] text-brand-faint">
                            <span>{log.latencyMs}ms</span>
                            <span>{fmtTime(log.ts)}</span>
                          </div>
                        </button>
                        {isExp && (
                          <div className="px-3 py-2 border-t border-brand-border/60 font-mono text-[10px] text-brand-muted space-y-1 bg-brand-panel/60">
                            <p className="text-brand-text truncate" title={log.preview}>"{log.preview}"</p>
                            {log.status === 'OK' ? (
                              <>
                                <div>Modelo: {prettyModel(log.model)}</div>
                                <div>Tokens: in {log.inputTokens} · out {log.outputTokens} · cache {log.cacheRead}</div>
                                <div>Catálogo: {log.catalogSize} · Sets: {log.productsFound}</div>
                                <div>Costo: S/ {Number(log.costPen || 0).toFixed(4)}</div>
                              </>
                            ) : (
                              <div className="text-brand-red">Error: {log.error}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {rightTab === 'sessions' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {sessions.length === 0 ? (
                  <p className="text-center text-[12px] text-brand-faint py-10">
                    Tus conversaciones recientes se guardan automáticamente aquí.
                  </p>
                ) : sessions.map(s => (
                  <div
                    key={s.id}
                    onClick={() => openSession(s)}
                    className={`cursor-pointer rounded border px-3 py-2.5 flex items-start justify-between gap-2 transition-colors ${
                      activeSessionId === s.id
                        ? 'border-brand-accent bg-brand-accent/10'
                        : 'border-brand-border bg-brand-surface/50 hover:border-brand-border-md'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-brand-text truncate">{s.title}</p>
                      <p className="font-mono text-[9.5px] text-brand-faint mt-0.5">
                        {s.messages?.length || 0} msgs · {fmtTime(s.updatedAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => deleteSession(e, s.id)}
                      className="p-1 text-brand-faint hover:text-brand-red shrink-0"
                      title="Eliminar hilo"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {rightTab === 'rules' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
                {GUARDRAILS.map(g => (
                  <div key={g.title} className="rounded border border-brand-border bg-brand-surface/50 p-3">
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-brand-text">
                      <ShieldCheck size={13} className="text-brand-accent shrink-0" />
                      {g.title}
                    </div>
                    <p className="text-[11.5px] text-brand-muted mt-1 leading-snug">{g.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

export default AIAssistantPage;
