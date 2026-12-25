import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sparkles, Copy, Check, RefreshCcw, Eraser, Cpu, Send, User, Bot,
  ClipboardPaste, FileText, MessageSquare, ExternalLink,
} from 'lucide-react';
import { adminAiReply, adminAiInfo } from '../api';

const prettyModel = (id) => {
  if (!id) return '—';
  const m = id.match(/claude-(opus|sonnet|haiku)-(\d+)-(\d+)/i);
  if (!m) return id;
  const tier = m[1][0].toUpperCase() + m[1].slice(1);
  return `Claude ${tier} ${m[2]}.${m[3]}`;
};

const EXAMPLES = [
  '¿Me pasas tu catálogo de sets?',
  '¿Tienes sets de Darth Vader o naves de Star Wars?',
  'Busco un auto F1 o supercar de bloques para regalo, presupuesto S/ 250',
  'Cotízame 2 sets coleccionables con envío a Lima y pago con tarjeta',
  'Cliente: Hola, me interesa el casco de Vader, ¿tienen stock o es por encargo?',
];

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
      className="flex items-center gap-1.5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] border border-brand-border-md text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors"
    >
      {copied
        ? <><Check size={11} /> Copiado</>
        : <><Copy size={11} /> {label}</>}
    </button>
  );
};

