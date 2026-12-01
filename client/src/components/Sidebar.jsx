import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import {
  LayoutDashboard,
  ShoppingBag,
  Star,
  User,
  Gauge,
  Package,
  MessageSquare,
  PieChart,
  ShieldCheck,
  AlertOctagon,
  Store,
  Cpu,
  ShieldAlert,
  Users,
  CheckCircle2,
  BarChart3,
  Bot,
  FileText,
  Menu,
  X
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  if (!user) return null;

  const role = user.role;

  const customerLinks = [
    { to: '/customer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/products', icon: ShoppingBag, label: 'Browse Products' },
    { to: '/customer/my-reviews', icon: Star, label: 'My Reviews' },
    { to: '/customer/profile', icon: User, label: 'My Profile' }
  ];

  const sellerLinks = [
    { to: '/seller/dashboard', icon: Gauge, label: 'Dashboard' },
    { to: '/seller/products', icon: Package, label: 'My Products' },
    { to: '/seller/reviews', icon: MessageSquare, label: 'Product Reviews' },
    { to: '/seller/analytics', icon: PieChart, label: 'Store Analytics' },
    { to: '/seller/credibility', icon: ShieldCheck, label: 'Credibility Score' },
    { to: '/seller/disputes', icon: AlertOctagon, label: 'Review Disputes' },
    { to: '/seller/profile', icon: Store, label: 'Seller Profile' }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: Cpu, label: 'Command Dashboard' },
    { to: '/admin/moderation', icon: ShieldAlert, label: 'Moderation Queue' },
    { to: '/admin/users', icon: Users, label: 'User Management' },
    { to: '/admin/sellers', icon: CheckCircle2, label: 'Seller Approvals' },
    { to: '/admin/products', icon: Package, label: 'Product Oversight' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Platform Analytics' },
    { to: '/admin/model-registry', icon: Bot, label: 'ML Model Registry' },
    { to: '/admin/audit-logs', icon: FileText, label: 'Audit Logs' }
  ];

  const links = role === 'admin' ? adminLinks : role === 'seller' ? sellerLinks : customerLinks;

  const renderNavItems = (onItemClick) => (
    <div className="space-y-1">
      {links.map((link) => {
        const IconComponent = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to.endsWith('dashboard')}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/20 text-white border-l-4 border-teal-400 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }
          >
            <IconComponent className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{link.label}</span>
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile Top Sub-bar with Drawer Trigger */}
      <div className="lg:hidden bg-secondary-900 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-400">{role} Workspace</span>
        </div>
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md bg-slate-800 text-slate-200 border border-slate-700"
        >
          <Menu className="w-3.5 h-3.5" /> Workspace Menu
        </button>
      </div>

      {/* Mobile Slide-over Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          ></div>
          <div className="fixed inset-y-0 left-0 w-72 bg-secondary-900 p-5 flex flex-col z-10 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div>
                <span className="text-xs uppercase font-bold text-teal-400 tracking-wider">{role} Menu</span>
                <div className="font-bold text-white text-sm truncate">{user.name}</div>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavItems(() => setMobileDrawerOpen(false))}
            </div>
            <div className="pt-4 border-t border-slate-800 text-xs text-slate-500">
              <div>ReviewShield AI v1.0</div>
              <div className="text-[11px] text-slate-600">IEEE Final Year Project</div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-secondary-900 border-r border-slate-800 text-slate-300 p-4 min-h-[calc(100vh-4rem)] flex-shrink-0">
        <div className="mb-5 px-2">
          <div className="text-[11px] uppercase font-bold text-teal-400 tracking-wider mb-1">
            {role} Workspace
          </div>
          <div className="font-semibold text-white text-sm truncate">{user.name}</div>
        </div>

        <nav className="flex-1 space-y-1">
          {renderNavItems()}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-800 px-2 text-xs text-slate-500">
          <div className="font-medium text-slate-400">ReviewShield AI v1.0</div>
          <div className="text-[11px] text-slate-600">IEEE Final Year Project</div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
