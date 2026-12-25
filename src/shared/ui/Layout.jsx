import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import NavBar from './NavBar';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';

const ROUTE_TITLES = {
  '/': 'Ármalo Perú · Sets Armables Coleccionables en Lima',
  '/catalogo': 'Catálogo de Sets Armables · Ármalo Perú',
  '/garantia': 'Política de Garantía (48h) · Ármalo Perú',
  '/referidos': 'Referidos · Ármalo Perú',
  '/mis-pedidos': 'Mis Pedidos · Ármalo Perú',
  '/carrito': 'Carrito de Compras · Ármalo Perú',
  '/login': 'Iniciar Sesión · Ármalo Perú',
};

const Layout = ({ children }) => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    const title = ROUTE_TITLES[pathname]
      || (pathname.startsWith('/product/') ? 'Detalle del Set · Ármalo Perú'
      : pathname.startsWith('/admin') ? 'Panel Admin · Ármalo Perú'
      : 'Ármalo Perú · Sets Coleccionables');
    document.title = title;
  }, [pathname]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-ink)', color: 'var(--color-text)' }}>
      {!isAdmin && <NavBar />}
      <main style={{ flex: 1, background: 'var(--bg-ink)', color: 'var(--color-text)' }}>
        {children}
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppFloat />}
    </div>
  );
};

export default Layout;
