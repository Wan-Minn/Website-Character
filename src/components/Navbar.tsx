import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Shield, Swords, Menu, X } from 'lucide-react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#111111]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded bg-gradient-to-br from-[#c8aa6e] to-[#785a28] flex items-center justify-center shadow-md shadow-[#c8aa6e]/10 group-hover:scale-105 transition-transform">
              <Swords className="w-5 h-5 text-[#0a1428]" />
            </div>
            <div className="leading-none">
              <span className="block text-[10px] tracking-[0.25em] text-[#c8aa6e] font-semibold uppercase">
                Champion Codex
              </span>
              <span className="block text-sm font-extrabold tracking-wider text-white uppercase">
                Huyền Thoại
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#f0e6d2] border-[#c8aa6e]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                }`
              }
            >
              Tướng
            </NavLink>
            <NavLink
              to="/collections"
              className={({ isActive }) =>
                `px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#f0e6d2] border-[#c8aa6e]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                }`
              }
            >
              Bộ sưu tập
            </NavLink>
            <NavLink
              to="/universe"
              className={({ isActive }) =>
                `px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#f0e6d2] border-[#c8aa6e]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                }`
              }
            >
              Vũ trụ
            </NavLink>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#f0e6d2] border-[#c8aa6e]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                }`
              }
            >
              Quản trị JSON
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold tracking-wider uppercase transition-all shadow-sm"
          >
            <Shield className="w-3.5 h-3.5" />
            Trang Admin
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#141414] px-4 py-3 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider ${
                isActive ? 'bg-[#c8aa6e]/20 text-[#f0e6d2]' : 'text-slate-300'
              }`
            }
          >
            Danh sách tướng
          </NavLink>
          <NavLink
            to="/collections"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider ${
                isActive ? 'bg-[#c8aa6e]/20 text-[#f0e6d2]' : 'text-slate-300'
              }`
            }
          >
            Bộ sưu tập trang phục
          </NavLink>
          <NavLink
            to="/universe"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider ${
                isActive ? 'bg-[#c8aa6e]/20 text-[#f0e6d2]' : 'text-slate-300'
              }`
            }
          >
            Vũ trụ & Cốt truyện
          </NavLink>
          <NavLink
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider ${
                isActive ? 'bg-[#0bc6e3]/20 text-[#0bc6e3]' : 'text-slate-300'
              }`
            }
          >
            Trang Quản trị (CRUD)
          </NavLink>
        </div>
      )}
    </header>
  );
}
