import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, MapPin, MessageCircle } from 'lucide-react';

const WA_URL = 'https://wa.me/51956787186';
const MAPS_URL = 'https://maps.google.com/?q=Av.+Prolongacion+Iquitos+2515,+Lince,+Lima';

const FooterLink = ({ to, href, children }) => {
  const style = {
    color: 'var(--color-muted)',
    textDecoration: 'none',
    fontSize: 13.5,
    lineHeight: 1.6,
    display: 'inline-block',
    transition: 'color 0.15s ease',
  };
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={style}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-muted)'; }}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      to={to}
      style={style}
      onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--color-muted)'; }}
    >
      {children}
    </Link>
  );
};

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--bg-panel)',
        borderTop: '1px solid var(--hairline)',
        color: 'var(--color-text)',
        marginTop: 'auto',
      }}
    >
      {/* Trust Strip */}
      <div style={{ borderBottom: '1px solid var(--hairline)', background: 'var(--surface-04)' }}>
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '20px clamp(16px, 3vw, 32px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          {[
            { icon: ShieldCheck, title: 'Garantía 48 horas', sub: 'Piezas faltantes o defectos de fábrica' },
            { icon: Truck, title: 'Stock 24–48h · Encargo 2–3 sem', sub: 'Recojo gratis en Lince o envíos a todo el Perú' },
            { icon: CreditCard, title: 'Pago seguro y bancarizado', sub: 'Transferencia, Yape (hasta S/ 500) o tarjeta' },
            { icon: MapPin, title: 'Empresa formal SUNAT', sub: 'Drop Hack S.A.C.S · RUC 20613999818' },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'var(--accent-tint-12)',
                  color: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.25 }}>
                  {title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 2 }}>
                  {sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '40px clamp(16px, 3vw, 32px) 32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 32,
        }}
      >
        <div>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 17,
                letterSpacing: '-0.02em',
                color: 'var(--accent)',
              }}
            >
              Ármalo Perú
            </span>
          </Link>
          <p style={{ fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.6, margin: '12px 0 16px', maxWidth: 280 }}>
            Sets armables coleccionables en caja sellada: Star Wars, autos a escala, F1, cascos y construcción de alta gama en Lima, Perú.
          </p>
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'var(--accent-tint-12)',
              color: 'var(--accent)',
              border: '1px solid var(--accent-tint-28)',
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <MessageCircle size={15} />
            Asesoría por WhatsApp
          </a>
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-faint)', margin: '0 0 12px' }}>
            Catálogo
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <FooterLink to="/catalogo">Todos los sets</FooterLink>
            <FooterLink to="/catalogo">Star Wars y Naves</FooterLink>
            <FooterLink to="/catalogo">Autos a Escala y F1</FooterLink>
            <FooterLink to="/catalogo">Sets por Encargo (20% reserva)</FooterLink>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-faint)', margin: '0 0 12px' }}>
            Atención al Cliente
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <FooterLink to="/garantia">Política de Garantía (48 horas)</FooterLink>
            <FooterLink to="/mis-pedidos">Mis Pedidos</FooterLink>
            <FooterLink to="/referidos">Programa de Referidos</FooterLink>
            <FooterLink href={MAPS_URL}>Punto de entrega · Lince, Lima</FooterLink>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-faint)', margin: '0 0 12px' }}>
            Pagos y Respaldo
          </h3>
          <p style={{ fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.6, margin: '0 0 12px' }}>
            Transferencia empresarial sin recargo, Yape hasta S/ 500 o tarjeta web (+3.5%). Boleta o factura SUNAT.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['Interbank', 'CCI', 'Yape ≤ S/500', 'Visa / MC', 'Boleta / Factura'].map((badge) => (
              <span
                key={badge}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '4px 9px',
                  borderRadius: 6,
                  background: 'var(--surface-06)',
                  border: '1px solid var(--hairline)',
                  color: 'var(--color-muted)',
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div style={{ borderTop: '1px solid var(--hairline)' }}>
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '16px clamp(16px, 3vw, 32px) 68px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 12,
            color: 'var(--color-faint)',
          }}
        >
          <span>© {new Date().getFullYear()} Ármalo Perú · Drop Hack S.A.C.S · RUC 20613999818 · Lima, Perú</span>
          <span>Av. Prolongación Iquitos 2515, Lince · Viernes todo el día y L–J 7–9pm</span>
        </div>
      </div>
    </footer>
  );
}
