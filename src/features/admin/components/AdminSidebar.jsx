import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  FileText,
  LogOut,
  Sparkles,
  LayoutGrid,
  Bot,
  Users,
  X,
} from 'lucide-react';
import { useMe, useLogout } from '../../auth/hooks/useAuth';
import logoUrl from '../../../assets/logo.svg';

const NAV_GROUPS = [
  {
    title: 'Catálogo',
    items: [
      { to: '/admin/productos', icon: Package, label: 'Productos' },
    ],
  },
  {
    title: 'Operaciones',
    items: [
      { to: '/admin/ordenes', icon: ShoppingBag, label: 'Órdenes' },
      { to: '/admin/clientes', icon: Users, label: 'Clientes' },
      { to: '/admin/cotizar', icon: FileText, label: 'Cotizar' },
    ],
  },
  {
    title: 'Automatización & IA',
    items: [
      { to: '/admin/asistente', icon: Sparkles, label: 'Asistente IA' },
      { to: '/admin/bot', icon: Bot, label: 'Bot WhatsApp' },
    ],
  },
];

const AdminSidebar = ({ onClose }) => {
  const { data: user } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();

  const initials = (user?.full_name || user?.username || 'A')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="flex h-full w-60 flex-col bg-brand-panel border-r border-brand-border select-none shrink-0">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-brand-border">
        <div className="flex items-center gap-2.5">
          <img src={logoUrl} alt="Ármalo Perú" width="76" height="29" className="block" />
          <div className="leading-tight">
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-faint block">
              Admin Console
            </span>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="md:hidden p-1.5 text-brand-muted hover:text-brand-text"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Grouped Nav */}
      <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-2.5 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-0.5">
            <p className="px-2.5 pb-1 font-mono text-[9px] tracking-[0.18em] uppercase text-brand-faint">
              {group.title}
            </p>
            {group.items.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-accent/[0.12] text-brand-accent border-l-2 border-brand-accent'
                      : 'text-brand-muted hover:bg-brand-surface hover:text-brand-text border-l-2 border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={15} strokeWidth={1.8} className="shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
              </NavLink>
            ))}
          </div>
        ))}

        {/* Storefront link */}
        <div className="pt-3 border-t border-brand-border space-y-0.5">
          <p className="px-2.5 pb-1 font-mono text-[9px] tracking-[0.18em] uppercase text-brand-faint">
            Tienda
          </p>
          <a
            href="/catalogo"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-brand-muted hover:bg-brand-surface hover:text-brand-text transition-colors"
          >
            <LayoutGrid size={15} strokeWidth={1.8} />
            Ver tienda pública
          </a>
        </div>
      </nav>

      {/* User footer */}
      <div className="flex items-center gap-2.5 border-t border-brand-border p-3">
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-brand-border-md">
          {user?.picture ? (
            <img
              src={user.picture}
              alt={user.full_name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-brand-surface font-mono text-[11px] font-semibold text-brand-text">
              {initials}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-[12px] font-medium text-brand-text">
            {user?.full_name || user?.username}
          </span>
          <span className="truncate text-[11px] text-brand-muted">{user?.email}</span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Cerrar sesión"
          className="rounded-lg p-1.5 text-brand-muted transition-colors hover:bg-brand-surface hover:text-brand-red"
        >
          <LogOut size={14} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
