import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const WA = 'https://wa.me/51956787186';

const getContextualMessage = (pathname) => {
  if (pathname.startsWith('/product/')) {
    return 'Hola, estoy viendo un set en Ármalo Perú y necesito asesoría para pedirlo.';
  }
  if (pathname === '/catalogo' || pathname === '/') {
    return 'Hola, estoy viendo el catálogo de sets armables en Ármalo Perú y necesito una recomendación.';
  }
  if (pathname === '/garantia') {
    return 'Hola, tengo una consulta sobre la garantía de 48 horas en Ármalo Perú.';
  }
  return 'Hola, tengo una consulta sobre sus sets en Ármalo Perú.';
};

export const WhatsAppFloat = () => {
  const [hover, setHover] = useState(false);
  const isMobile = useMediaQuery('(max-width: 639px)');
  const { pathname } = useLocation();

  if (pathname.startsWith('/admin')) return null;
  if (isMobile && pathname.startsWith('/carrito')) return null;

  const isProductDetail = pathname.startsWith('/product/');
  const encodedMsg = encodeURIComponent(getContextualMessage(pathname));

  const sharedStyle = {
    position: 'fixed',
    zIndex: 940,
    background: '#25D366',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    textDecoration: 'none',
  };

  const deviceStyle = isMobile
    ? {
        bottom: isProductDetail
          ? 'calc(92px + env(safe-area-inset-bottom))'
          : 'calc(16px + env(safe-area-inset-bottom) + var(--sticky-cta-offset, 0px))',
        right: 16,
        width: 48,
        height: 48,
        borderRadius: '50%',
        boxShadow: '0 4px 14px rgba(0,0,0,0.22)',
        transform: hover ? 'scale(1.06)' : 'scale(1)',
        transition: 'bottom 0.2s ease, transform 0.2s cubic-bezier(0.22,1,0.36,1), box-shadow 0.2s',
      }
    : {
        bottom: 24,
        right: 24,
        height: 48,
        padding: '0 18px 0 14px',
        gap: 8,
        borderRadius: 9999,
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: '0.01em',
        boxShadow: hover
          ? '0 8px 24px rgba(37,211,102,0.38)'
          : '0 4px 16px rgba(0,0,0,0.24)',
        transform: hover ? 'scale(1.04)' : 'scale(1)',
        transition: 'transform 0.2s cubic-bezier(0.22,1,0.36,1), box-shadow 0.2s ease',
      };

  const iconSize = isMobile ? 24 : 20;

  return (
    <a
      href={`${WA}?text=${encodedMsg}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear por WhatsApp"
      title="Chatear por WhatsApp"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ ...sharedStyle, ...deviceStyle }}
    >
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.767.967-.94 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
      </svg>
      {!isMobile && <span>¿Te asesoramos?</span>}
    </a>
  );
};

export default WhatsAppFloat;
