import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Providers } from './providers';
import { AppRouter } from './router';
import Layout from '../shared/ui/Layout';
import '../global.css';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App = () => (
  <BrowserRouter>
    <ScrollToTop />
    <Providers>
      <Layout>
        <AppRouter />
      </Layout>
    </Providers>
  </BrowserRouter>
);

export default App;