const AIAssistantPage = () => {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('chat'); // 'chat' | 'quote'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalCost, setTotalCost] = useState({ usd: 0, pen: 0 });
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

  const send = async (overrideMode) => {
    const text = input.trim();
    const activeMode = overrideMode || mode;
    if (!text || loading) return;

    const newUserMsg = { role: 'user', content: text, mode: activeMode };
    const nextHistory = [...history, newUserMsg];
    setHistory(nextHistory);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const data = await adminAiReply({
        messages: nextHistory.map(({ role, content }) => ({ role, content })),
        mode: activeMode,
      });
      setHistory(h => [...h, {
        role: 'assistant',
        content: data.reply || '',
        mode: activeMode,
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
      }]);
      if (data.cost) {
        setTotalCost(prev => ({
          usd: +(prev.usd + (data.cost.usd || 0)).toFixed(6),
          pen: +(prev.pen + (data.cost.pen || 0)).toFixed(4),
        }));
      }
    } catch (e) {
      const detail = e?.response?.data?.detail || e?.message || 'Error desconocido';
      setError(detail);
      setHistory(h => h.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
      taRef.current?.focus();
    }
  };

  const resetChat = () => {
    setHistory([]);
    setInput('');
    setError('');
    setTotalCost({ usd: 0, pen: 0 });
    taRef.current?.focus();
  };

  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') send();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-1px)] p-4 md:p-6 max-w-5xl mx-auto w-full">

      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-4 flex-wrap shrink-0">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brand-faint mb-1">
            Administración · Agente de Ventas & Cotizador
          </p>
          <h1 className="font-display text-2xl font-semibold text-brand-text tracking-tight flex items-center gap-2 flex-wrap">
            <Sparkles size={20} className="text-brand-accent" />
            Asistente IA Ármalo Perú
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-brand-accent/40 bg-brand-accent/10 font-mono text-[10px] tracking-[0.08em] text-brand-accent normal-case"
              title={info?.model || 'cargando…'}
            >
              <Cpu size={11} strokeWidth={1.8} />
              {prettyModel(info?.model)}
              {info && !info.configured && (
                <span className="ml-1 text-brand-red">· sin API key</span>
              )}
            </span>
          </h1>
          <p className="text-[12px] text-brand-muted mt-1 max-w-2xl">
            Pega un mensaje o una <strong>conversación completa de WhatsApp / Instagram</strong>. La IA lee todo el catálogo (stock Lima + por encargo) y arma la respuesta o cotización lista para copiar y pegar.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {totalCost.usd > 0 && (
            <span className="font-mono text-[10px] text-brand-faint">
              costo: <span className="text-brand-accent">${totalCost.usd.toFixed(5)}</span>
              {' · '}
              <span>S/{totalCost.pen.toFixed(4)}</span>
            </span>
          )}
          <button
            type="button"
            onClick={resetChat}
            disabled={loading || history.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] border border-brand-border-md text-brand-faint hover:border-brand-text hover:text-brand-muted disabled:opacity-30 transition-colors"
          >
            <Eraser size={12} /> Nueva conversación
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="mb-3 flex items-center justify-between gap-2 flex-wrap shrink-0">
        <div className="inline-flex border border-brand-border bg-brand-panel p-0.5 gap-0.5">
          <button
            type="button"
            onClick={() => setMode('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              mode === 'chat'
                ? 'bg-brand-accent text-brand-bg font-semibold'
                : 'text-brand-muted hover:text-brand-text'
            }`}
          >
            <MessageSquare size={12} /> Responder WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setMode('quote')}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
              mode === 'quote'
                ? 'bg-brand-accent text-brand-bg font-semibold'
                : 'text-brand-muted hover:text-brand-text'
            }`}
          >
            <FileText size={12} /> Modo Cotizador (n8n)
          </button>
        </div>

        <button
          type="button"
          onClick={pasteConversation}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] border border-brand-border-md text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-colors"
        >
          <ClipboardPaste size={12} /> Pegar conversación del portapapeles
        </button>
      </div>

      {/* Chat area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto border border-brand-border bg-brand-panel p-4 mb-3 space-y-4"
      >
        {history.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-10">
            <Bot size={36} className="text-brand-faint" strokeWidth={1.4} />
            <p className="text-[13px] text-brand-muted max-w-md">
              Pega el chat completo del cliente o su último mensaje. Usa <strong>Modo Cotizador</strong> para calcular transferencia, tarjeta (+4.5%) y reserva 20% al instante.
            </p>
            <div className="flex gap-1.5 flex-wrap justify-center max-w-2xl mt-2">
              {EXAMPLES.map(ex => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setInput(ex)}
                  className="px-2.5 py-1 font-mono text-[10px] tracking-[0.04em] border border-brand-border-md text-brand-faint hover:border-brand-accent hover:text-brand-accent transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? '' : 'flex-row-reverse'}`}>
            <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center border ${
              msg.role === 'user'
                ? 'border-brand-border-md text-brand-muted bg-brand-surface'
                : 'border-brand-accent/40 text-brand-accent bg-brand-accent/10'
            }`}>
              {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-faint">
                  {msg.role === 'user'
                    ? 'Conversación / Cliente'
                    : msg.mode === 'quote' ? 'Cotización lista para WhatsApp' : 'Sugerencia para responder'}
                </span>
                {msg.role === 'assistant' && msg.content && <CopyButton text={msg.content} label="Copiar para WhatsApp" />}
              </div>
              <pre className={`whitespace-pre-wrap font-sans text-[14px] leading-relaxed px-3 py-2.5 border ${
                msg.role === 'user'
                  ? 'border-brand-border bg-brand-surface text-brand-muted'
                  : 'border-brand-accent/30 bg-brand-accent/[0.04] text-brand-text'
              }`}>
                {msg.content}
              </pre>

              {/* Recommended product cards with quick Proforma link */}
              {msg.role === 'assistant' && msg.recommended_products?.length > 0 && (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {msg.recommended_products.map((p) => (
                    <div
                      key={p.id}
                      className="border border-brand-border bg-brand-surface px-3 py-2 flex flex-col justify-between gap-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[12px] font-semibold text-brand-text leading-snug">{p.name}</p>
                        <span className={`shrink-0 px-1.5 py-0.5 font-mono text-[9px] uppercase border ${
                          p.stock > 0
                            ? 'border-brand-accent/40 text-brand-accent'
                            : 'border-yellow-500/40 text-yellow-500'
                        }`}>
                          {p.stock > 0 ? `Stock: ${p.stock}` : 'Encargo 20%'}
                        </span>
                      </div>
                      <div className="font-mono text-[10px] text-brand-muted flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>Transf: <strong className="text-brand-text">S/ {Math.round(p.effective_price).toLocaleString('es-PE')}</strong></span>
                        <span>Tarjeta: S/ {p.card_price.toLocaleString('es-PE')}</span>
                        {p.stock <= 0 && <span>20%: S/ {p.deposit_20.toLocaleString('es-PE')}</span>}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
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

              {msg.role === 'assistant' && msg.meta && (
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[9px] text-brand-faint">
                  <span>catálogo: {msg.meta.catalog_size}/{msg.meta.catalog_total}</span>
                  <span>in: {msg.meta.usage?.input_tokens}t</span>
                  <span>out: {msg.meta.usage?.output_tokens}t</span>
                  {msg.meta.usage?.cache_read_input_tokens > 0 && (
                    <span className="text-brand-accent">
                      cache hit: {msg.meta.usage.cache_read_input_tokens}t
                    </span>
                  )}
                  {msg.meta.cost && (
                    <span className="text-brand-muted">
                      · ${msg.meta.cost.usd?.toFixed(5)} · S/{msg.meta.cost.pen?.toFixed(4)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 flex-row-reverse">
            <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center border border-brand-accent/40 text-brand-accent bg-brand-accent/10">
              <RefreshCcw size={14} className="animate-spin" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-faint">
                {mode === 'quote' ? 'Armando cotización con precios reales…' : 'Analizando conversación…'}
              </span>
            </div>
          </div>
        )}

        {error && (
          <div className="border border-brand-red/40 bg-brand-red/10 px-3 py-2 text-[13px] text-brand-red">
            {error}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border border-brand-border bg-brand-panel shrink-0">
        <div className="px-4 py-2 border-b border-brand-border flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-faint">
            {history.length === 0 ? 'Pega la conversación o mensaje del cliente' : 'Siguiente mensaje del cliente'}
          </span>
          <span className="font-mono text-[10px] text-brand-faint">
            Ctrl/⌘ + Enter
          </span>
        </div>
        <textarea
          ref={taRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder="Pega aquí un mensaje suelto o toda la conversación copiada de WhatsApp / Instagram…"
          rows={4}
          className="w-full bg-transparent px-4 py-3 text-[14px] text-brand-text placeholder:text-brand-faint focus:outline-none resize-y"
        />
        <div className="px-4 py-2 border-t border-brand-border flex items-center justify-end gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => send('quote')}
            disabled={loading || !input.trim()}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-brand-accent text-brand-accent font-medium text-[12px] disabled:opacity-40 hover:bg-brand-accent/10 transition-colors"
          >
            <FileText size={13} /> Cotizar directo
          </button>
          <button
            type="button"
            onClick={() => send()}
            disabled={loading || !input.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-brand-accent text-brand-bg font-medium text-[13px] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {loading
              ? <><RefreshCcw size={14} className="animate-spin" /> Generando…</>
              : <><Send size={14} /> {mode === 'quote' ? 'Generar cotización' : 'Generar respuesta'}</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
