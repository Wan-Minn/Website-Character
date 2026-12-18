import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Layers,
  LayoutGrid,
  Search,
  RotateCcw,
  Sparkles,
  ExternalLink,
  X,
  Gem,
} from 'lucide-react';
import { championService } from '../services/championService';
import {
  SKIN_RARITIES,
  type Champion,
  type ChampionSkin,
  type SkinCollection,
} from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';
import { RarityIcon, SkinRarityBadge } from '../components/SkinRarityBadge';

interface FlattenedSkinItem {
  skin: ChampionSkin;
  champion: Champion;
  collection: SkinCollection | null;
  rarity: string;
}

type ViewMode = 'grouped' | 'grid';

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [champions, setChampions] = useState<Champion[]>([]);
  const [collections, setCollections] = useState<SkinCollection[]>([]);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<ViewMode>(
    searchParams.get('view') === 'grid' ? 'grid' : 'grouped'
  );
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(
    searchParams.get('collection') || 'all'
  );
  const [selectedRarity, setSelectedRarity] = useState<string>(
    searchParams.get('rarity') || 'all'
  );
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<FlattenedSkinItem | null>(null);

  useEffect(() => {
    let active = true;
    championService
      .getDatabase()
      .then((db) => {
        if (active) {
          setChampions(db.champions);
          setCollections(db.collections);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync URL query params cleanly
  useEffect(() => {
    const next = new URLSearchParams();
    if (selectedCollectionId !== 'all') next.set('collection', selectedCollectionId);
    if (selectedRarity !== 'all') next.set('rarity', selectedRarity);
    if (viewMode === 'grid') next.set('view', 'grid');
    setSearchParams(next, { replace: true });
  }, [selectedCollectionId, selectedRarity, viewMode, setSearchParams]);

  const collectionMap = useMemo(() => {
    const map = new Map<string, SkinCollection>();
    for (const col of collections) {
      map.set(col.id, col);
    }
    return map;
  }, [collections]);

  const allSkins = useMemo<FlattenedSkinItem[]>(() => {
    const items: FlattenedSkinItem[] = [];
    for (const champ of champions) {
      for (const skin of champ.skins) {
        const col = skin.collectionId
          ? collectionMap.get(skin.collectionId) ?? null
          : null;
        items.push({
          skin,
          champion: champ,
          collection: col,
          rarity: skin.rarity || 'Thường',
        });
      }
    }
    return items;
  }, [champions, collectionMap]);

  const filteredSkins = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return allSkins.filter((item) => {
      const matchKeyword =
        !keyword ||
        item.skin.name.toLowerCase().includes(keyword) ||
        item.champion.name.toLowerCase().includes(keyword) ||
        (item.collection?.name.toLowerCase().includes(keyword) ?? false);

      const matchCollection =
        selectedCollectionId === 'all' ||
        (selectedCollectionId === 'standalone'
          ? !item.collection
          : item.collection?.id === selectedCollectionId);

      const matchRarity =
        selectedRarity === 'all' || item.rarity === selectedRarity;

      return matchKeyword && matchCollection && matchRarity;
    });
  }, [allSkins, search, selectedCollectionId, selectedRarity]);

  // Grouped by collection for "grouped" view
  const groupedSections = useMemo(() => {
    const sections: Array<{
      id: string;
      title: string;
      description: string;
      bannerUrl?: string;
      accentColor?: string;
      items: FlattenedSkinItem[];
    }> = [];

    for (const col of collections) {
      const items = filteredSkins.filter((i) => i.collection?.id === col.id);
      if (items.length > 0) {
        sections.push({
          id: col.id,
          title: col.name,
          description: col.description,
          bannerUrl: col.bannerUrl,
          accentColor: col.accentColor,
          items,
        });
      }
    }

    const standaloneItems = filteredSkins.filter((i) => !i.collection);
    if (standaloneItems.length > 0) {
      sections.push({
        id: 'standalone',
        title: 'Trang phục Độc lập & Mặc định',
        description:
          'Các trang phục nguyên bản hoặc chưa được xếp vào dòng vũ trụ riêng.',
        items: standaloneItems,
      });
    }

    return sections;
  }, [collections, filteredSkins]);

  // Stats per collection & per rarity
  const collectionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allSkins) {
      const key = item.collection?.id || 'standalone';
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [allSkins]);

  const rarityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of allSkins) {
      counts.set(item.rarity, (counts.get(item.rarity) ?? 0) + 1);
    }
    return counts;
  }, [allSkins]);

  const isFiltered =
    search.trim() !== '' ||
    selectedCollectionId !== 'all' ||
    selectedRarity !== 'all';

  const handleReset = () => {
    setSearch('');
    setSelectedCollectionId('all');
    setSelectedRarity('all');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] text-slate-100">
      {/* Hero Banner */}
      <section className="relative bg-[#060e1f] border-b border-[#c8aa6e]/30 py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,170,110,0.14),transparent_55%)] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#c8aa6e]">
              Vũ Trụ Trang Phục & Phân Cấp Hiếm
            </p>
            <h1 className="mt-1 text-4xl sm:text-5xl font-black italic uppercase tracking-tight text-white">
              BỘ SƯU TẬP
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Khám phá và sắp xếp các tướng theo từng{' '}
              <strong className="text-[#f0e6d2]">Dòng trang phục</strong> (Sứ
              Thanh Hoa, Vệ Binh Tinh Tú, Hắc Tinh, Huyết Nguyệt...) hoặc lọc
              theo <strong className="text-[#0ac8b9]">Cấp bậc trang phục</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#0a1428] border border-white/10 p-1 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grouped')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                viewMode === 'grouped'
                  ? 'bg-[#c8aa6e] text-[#0a1428]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Theo Dòng trang phục
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#c8aa6e] text-[#0a1428]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Lưới tất cả ({allSkins.length})
            </button>
          </div>
        </div>
      </section>

      {/* Collection Universe Quick Selector Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
            Chọn nhanh Dòng trang phục ({collections.length})
          </h2>
          {selectedCollectionId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCollectionId('all')}
              className="text-xs font-bold text-[#0ac8b9] hover:underline uppercase tracking-wider"
            >
              Xem tất cả dòng
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {collections.map((col) => {
            const active = selectedCollectionId === col.id;
            const count = collectionCounts.get(col.id) ?? 0;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() =>
                  setSelectedCollectionId(active ? 'all' : col.id)
                }
                className={`group relative aspect-[16/10] overflow-hidden border-2 text-left transition-all ${
                  active
                    ? 'border-[#c8aa6e] ring-2 ring-[#c8aa6e]/30 scale-[1.02]'
                    : 'border-white/10 hover:border-[#c8aa6e]/60 opacity-85 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={resolveAssetUrl(col.bannerUrl)}
                  alt={col.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060e1f] via-[#060e1f]/50 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-white leading-tight line-clamp-1">
                    {col.name}
                  </p>
                  <p className="text-[10px] font-semibold text-[#c8aa6e] mt-0.5">
                    {count} trang phục
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Rarity Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="bg-[#08101f] border border-white/10 p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên trang phục, tên tướng hoặc dòng..."
                className="w-full pl-10 pr-4 py-2 bg-[#060e1f] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#c8aa6e]"
              />
            </div>

            {/* Collection Dropdown + Reset + Counter */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedCollectionId}
                onChange={(e) => setSelectedCollectionId(e.target.value)}
                className="bg-[#060e1f] border border-slate-700 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-200 focus:outline-none focus:border-[#c8aa6e]"
                aria-label="Lọc theo dòng trang phục"
              >
                <option value="all">Tất cả dòng trang phục</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({collectionCounts.get(c.id) ?? 0})
                  </option>
                ))}
                <option value="standalone">
                  Độc lập / Mặc định ({collectionCounts.get('standalone') ?? 0})
                </option>
              </select>

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-600 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Xóa lọc
                </button>
              )}

              <span className="text-xs text-slate-400">
                Tìm thấy{' '}
                <strong className="text-white">{filteredSkins.length}</strong>{' '}
                trang phục
              </span>
            </div>
          </div>

          {/* Rarity Tier Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              <Gem className="w-3.5 h-3.5 text-[#c8aa6e]" />
              Cấp bậc:
            </span>
            <button
              type="button"
              onClick={() => setSelectedRarity('all')}
              className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                selectedRarity === 'all'
                  ? 'bg-[#c8aa6e] text-[#0a1428] border-[#c8aa6e]'
                  : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              Tất cả ({allSkins.length})
            </button>
            {SKIN_RARITIES.map((rarity) => {
              const count = rarityCounts.get(rarity) ?? 0;
              const active = selectedRarity === rarity;
              return (
                <button
                  key={rarity}
                  type="button"
                  onClick={() => setSelectedRarity(active ? 'all' : rarity)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                    active
                      ? 'bg-[#0bc6e3] text-[#0a1428] border-[#0bc6e3]'
                      : 'bg-[#060e1f] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <RarityIcon rarity={rarity} className="w-3.5 h-3.5" />
                  {rarity} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-video bg-[#08101f] animate-pulse border border-white/10"
              />
            ))}
          </div>
        ) : filteredSkins.length === 0 ? (
          <div className="border border-white/10 bg-[#08101f] p-12 text-center">
            <Sparkles className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
            <p className="text-base font-bold uppercase text-white">
              Không có trang phục phù hợp bộ lọc
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Bạn có thể xóa bộ lọc hoặc thêm trang phục mới cho dòng này trong
              trang Admin.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {isFiltered && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 bg-[#c8aa6e] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
                >
                  Đặt lại bộ lọc
                </button>
              )}
              <Link
                to="/admin?tab=collections"
                className="px-4 py-2 border border-[#c8aa6e]/50 text-[#f0e6d2] text-xs font-bold uppercase tracking-wider"
              >
                Quản lý Bộ sưu tập
              </Link>
            </div>
          </div>
        ) : viewMode === 'grouped' ? (
          <div className="space-y-12">
            {groupedSections.map((section) => (
              <div key={section.id} className="space-y-5">
                {/* Collection Header Banner */}
                <div className="relative overflow-hidden border border-[#c8aa6e]/30 bg-[#08101f] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {section.bannerUrl && (
                    <div className="absolute inset-0 opacity-20 pointer-events-none">
                      <SafeImage
                        src={resolveAssetUrl(section.bannerUrl)}
                        alt={section.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#08101f] via-[#08101f]/80 to-transparent" />
                    </div>
                  )}
                  <div className="relative z-10 max-w-2xl">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rotate-45 inline-block"
                        style={{
                          backgroundColor: section.accentColor || '#c8aa6e',
                        }}
                      />
                      <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">
                        {section.title}
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                      {section.description}
                    </p>
                  </div>

                  <div className="relative z-10 shrink-0 flex flex-wrap items-center gap-2.5">
                    <span className="inline-block px-3 py-1.5 bg-[#060e1f]/90 border border-[#c8aa6e]/40 text-xs font-bold uppercase tracking-wider text-[#f0e6d2]">
                      {section.items.length} trang phục
                    </span>
                    {section.id !== 'standalone' && (
                      <Link
                        to={`/universe/${encodeURIComponent(section.id)}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#c8aa6e] hover:bg-[#d8be86] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider transition-colors"
                      >
                        Đọc Cốt truyện & Phân cấp →
                      </Link>
                    )}
                  </div>
                </div>

                {/* Skins in this Collection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {section.items.map((item) => (
                    <SkinCollectionCard
                      key={`${item.champion.id}-${item.skin.id}`}
                      item={item}
                      onPreview={() => setPreviewItem(item)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSkins.map((item) => (
              <SkinCollectionCard
                key={`${item.champion.id}-${item.skin.id}`}
                item={item}
                onPreview={() => setPreviewItem(item)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Skin Detail Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#08101f] border border-[#c8aa6e]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video w-full bg-[#060e1f] relative">
              <SafeImage
                src={resolveAssetUrl(previewItem.skin.splashUrl)}
                alt={previewItem.skin.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="absolute top-3 right-3 p-2 bg-[#060e1f]/80 text-slate-200 hover:text-white border border-white/20"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <SkinRarityBadge rarity={previewItem.rarity} size="md" />
                  {previewItem.collection && (
                    <span className="px-2.5 py-1 bg-[#0a1428] border border-white/15 text-xs font-bold uppercase tracking-wider text-[#f0e6d2]">
                      Dòng: {previewItem.collection.name}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-black italic uppercase text-white">
                  {previewItem.skin.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tướng: <strong className="text-slate-200">{previewItem.champion.name}</strong> —{' '}
                  {previewItem.champion.title}
                </p>
              </div>

              <Link
                to={`/champions/${previewItem.champion.slug}?skin=${encodeURIComponent(previewItem.skin.id)}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider shrink-0"
              >
                Xem tướng {previewItem.champion.name}
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SkinCollectionCard({
  item,
  onPreview,
}: {
  item: FlattenedSkinItem;
  onPreview: () => void;
}) {
  return (
    <div className="group bg-[#08101f] border border-white/10 hover:border-[#c8aa6e]/70 overflow-hidden transition-all flex flex-col">
      <button
        type="button"
        onClick={onPreview}
        className="relative aspect-video w-full overflow-hidden bg-[#060e1f] text-left focus:outline-none"
      >
        <SafeImage
          src={resolveAssetUrl(
            item.skin.thumbnailUrl || item.skin.splashUrl
          )}
          alt={item.skin.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08101f] via-transparent to-transparent opacity-80" />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <SkinRarityBadge rarity={item.rarity} variant="icon" />
        </div>
        {item.collection && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#060e1f]/85 border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-wider text-[#f0e6d2]">
            {item.collection.name}
          </span>
        )}
      </button>

      <div className="p-4 flex items-center justify-between gap-3 flex-1">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onPreview}
            className="text-left font-extrabold italic uppercase text-sm text-white hover:text-[#c8aa6e] transition-colors truncate block w-full"
          >
            {item.skin.name}
          </button>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            {item.champion.name} • {item.champion.roles.join(' / ')}
          </p>
        </div>

        <Link
          to={`/champions/${item.champion.slug}?skin=${encodeURIComponent(item.skin.id)}`}
          className="shrink-0 px-2.5 py-1.5 bg-[#0a1428] hover:bg-[#c8aa6e] text-slate-200 hover:text-[#0a1428] border border-white/15 text-[10px] font-extrabold uppercase tracking-wider transition-colors"
        >
          Chi tiết
        </Link>
      </div>
    </div>
  );
}
