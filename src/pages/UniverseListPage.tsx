import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Crown,
  Layers,
  Pencil,
  Search,
  Sparkles,
  Users,
  ArrowRight,
} from 'lucide-react';
import { championService } from '../services/championService';
import type { Champion, SkinCollection } from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';

export function UniverseListPage() {
  const [collections, setCollections] = useState<SkinCollection[]>([]);
  const [champions, setChampions] = useState<Champion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [onlyWithLore, setOnlyWithLore] = useState(false);

  useEffect(() => {
    let active = true;
    championService
      .getDatabase()
      .then((db) => {
        if (!active) return;
        setCollections(db.collections);
        setChampions(db.champions);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const skinCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const champ of champions) {
      for (const skin of champ.skins) {
        if (!skin.collectionId) continue;
        map.set(skin.collectionId, (map.get(skin.collectionId) ?? 0) + 1);
      }
    }
    return map;
  }, [champions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return collections.filter((col) => {
      const hasRichLore =
        (col.lore?.chapters.length ?? 0) > 0 ||
        (col.lore?.factions.length ?? 0) > 0 ||
        (col.lore?.characters.length ?? 0) > 0;

      if (onlyWithLore && !hasRichLore) return false;
      if (!q) return true;
      return (
        col.name.toLowerCase().includes(q) ||
        col.description.toLowerCase().includes(q) ||
        (col.lore?.tagline.toLowerCase().includes(q) ?? false) ||
        (col.lore?.eraName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [collections, search, onlyWithLore]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] text-slate-100">
      {/* Hero Banner */}
      <section className="relative bg-[#060e1f] border-b border-[#c8aa6e]/30 py-14 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(200,170,110,0.16),transparent_60%)] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#c8aa6e]">
              Thư Viện Thế Giới & Biên Niên Sử
            </p>
            <h1 className="mt-1 text-4xl sm:text-5xl font-black italic uppercase tracking-tight text-white">
              VŨ TRỤ TRANG PHỤC
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Mỗi dòng trang phục là một thế giới độc lập với lịch sử, phe phái,
              hệ thống phân cấp chức vị và số phận riêng của từng vị tướng.
            </p>
          </div>

          <Link
            to="/admin?tab=lore"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider shadow-lg self-start lg:self-auto"
          >
            <Pencil className="w-4 h-4" />
            Mở Lore Studio (Viết truyện)
          </Link>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-[#08101f] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm vũ trụ, kỷ nguyên hoặc dòng trang phục..."
              className="w-full pl-10 pr-4 py-2 bg-[#060e1f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#c8aa6e]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOnlyWithLore((p) => !p)}
              className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider border transition-colors ${
                onlyWithLore
                  ? 'bg-[#c8aa6e] text-[#0a1428] border-[#c8aa6e]'
                  : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              Đã xây dựng cốt truyện
            </button>
            <span className="text-xs text-slate-400">
              {filtered.length} / {collections.length} vũ trụ
            </span>
          </div>
        </div>
      </section>

      {/* Universe Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-80 bg-[#08101f] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-white/10 bg-[#08101f] p-12 text-center">
            <Sparkles className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
            <p className="text-base font-bold uppercase text-white">
              Chưa tìm thấy vũ trụ phù hợp
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Bạn có thể tạo dòng trang phục mới và viết cốt truyện trong Lore
              Studio.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((col) => {
              const lore = col.lore;
              const factionCount = lore?.factions.length ?? 0;
              const chapterCount = lore?.chapters.length ?? 0;
              const charCount = lore?.characters.length ?? 0;
              const skinCount = skinCounts.get(col.id) ?? 0;

              return (
                <article
                  key={col.id}
                  className="group bg-[#08101f] border border-white/10 hover:border-[#c8aa6e]/70 overflow-hidden flex flex-col transition-all shadow-xl"
                >
                  {/* Banner */}
                  <Link
                    to={`/universe/${col.slug}`}
                    className="relative aspect-[16/8] w-full overflow-hidden bg-[#060e1f] block"
                  >
                    <SafeImage
                      src={resolveAssetUrl(col.bannerUrl)}
                      alt={col.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08101f] via-[#08101f]/45 to-transparent" />

                    {lore?.eraName && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#060e1f]/85 border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0e6d2]">
                        {lore.eraName}
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rotate-45 inline-block"
                          style={{
                            backgroundColor: col.accentColor || '#c8aa6e',
                          }}
                        />
                        <h2 className="text-2xl sm:text-3xl font-black italic uppercase text-white tracking-tight">
                          {col.name}
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-[#c8aa6e] font-semibold mt-1 line-clamp-1">
                        {lore?.tagline || col.description}
                      </p>
                    </div>
                  </Link>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-5">
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {lore?.worldPremise || col.description}
                    </p>

                    {/* Metrics */}
                    <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10 text-center">
                      <div className="bg-[#060e1f] p-2 border border-white/5">
                        <Crown className="w-3.5 h-3.5 text-[#c8aa6e] mx-auto mb-1" />
                        <p className="text-sm font-black text-white">
                          {factionCount}
                        </p>
                        <p className="text-[10px] uppercase text-slate-400">
                          Phe phái
                        </p>
                      </div>
                      <div className="bg-[#060e1f] p-2 border border-white/5">
                        <Users className="w-3.5 h-3.5 text-[#0ac8b9] mx-auto mb-1" />
                        <p className="text-sm font-black text-white">
                          {charCount}
                        </p>
                        <p className="text-[10px] uppercase text-slate-400">
                          Chức vị
                        </p>
                      </div>
                      <div className="bg-[#060e1f] p-2 border border-white/5">
                        <BookOpen className="w-3.5 h-3.5 text-purple-300 mx-auto mb-1" />
                        <p className="text-sm font-black text-white">
                          {chapterCount}
                        </p>
                        <p className="text-[10px] uppercase text-slate-400">
                          Chương
                        </p>
                      </div>
                      <div className="bg-[#060e1f] p-2 border border-white/5">
                        <Layers className="w-3.5 h-3.5 text-sky-300 mx-auto mb-1" />
                        <p className="text-sm font-black text-white">
                          {skinCount}
                        </p>
                        <p className="text-[10px] uppercase text-slate-400">
                          Trang phục
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <Link
                        to={`/universe/${col.slug}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider transition-colors"
                      >
                        Đọc cốt truyện & Sơ đồ chức vị
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/admin?tab=lore&collection=${encodeURIComponent(col.id)}`}
                        className="px-3.5 py-2.5 bg-[#0a1428] hover:bg-slate-800 border border-white/15 text-slate-200 text-xs font-bold uppercase tracking-wider"
                        title="Chỉnh sửa trong Lore Studio"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
