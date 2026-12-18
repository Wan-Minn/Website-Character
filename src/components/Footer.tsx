import { Link } from 'react-router-dom';
import { Github, Database } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#090d16] border-t border-white/10 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
            Champion Codex • Huyền Thoại
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Lưu trữ dữ liệu bằng JSON tĩnh, sẵn sàng đồng bộ GitHub & kết nối Backend REST API.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs">
          <Link
            to="/"
            className="hover:text-[#f0e6d2] transition-colors uppercase tracking-wider font-semibold"
          >
            Danh sách tướng
          </Link>
          <Link
            to="/collections"
            className="hover:text-[#f0e6d2] transition-colors uppercase tracking-wider font-semibold"
          >
            Bộ sưu tập
          </Link>
          <Link
            to="/universe"
            className="hover:text-[#f0e6d2] transition-colors uppercase tracking-wider font-semibold"
          >
            Vũ trụ
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 hover:text-[#0ac8b9] transition-colors uppercase tracking-wider font-semibold"
          >
            <Database className="w-3.5 h-3.5" />
            Quản trị JSON
          </Link>
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Github className="w-3.5 h-3.5" />
            JSON-Ready
          </span>
        </div>
      </div>
    </footer>
  );
}
