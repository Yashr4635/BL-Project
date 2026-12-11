import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Play, X } from 'lucide-react';
import { FlowPilotLogo } from '../brand/FlowPilotLogo';
import { Button } from '../ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { setAuthenticated, switchOrganization, switchRole } = useAppStore();

  const enterLiveDemo = () => {
    switchOrganization('org_nexora');
    switchRole('org_admin');
    setAuthenticated(true);
    navigate('/app/dashboard');
  };

  const navLinks = [
    { to: '/product', label: 'Product' },
    { to: '/solutions', label: 'Solutions' },
    { to: '/#how-it-works', label: 'How It Works', isHash: true },
    { to: '/pricing', label: 'Pricing' },
    { to: '/#resources', label: 'Resources', isHash: true },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-pine">
      <header className="sticky top-0 z-40 border-b border-pine/10 bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" aria-label="FlowPilot AI Home">
            <FlowPilotLogo variant="dark" />
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive && !item.isHash
                      ? 'text-pine font-semibold underline decoration-teal-brand decoration-2 underline-offset-4'
                      : 'text-pine/80 hover:text-pine'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              to="/login"
              className="px-3 py-2 text-sm font-medium text-pine hover:text-pine-light"
            >
              Sign In
            </Link>
            <Button variant="outline" size="sm" onClick={enterLiveDemo}>
              <Play className="h-3.5 w-3.5 fill-pine" />
              Explore Live Demo
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
              Start Free Trial
            </Button>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-pine md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-pine/10 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-pine"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
                <Button variant="outline" onClick={enterLiveDemo}>
                  Explore Live Demo
                </Button>
                <Button variant="primary" onClick={() => navigate('/signup')}>
                  Start Free Trial
                </Button>
                <Link to="/login" className="py-1 text-center text-sm font-medium text-pine">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-pine/15 bg-pine text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-1">
              <FlowPilotLogo variant="light" />
              <p className="mt-3 text-xs leading-relaxed text-white/75">
                Every lead. Every handoff. Nothing falls through. Beyond CRM — one connected
                business operating platform from first conversation to final delivery.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-lime-brand">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-white/80">
                <li><Link to="/product" className="hover:text-white">Product &amp; Architecture</Link></li>
                <li><Link to="/solutions" className="hover:text-white">Industry Solutions</Link></li>
                <li><Link to="/pricing" className="hover:text-white">Plans &amp; Pricing</Link></li>
                <li><button type="button" onClick={enterLiveDemo} className="hover:text-white">Interactive Demo</button></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-lime-brand">
                Core Modules
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-white/80">
                <li><Link to="/product" className="hover:text-white">Revenue Leakage Radar</Link></li>
                <li><Link to="/product" className="hover:text-white">Intelligent Handoff Engine</Link></li>
                <li><Link to="/product" className="hover:text-white">AI Action Centre</Link></li>
                <li><Link to="/product" className="hover:text-white">Smart Workforce Allocation</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-lime-brand">
                Prototype Notice
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-white/75">
                Interactive commercial SaaS prototype featuring fictional tenants (Nexora Digital &amp;
                Kinetix Advisory) and simulated AI, email, and billing flows.
              </p>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
            <span>© 2026 FlowPilot AI. Conceptual SaaS Product Prototype.</span>
            <span>Starter ₹999/mo · Professional ₹2,999/mo · Enterprise ₹9,999/mo</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
