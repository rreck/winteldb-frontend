import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Swords, GitCompare, Map, Grid3X3,
  Radio, Bug, ChevronLeft, ChevronRight,
  Bell, Search, Activity, Award, Layers, Target, Landmark
} from 'lucide-react';

const navGroups = [
  {
    label: 'WAR ROOM',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/feed', label: 'Intel Feed', icon: Radio },
      { path: '/fit', label: 'Deal Fit Engine', icon: Target },
    ],
  },
  {
    label: 'COMPETITORS',
    items: [
      { path: '/competitors', label: 'Competitor Grid', icon: Building2 },
      { path: '/battlecards', label: 'Battlecards', icon: Swords },
      { path: '/compare', label: 'Frame Visualizer', icon: GitCompare },
      { path: '/matrix', label: 'Spec Matrix', icon: Grid3X3 },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { path: '/map', label: 'Project Map', icon: Map },
      { path: '/brands', label: 'Our Brands', icon: Award },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { path: '/crawler', label: 'Crawler', icon: Bug },
    ],
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${collapsed ? 'w-[3.5rem]' : 'w-[14rem]'} flex-shrink-0 flex flex-col transition-all duration-200 ease-out`}
        style={{ background: '#111111', borderRight: '1px solid #2A2A2A' }}
      >
        {/* Logo */}
        <div className="h-14 flex items-center px-3 gap-2" style={{ borderBottom: '1px solid #2A2A2A' }}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7A6018 0%, #B8952A 100%)' }}
          >
            <Layers className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-[0.15em]" style={{ color: '#B8952A' }}>
                WINTELdb
              </span>
              <span className="text-[8px] tracking-[0.1em] uppercase" style={{ color: '#666666' }}>
                Cooritalia Intel
              </span>
            </div>
          )}
        </div>

        {/* Nav Groups */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-3">
              {!collapsed && (
                <div className="px-4 mb-1">
                  <span className="text-[9px] font-semibold tracking-[0.12em] uppercase" style={{ color: '#3A3A3A' }}>
                    {group.label}
                  </span>
                </div>
              )}
              {group.items.map((item) => {
                const active = location.pathname === item.path ||
                  (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="flex items-center gap-2.5 mx-2 my-0.5 rounded-md transition-all duration-150"
                    style={{
                      height: '2.125rem',
                      paddingLeft: collapsed ? '0.625rem' : '0.75rem',
                      paddingRight: '0.5rem',
                      background: active ? 'rgba(184, 149, 42, 0.1)' : 'transparent',
                      borderLeft: active ? '3px solid #B8952A' : '3px solid transparent',
                      color: active ? '#D4AF50' : '#666666',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                        e.currentTarget.style.color = '#999999';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#666666';
                      }
                    }}
                    title={item.label}
                  >
                    <item.icon className="w-[0.9rem] h-[0.9rem] flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-[0.875rem] font-medium truncate">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Status + collapse */}
        <div style={{ borderTop: '1px solid #2A2A2A' }}>
          {!collapsed && (
            <div className="px-3 py-2 flex items-center gap-2">
              <Activity className="w-3 h-3" style={{ color: '#4A8C5C' }} />
              <span className="text-[9px] font-medium tracking-wide" style={{ color: '#4A8C5C' }}>SYSTEM ONLINE</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full h-9 flex items-center justify-center transition-colors"
            style={{ color: '#666666' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#999999')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#666666')}
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header
          className="h-14 flex items-center justify-between px-6"
          style={{ background: '#111111', borderBottom: '1px solid #2A2A2A' }}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#666666' }} />
              <input
                type="text"
                placeholder="Search competitors, signals, products..."
                className="input-base pl-9 pr-4 py-1.5 w-72"
              />
            </div>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-[9px] font-mono uppercase tracking-[0.15em]" style={{ color: '#3A3A3A' }}>
              Cooritalia Competitive Intelligence
            </span>
            <button className="relative transition-colors" style={{ color: '#666666' }}>
              <Bell className="w-4 h-4" />
              <span
                className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
                style={{ background: '#B8952A' }}
              />
            </button>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7A6018 0%, #B8952A 100%)' }}
            >
              <Landmark className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6" style={{ background: '#0A0A0A' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
