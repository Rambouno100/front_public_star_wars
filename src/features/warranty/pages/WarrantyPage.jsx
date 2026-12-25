import React from 'react';
import { Facebook, Instagram, MessageCircle, ShieldCheck } from 'lucide-react';

const Card = ({ children, danger = false }) => (
  <div
    style={{
      background: 'var(--bg-panel)',
      border: `1px solid ${danger ? 'rgba(220, 38, 38, 0.25)' : 'var(--hairline)'}`,
      borderRadius: 12,
      padding: 24,
      boxShadow: 'var(--shadow-card)',
    }}
  >
    {children}
  </div>
);

const CardTitle = ({ children, danger = false }) => (
  <h2
    style={{
      fontFamily: 'var(--font-display)',
      fontSize: 16,
      fontWeight: 700,
      color: danger ? 'var(--danger)' : 'var(--color-text)',
      margin: '0 0 16px',
      paddingBottom: 12,
      borderBottom: '1px solid var(--hairline)',
    }}
  >
    {children}
  </h2>
);

const Row = ({ icon, children }) => (
  <li style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13.5, color: 'var(--color-muted)', lineHeight: 1.55 }}>
    <span
      style={{
        flexShrink: 0,
        marginTop: 1,
        fontWeight: 700,
        color: icon === '✓' ? 'var(--accent)' : icon === '✗' ? 'var(--danger)' : 'var(--color-faint)',
      }}
    >
      {icon}
    </span>
    <span>{children}</span>
  </li>
);

const Step = ({ n, title, desc }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      background: 'var(--bg-ink)',
      border: '1px solid var(--hairline)',
      borderRadius: 10,
      padding: '12px 14px',
    }}
  >
    <span
      style={{
        flexShrink: 0,
        width: 26,
        height: 26,
        borderRadius: 999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--accent)',
        color: 'var(--on-accent)',
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {n}
    </span>
    <div>
      <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-text)', margin: 0 }}>{title}</p>
      <p style={{ fontSize: 12.5, color: 'var(--color-muted)', margin: '2px 0 0' }}>{desc}</p>
    </div>
  </div>
);

const ContactBtn = ({ href, icon: Icon, label, primary = false }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '10px 16px',
      borderRadius: 10,
      fontSize: 13,
      fontWeight: 600,
      textDecoration: 'none',
      background: primary ? 'var(--accent)' : 'var(--bg-ink)',
      color: primary ? 'var(--on-accent)' : 'var(--color-text)',
      border: primary ? '1px solid transparent' : '1px solid var(--hairline-strong)',
    }}
  >
    <Icon size={15} />
    {label}
  </a>
);

const WarrantyPage = () => (
  <div style={{ background: 'var(--bg-ink)', minHeight: '100vh' }}>
    <div
      style={{
        background: 'var(--bg-panel)',
        borderBottom: '1px solid var(--hairline)',
        padding: 'clamp(32px, 4.5vw, 52px) clamp(20px, 4vw, 48px) clamp(24px, 3.5vw, 36px)',
      }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 24, height: 2, background: 'var(--accent)' }} />
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent)' }}>
            Respaldo oficial Ármalo Perú · RUC 20613999818
          </span>
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: 'var(--color-text)',
            margin: '0 0 10px',
            lineHeight: 1.1,
          }}
        >
          Política de <span style={{ color: 'var(--accent)' }}>Garantía.</span>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--color-muted)', margin: 0, maxWidth: 640, lineHeight: 1.6 }}>
          Todos nuestros sets armables cuentan con garantía de 48 horas desde la entrega por piezas faltantes, defectos de fábrica o daños en tránsito.
        </p>
      </div>
    </div>

    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px clamp(20px, 4vw, 48px) 64px' }}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <CardTitle>¿Qué cubre esta garantía?</CardTitle>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Row icon="✓"><strong style={{ color: 'var(--color-text)' }}>Producto no conforme:</strong> el set entregado no coincide con el modelo publicado.</Row>
              <Row icon="✓"><strong style={{ color: 'var(--color-text)' }}>Defectos o piezas faltantes de fábrica:</strong> fallas de moldeo o bolsas incompletas de origen.</Row>
              <Row icon="✓"><strong style={{ color: 'var(--color-text)' }}>Daños en tránsito:</strong> daños atribuibles al envío coordinado por Ármalo Perú.</Row>
            </ul>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                background: 'var(--accent-tint-06)',
                border: '1px solid var(--accent-tint-25)',
                borderRadius: 10,
                padding: '12px 14px',
                fontSize: 13,
                color: 'var(--color-muted)',
              }}
            >
              <ShieldCheck size={18} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong style={{ color: 'var(--accent)' }}>Solución rápida:</strong> gestionamos reposición de piezas, reemplazo por unidad nueva o reembolso total.
              </span>
            </div>
          </Card>

          <Card danger>
            <CardTitle danger>¿Qué no cubre esta garantía?</CardTitle>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Row icon="✗">Daños estéticos menores en la caja exterior que no afecten las bolsas ni las piezas.</Row>
              <Row icon="✗">Pérdida de piezas posterior a la apertura o mal uso / caídas durante el armado.</Row>
              <Row icon="✗">Reclamos realizados después de las 48 horas desde la entrega o sin comprobante.</Row>
            </ul>
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <CardTitle>Requisitos y procedimiento</CardTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <Step n="1" title="Escríbenos dentro de las 48 horas" desc="Indícanos tu número de pedido y comprobante (boleta o factura SUNAT)." />
              <Step n="2" title="Envía foto o video breve" desc="Muestra la bolsa, pieza defectuosa o detalle del inconveniente." />
              <Step n="3" title="Resolución inmediata" desc="Coordinamos reposición de piezas, reemplazo en Lince o reembolso." />
            </div>

            <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 18 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', margin: '0 0 12px' }}>
                ¿Necesitas ayuda con tu set?
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <ContactBtn href="https://wa.me/51956787186" icon={MessageCircle} label="Soporte por WhatsApp" primary />
                <ContactBtn href="https://www.facebook.com/armaloperu" icon={Facebook} label="Facebook" />
                <ContactBtn href="https://www.instagram.com/armaloperu" icon={Instagram} label="Instagram" />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  </div>
);

export default WarrantyPage;
