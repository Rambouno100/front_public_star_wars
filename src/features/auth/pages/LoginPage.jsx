import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGoogleLogin } from '../hooks/useAuth';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next') || '/';
  const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';
  const googleBtn = useRef(null);
  const [error, setError] = useState('');
  const { mutate: googleLogin, isPending } = useGoogleLogin();

  const callbackRef = useRef(null);
  callbackRef.current = (credential) => {
    setError('');
    googleLogin(credential, {
      onSuccess: () => navigate(nextPath, { replace: true }),
      onError: () => setError('No se pudo iniciar sesión. Intenta de nuevo.'),
    });
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const render = () => {
      if (!window.google?.accounts?.id || !googleBtn.current) return;
      window.__gsiAuthCallback = (resp) => {
        if (resp?.credential) callbackRef.current(resp.credential);
      };
      if (window.__gsiInitClientId !== GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp) => window.__gsiAuthCallback?.(resp),
        });
        window.__gsiInitClientId = GOOGLE_CLIENT_ID;
      }
      googleBtn.current.innerHTML = '';
      const btnWidth = Math.min(340, Math.max(240, googleBtn.current.offsetWidth || 320));
      window.google.accounts.id.renderButton(googleBtn.current, {
        theme: 'outline',
        size: 'large',
        width: btnWidth,
        text: 'signin_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      render();
      return;
    }

    const interval = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        window.clearInterval(interval);
        render();
      }
    }, 30);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div style={{
      minHeight: 'calc(100vh - 120px)',
      background: 'var(--bg-ink)',
      fontFamily: 'var(--font-body)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 20px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 420,
        background: 'var(--bg-panel)',
        border: '1px solid var(--hairline)',
        borderRadius: 16,
        padding: '32px 28px',
        boxShadow: 'var(--shadow-card)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 24, height: 2, background: 'var(--accent)' }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>
            Ármalo Perú · Acceso
          </span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.15, color: 'var(--color-text)', margin: '0 0 8px' }}>
          Bienvenido de vuelta.
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-muted)', margin: '0 0 28px', lineHeight: 1.6 }}>
          Ingresa con tu cuenta de Google para ver tus pedidos y seguimiento en tiempo real.
        </p>

        {error && (
          <div style={{ background: 'var(--bg-ink)', border: '1px solid var(--danger)', borderRadius: 10, padding: '12px 14px', marginBottom: 20 }}>
            <p style={{ fontSize: 13, color: 'var(--danger)', margin: 0 }}>{error}</p>
          </div>
        )}

        {!GOOGLE_CLIENT_ID ? (
          <div style={{ padding: '14px', background: '#fff3cd', border: '1px solid #ffc107', borderRadius: 10, fontSize: 13, color: '#856404' }}>
            Configura <code>REACT_APP_GOOGLE_CLIENT_ID</code> en tu <code>.env</code> para habilitar el login.
          </div>
        ) : (
          <div ref={googleBtn} style={{ width: '100%', minHeight: 44, display: 'flex', justifyContent: 'center', opacity: isPending ? 0.6 : 1, pointerEvents: isPending ? 'none' : 'auto' }} />
        )}

        <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--hairline)', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--color-muted)' }}>
          <div>✓ Drop Hack S.A.C.S · RUC 20613999818 · Boleta o factura SUNAT</div>
          <div>✓ Recojo gratis en Lince o envíos a todo el Perú · Garantía 48h</div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
