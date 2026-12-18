import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crown,
  ExternalLink,
  Layers,
  Pencil,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { championService } from '../services/championService';
import type {
  Champion,
  ChampionSkin,
  SkinCollection,
  UniverseCharacterEntry,
  UniverseFaction,
  UniverseFactionRank,
} from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';
import { SkinRarityBadge } from '../components/SkinRarityBadge';
import { FactionEmblem } from '../components/FactionEmblem';

interface ResolvedCharacterCard {
  entry: UniverseCharacterEntry;
  champion: Champion | null;
  skin: ChampionSkin | null;
  faction: UniverseFaction | null;
  rank: UniverseFactionRank | null;
}

export function UniverseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [collection, setCollection] = useState<SkinCollection | null>(null);
  const [champions, setChampions] = useState<Champion[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedFactionId, setSelectedFactionId] = useState<string | null>(
    null
  );
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [selectedCharModal, setSelectedCharModal] =
    useState<ResolvedCharacterCard | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedFactionId(null);
    setActiveChapterIdx(0);
    setSelectedCharModal(null);

    if (!slug) {
      setCollection(null);
      setLoading(false);
      return;
    }

    championService
      .getDatabase()
      .then((db) => {
        if (!active) return;
        const found =
          db.collections.find((c) => c.slug === slug || c.id === slug) ?? null;
        setCollection(found);
        setChampions(db.champions);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setCollection(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const championMap = useMemo(() => {
    const map = new Map<string, Champion>();
    for (const c of champions) {
      map.set(c.id, c);
    }
    return map;
  }, [champions]);

  const collectionSkins = useMemo(() => {
    if (!collection) return [];
    const list: Array<{ champion: Champion; skin: ChampionSkin }> = [];
    for (const champ of champions) {
      for (const skin of champ.skins) {
        if (skin.collectionId === collection.id) {
          list.push({ champion: champ, skin });
        }
      }
    }
    return list;
  }, [champions, collection]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#c8aa6e] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#c8aa6e] font-bold">
            Đang mở biên niên sử vũ trụ...
          </p>
        </div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] flex items-center justify-center px-4">
        <div className="max-w-md w-full border border-[#c8aa6e]/30 bg-[#060e1f] p-8 text-center">
          <h1 className="text-2xl font-black italic uppercase text-white">
            Không tìm thấy vũ trụ
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Dòng trang phục bạn tìm kiếm không tồn tại trong dữ liệu JSON.
          </p>
          <Link
            to="/universe"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#c8aa6e] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Vũ trụ trang phục
          </Link>
        </div>
      </div>
    );
  }

  const lore = collection.lore;
  const factions = lore?.factions ?? [];
  const chapters = [...(lore?.chapters ?? [])].sort(
    (a, b) => a.order - b.order
  );
  const characters = lore?.characters ?? [];
  const activeChapter = chapters[activeChapterIdx] ?? null;

  const visibleFactions = selectedFactionId
    ? factions.filter((f) => f.id === selectedFactionId)
    : [];

  const resolveCard = (entry: UniverseCharacterEntry): ResolvedCharacterCard => {
    const champion = championMap.get(entry.championId) ?? null;
    const skin =
      champion?.skins.find((s) => s.id === entry.skinId) ??
      champion?.skins.find((s) => s.collectionId === collection.id) ??
      null;
    const faction = factions.find((f) => f.id === entry.factionId) ?? null;
    const rank = faction?.ranks.find((r) => r.id === entry.rankId) ?? null;
    return { entry, champion, skin, faction, rank };
  };

  return (
    <div className="bg-[#0a1428] text-slate-100">
      {/* SECTION 1: UNIVERSE HERO */}
      <section className="relative min-h-[500px] flex items-center overflow-hidden bg-[#060e1f] border-b border-[#c8aa6e]/30">
        <div className="absolute inset-0">
          <SafeImage
            src={resolveAssetUrl(collection.bannerUrl)}
            alt={collection.name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060e1f] via-[#060e1f]/88 to-[#060e1f]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1428] via-transparent to-[#060e1f]/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <Link
              to="/universe"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-300 hover:text-[#c8aa6e] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Tất cả Vũ trụ
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={`/collections?collection=${encodeURIComponent(collection.id)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/20 bg-[#0a1428]/80 hover:border-[#c8aa6e] text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-[#c8aa6e]" />
                Xem trang phục dòng này
              </Link>
              <Link
                to={`/admin?tab=lore&collection=${encodeURIComponent(collection.id)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Điều chỉnh trong Lore Studio
              </Link>
            </div>
          </div>

          <div className="max-w-3xl">
            {lore?.eraName && (
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#c8aa6e]">
                {lore.eraName}
              </p>
            )}
            <h1 className="mt-1 text-4xl sm:text-6xl font-black italic uppercase tracking-tight text-white">
              {collection.name}
            </h1>
            <p className="mt-2 text-base sm:text-lg font-bold italic text-[#f0e6d2]">
              {lore?.tagline || collection.description}
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-200/90 leading-relaxed">
              {lore?.worldPremise || collection.description}
            </p>

            {/* World Metadata Strip */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-[#c8aa6e]/40 bg-[#0a1428]/80 backdrop-blur-sm px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Nguồn sức mạnh / Quy luật
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#f0e6d2] mt-1">
                  {lore?.powerSystem || 'Chưa thiết lập'}
                </p>
              </div>
              <div className="border border-[#c8aa6e]/40 bg-[#0a1428]/80 backdrop-blur-sm px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Phe phái & Chức vị
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#0ac8b9] mt-1">
                  {factions.length} phe phái • {characters.length} nhân vật
                </p>
              </div>
              <div className="border border-[#c8aa6e]/40 bg-[#0a1428]/80 backdrop-blur-sm px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Biên niên sử
                </p>
                <p className="text-xs sm:text-sm font-bold text-purple-300 mt-1">
                  {chapters.length} chương truyện
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: PHE PHÁI & SƠ ĐỒ PHÂN CẤP CHỨC VỊ */}
      <section className="py-14 sm:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
                Cơ cấu tổ chức & Quyền lực
              </p>
              <h2 className="mt-1 text-3xl sm:text-4xl font-black italic uppercase text-white">
                PHE PHÁI & PHÂN CẤP CHỨC VỊ
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
                {selectedFactionId
                  ? 'Đang xem thông tin chi tiết phe phái. Chọn biểu tượng khác để chuyển nhanh hoặc thu gọn.'
                  : 'Chọn vào biểu tượng (logo) của một phe phái để mở thông tin chi tiết và sơ đồ chức vị.'}
              </p>
            </div>

            {selectedFactionId && (
              <button
                type="button"
                onClick={() => setSelectedFactionId(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#08101f] hover:bg-[#0d1930] border border-[#c8aa6e]/50 text-[#f0e6d2] text-xs font-bold uppercase tracking-wider self-start md:self-auto transition-colors"
              >
                <ChevronUp className="w-4 h-4 text-[#c8aa6e]" />
                Thu gọn về biểu tượng
              </button>
            )}
          </div>

          {factions.length === 0 ? (
            <div className="border border-white/10 bg-[#08101f] p-10 text-center">
              <Crown className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
              <p className="text-base font-bold uppercase text-white">
                Chưa có phe phái & phân cấp chức vị cho dòng này
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Vào Lore Studio để tạo phe phái, thêm các tầng chức vị và phân
                bổ tướng vào từng vị trí.
              </p>
              <Link
                to={`/admin?tab=lore&collection=${encodeURIComponent(collection.id)}`}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#0bc6e3] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
              >
                <Pencil className="w-4 h-4" />
                Thiết lập ngay trong Lore Studio
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* FACTION EMBLEM SELECTOR: Large showcase before click, compact switcher dock after click */}
              {!selectedFactionId ? (
                <div
                  className={`grid gap-6 ${
                    factions.length === 1
                      ? 'grid-cols-1 max-w-md mx-auto'
                      : factions.length === 2
                        ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {factions.map((fac) => {
                    const memberCount = characters.filter(
                      (c) => c.factionId === fac.id
                    ).length;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => setSelectedFactionId(fac.id)}
                        className="group relative bg-[#08101f] border border-white/10 hover:border-[#c8aa6e] p-7 flex flex-col items-center text-center transition-all duration-300 shadow-xl hover:-translate-y-1 overflow-hidden"
                      >
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                          style={{
                            background: `radial-gradient(circle at center, ${fac.color || '#c8aa6e'}1f 0%, transparent 70%)`,
                          }}
                        />
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="group-hover:scale-110 transition-transform duration-300">
                            <FactionEmblem
                              name={fac.name}
                              logoUrl={fac.logoUrl}
                              color={fac.color}
                              size="lg"
                            />
                          </div>
                          <h3 className="mt-5 text-xl font-black italic uppercase text-white group-hover:text-[#f0e6d2] transition-colors">
                            {fac.name}
                          </h3>
                          {fac.motto && (
                            <p className="mt-1.5 text-xs italic text-[#c8aa6e]/90 line-clamp-1">
                              &ldquo;{fac.motto}&rdquo;
                            </p>
                          )}
                          <div className="mt-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <span className="px-2.5 py-0.5 bg-[#060e1f] border border-white/10">
                              {fac.ranks.length} chức vị
                            </span>
                            <span className="px-2.5 py-0.5 bg-[#060e1f] border border-white/10">
                              {memberCount} nhân vật
                            </span>
                          </div>
                          <span className="mt-5 inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#0a1428] group-hover:bg-[#c8aa6e] text-[#c8aa6e] group-hover:text-[#0a1428] border border-[#c8aa6e]/40 text-[11px] font-extrabold uppercase tracking-wider transition-colors">
                            Xem chi tiết phe phái →
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3 p-3 bg-[#08101f] border border-white/10">
                  {factions.map((fac) => {
                    const isActive = fac.id === selectedFactionId;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() =>
                          setSelectedFactionId(isActive ? null : fac.id)
                        }
                        className={`inline-flex items-center gap-3 px-3.5 py-2 border transition-all text-left ${
                          isActive
                            ? 'bg-[#0d1930] border-[#c8aa6e] shadow-md'
                            : 'bg-[#060e1f] border-white/10 opacity-70 hover:opacity-100 hover:border-white/30'
                        }`}
                      >
                        <FactionEmblem
                          name={fac.name}
                          logoUrl={fac.logoUrl}
                          color={fac.color}
                          size="sm"
                          active={isActive}
                        />
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-wider text-white">
                            {fac.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {fac.ranks.length} chức vị
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* EXPANDED FACTION DETAILS & RANK HIERARCHY */}
              {visibleFactions.length > 0 && (
                <div className="space-y-10">
              {visibleFactions.map((faction) => {
                const sortedRanks = [...faction.ranks].sort(
                  (a, b) => a.level - b.level
                );
                const rankById = new Map(sortedRanks.map((r) => [r.id, r]));

                const getValidParents = (rank: UniverseFactionRank) =>
                  (rank.parentRankIds ?? [])
                    .map((pid) => rankById.get(pid))
                    .filter(
                      (p): p is UniverseFactionRank =>
                        p !== undefined && p.level < rank.level
                    );

                // Ranks with exactly 1 parent render nested under that parent's branch
                const branchChildrenMap = new Map<string, UniverseFactionRank[]>();
                const sharedRanks: UniverseFactionRank[] = [];

                for (const rank of sortedRanks) {
                  const parents = getValidParents(rank);
                  if (parents.length === 1) {
                    const pid = parents[0].id;
                    const list = branchChildrenMap.get(pid) ?? [];
                    list.push(rank);
                    branchChildrenMap.set(pid, list);
                  } else {
                    sharedRanks.push(rank);
                  }
                }

                const groupByLevel = (list: UniverseFactionRank[]) => {
                  const groups: Array<{
                    level: number;
                    ranks: UniverseFactionRank[];
                  }> = [];
                  for (const r of list) {
                    const last = groups[groups.length - 1];
                    if (last && last.level === r.level) {
                      last.ranks.push(r);
                    } else {
                      groups.push({ level: r.level, ranks: [r] });
                    }
                  }
                  return groups;
                };

                const sharedLevelGroups = groupByLevel(sharedRanks);

                const renderRankBranch = (
                  rank: UniverseFactionRank,
                  isCompact: boolean,
                  depth = 0
                ): JSX.Element => {
                  const assigned = characters
                    .filter(
                      (ch) =>
                        ch.factionId === faction.id && ch.rankId === rank.id
                    )
                    .map(resolveCard);

                  const parents = getValidParents(rank);
                  const branchChildren = branchChildrenMap.get(rank.id) ?? [];
                  const branchChildGroups = groupByLevel(branchChildren);

                  return (
                    <div key={rank.id} className="flex flex-col">
                      <div
                        className={`border bg-[#060e1f]/90 p-4 sm:p-5 flex flex-col ${
                          depth > 0
                            ? 'border-[#0bc6e3]/35'
                            : 'border-white/10'
                        }`}
                      >
                        {/* Rank Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="shrink-0 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#0a1428]"
                              style={{
                                backgroundColor: rank.badgeColor || '#c8aa6e',
                              }}
                            >
                              Cấp {rank.level}
                            </span>
                            <h4 className="text-base sm:text-lg font-extrabold uppercase tracking-wide text-white truncate">
                              {rank.title}
                            </h4>
                          </div>
                          {rank.description && (
                            <p className="text-xs text-slate-400">
                              {rank.description}
                            </p>
                          )}
                        </div>

                        {/* Parent Scope Tag */}
                        {parents.length === 1 && (
                          <div className="mt-2.5">
                            <span className="inline-block px-2 py-0.5 bg-[#0bc6e3]/10 border border-[#0bc6e3]/35 text-[10px] font-bold uppercase tracking-wider text-[#0bc6e3]">
                              Nhánh riêng dưới: {parents[0].title}
                            </span>
                          </div>
                        )}
                        {parents.length > 1 && (
                          <div className="mt-2.5">
                            <span className="inline-block px-2 py-0.5 bg-purple-500/10 border border-purple-400/35 text-[10px] font-bold uppercase tracking-wider text-purple-200">
                              Trực thuộc:{' '}
                              {parents.map((p) => p.title).join(' & ')}
                            </span>
                          </div>
                        )}

                        {/* Assigned Members */}
                        {assigned.length === 0 ? (
                          <div className="py-5 text-center text-xs text-slate-500 italic my-auto">
                            Chưa có tướng nào được bổ nhiệm vào chức vị này.
                          </div>
                        ) : (
                          <div
                            className={`mt-4 grid gap-4 ${
                              isCompact
                                ? 'grid-cols-1 xl:grid-cols-2'
                                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                            }`}
                          >
                            {assigned.map((card) => {
                              const imgUrl =
                                card.skin?.thumbnailUrl ||
                                card.skin?.splashUrl ||
                                card.champion?.portraitUrl ||
                                '';
                              return (
                                <button
                                  key={card.entry.id}
                                  type="button"
                                  onClick={() => setSelectedCharModal(card)}
                                  className="group text-left bg-[#0a1428] border border-white/10 hover:border-[#c8aa6e] overflow-hidden transition-all flex flex-col shadow-md"
                                >
                                  <div className="relative aspect-[16/9] w-full bg-[#050b16] overflow-hidden">
                                    <SafeImage
                                      src={resolveAssetUrl(imgUrl)}
                                      alt={
                                        card.champion?.name ||
                                        card.entry.universeTitle
                                      }
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1428] via-transparent to-transparent" />
                                    {card.skin?.rarity && (
                                      <div className="absolute top-2 left-2">
                                        <SkinRarityBadge
                                          rarity={card.skin.rarity}
                                          variant="icon"
                                        />
                                      </div>
                                    )}
                                    <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-[#060e1f]/85 border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-wider text-[#f0e6d2]">
                                      Đọc tiểu sử →
                                    </span>
                                  </div>

                                  <div className="p-3.5 space-y-1">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#c8aa6e] truncate">
                                      {card.entry.universeTitle}
                                    </p>
                                    <h5 className="text-base font-black italic uppercase text-white group-hover:text-[#0ac8b9] transition-colors">
                                      {card.champion?.name ||
                                        card.entry.championId}
                                    </h5>
                                    {card.entry.roleSummary && (
                                      <p className="text-xs text-slate-400 line-clamp-2">
                                        {card.entry.roleSummary}
                                      </p>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Nested Branch Children belonging exclusively to this rank */}
                      {branchChildGroups.length > 0 && (
                        <div className="pl-3 sm:pl-6 border-l-2 border-[#0bc6e3]/40 ml-4 sm:ml-6 mt-3 space-y-4">
                          {branchChildGroups.map((subGroup) => {
                            const subCols =
                              subGroup.ranks.length === 1
                                ? 'grid-cols-1'
                                : 'grid-cols-1 md:grid-cols-2';
                            return (
                              <div
                                key={`${rank.id}-sub-${subGroup.level}`}
                                className="space-y-2"
                              >
                                {subGroup.ranks.length > 1 && (
                                  <span className="inline-block px-2 py-0.5 bg-[#0a1428] border border-[#0bc6e3]/40 text-[10px] font-bold uppercase tracking-wider text-[#0bc6e3]">
                                    Đồng cấp nhánh • Cấp {subGroup.level}
                                  </span>
                                )}
                                <div className={`grid ${subCols} gap-3`}>
                                  {subGroup.ranks.map((child) =>
                                    renderRankBranch(child, true, depth + 1)
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                };

                return (
                  <div
                    key={faction.id}
                    className="bg-[#08101f] border border-[#c8aa6e]/30 overflow-hidden shadow-xl"
                  >
                    {/* Faction Header */}
                    <div
                      className="p-5 sm:p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      style={{
                        background: `linear-gradient(90deg, ${faction.color || '#c8aa6e'}22 0%, rgba(8,16,31,0.95) 65%)`,
                      }}
                    >
                      <div className="flex items-start sm:items-center gap-4">
                        <FactionEmblem
                          name={faction.name}
                          logoUrl={faction.logoUrl}
                          color={faction.color}
                          size="md"
                          active
                        />
                        <div>
                          <h3 className="text-2xl font-black italic uppercase text-white">
                            {faction.name}
                          </h3>
                          {faction.motto && (
                            <p className="text-xs italic text-[#c8aa6e] mt-1">
                              &ldquo;{faction.motto}&rdquo;
                            </p>
                          )}
                          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-3xl">
                            {faction.description}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 px-3 py-1 bg-[#060e1f] border border-white/15 text-xs font-bold uppercase tracking-wider text-slate-300 self-start sm:self-center">
                        {sharedLevelGroups.length} tầng chung •{' '}
                        {sortedRanks.length} chức vị
                      </span>
                    </div>

                    {/* Tiered Hierarchy Tree */}
                    <div className="p-5 sm:p-8 space-y-6 relative">
                      {sharedLevelGroups.length === 0 ? (
                        <p className="text-center text-sm text-slate-400 py-6">
                          Phe phái này chưa có tầng chức vị nào.
                        </p>
                      ) : (
                        sharedLevelGroups.map((group, groupIdx) => {
                          const isPeerGroup = group.ranks.length > 1;
                          const prevGroup =
                            groupIdx > 0
                              ? sharedLevelGroups[groupIdx - 1]
                              : null;
                          const prevWasPeer = (prevGroup?.ranks.length ?? 0) > 1;
                          const peerGridCols =
                            group.ranks.length === 1
                              ? 'grid-cols-1'
                              : group.ranks.length === 2
                                ? 'grid-cols-1 md:grid-cols-2'
                                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

                          return (
                            <div
                              key={`level-${group.level}`}
                              className="relative"
                            >
                              {/* Connector between shared tiers */}
                              {groupIdx > 0 && (
                                <div className="flex flex-col items-center -mt-6 mb-2">
                                  {prevWasPeer && !isPeerGroup && (
                                    <div className="w-full px-[25%] hidden md:block">
                                      <div className="h-3 border-b-2 border-x-2 border-[#c8aa6e]/40 rounded-b-sm" />
                                    </div>
                                  )}
                                  <div className="w-0.5 h-6 bg-gradient-to-b from-[#c8aa6e]/70 to-[#c8aa6e]/30" />
                                  {isPeerGroup && (
                                    <div className="w-full px-[25%] hidden md:block">
                                      <div className="h-3 border-t-2 border-x-2 border-[#c8aa6e]/40 rounded-t-sm" />
                                    </div>
                                  )}
                                </div>
                              )}

                              {isPeerGroup && (
                                <div className="flex items-center justify-center mb-3">
                                  <span className="px-3 py-0.5 bg-[#0a1428] border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c8aa6e]">
                                    Đồng cấp • Cấp {group.level} (
                                    {group.ranks.length} nhánh ngang hàng)
                                  </span>
                                </div>
                              )}

                              <div
                                className={`grid ${peerGridCols} gap-4 items-start`}
                              >
                                {group.ranks.map((rank) =>
                                  renderRankBranch(rank, isPeerGroup, 0)
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: BIÊN NIÊN SỬ & CÁC CHƯƠNG TRUYỆN */}
      <section className="py-14 sm:py-16 bg-[#060e1f] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
              Dòng thời gian & Biên niên sử
            </p>
            <h2 className="mt-1 text-3xl sm:text-4xl font-black italic uppercase text-white">
              CÂU CHUYỆN DÒNG TRANG PHỤC
            </h2>
          </div>

          {chapters.length === 0 ? (
            <div className="border border-white/10 bg-[#08101f] p-10 text-center">
              <BookOpen className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
              <p className="text-base font-bold uppercase text-white">
                Chưa có chương truyện nào được viết
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Vào Lore Studio để sáng tác Chương I, Chương II và các mốc thời
                gian cho dòng {collection.name}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Chapter List Sidebar */}
              <div className="lg:col-span-4 space-y-2.5">
                {chapters.map((ch, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`w-full text-left p-4 border transition-all ${
                        isActive
                          ? 'bg-[#0d1930] border-[#c8aa6e] shadow-lg'
                          : 'bg-[#08101f] border-white/10 hover:border-white/30 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
                        {ch.eraLabel || `Chương ${ch.order}`}
                      </p>
                      <h3 className="text-sm sm:text-base font-extrabold uppercase text-white mt-1">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {ch.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active Chapter Reader */}
              {activeChapter && (
                <article className="lg:col-span-8 bg-[#08101f] border border-[#c8aa6e]/30 overflow-hidden shadow-2xl">
                  {activeChapter.imageUrl && (
                    <div className="aspect-[16/8] w-full bg-[#050b16] overflow-hidden relative">
                      <SafeImage
                        src={resolveAssetUrl(activeChapter.imageUrl)}
                        alt={activeChapter.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#08101f] via-transparent to-transparent" />
                    </div>
                  )}

                  <div className="p-6 sm:p-8 space-y-5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
                        {activeChapter.eraLabel}
                      </span>
                      <h3 className="mt-1 text-2xl sm:text-3xl font-black italic uppercase text-white">
                        {activeChapter.title}
                      </h3>
                    </div>

                    {activeChapter.summary && (
                      <blockquote className="border-l-2 border-[#c8aa6e] pl-4 py-1 text-sm italic text-[#f0e6d2]/90 bg-[#060e1f]/60">
                        {activeChapter.summary}
                      </blockquote>
                    )}

                    <div className="space-y-4 text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                      {activeChapter.content}
                    </div>

                    {/* Chapter Navigation */}
                    {chapters.length > 1 && (
                      <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={activeChapterIdx === 0}
                          onClick={() =>
                            setActiveChapterIdx((i) => Math.max(0, i - 1))
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/15 text-xs font-bold uppercase tracking-wider text-slate-200 hover:border-[#c8aa6e] disabled:opacity-35"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Chương trước
                        </button>
                        <span className="text-xs text-slate-400">
                          {activeChapterIdx + 1} / {chapters.length}
                        </span>
                        <button
                          type="button"
                          disabled={activeChapterIdx === chapters.length - 1}
                          onClick={() =>
                            setActiveChapterIdx((i) =>
                              Math.min(chapters.length - 1, i + 1)
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/15 text-xs font-bold uppercase tracking-wider text-slate-200 hover:border-[#c8aa6e] disabled:opacity-35"
                        >
                          Chương tiếp
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: TRANG PHỤC THUỘC DÒNG */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#c8aa6e]">
              Kho trang phục liên kết
            </p>
            <h2 className="text-2xl sm:text-3xl font-black italic uppercase text-white">
              TRANG PHỤC DÒNG {collection.name} ({collectionSkins.length})
            </h2>
          </div>
          <Link
            to={`/collections?collection=${encodeURIComponent(collection.id)}`}
            className="text-xs font-bold uppercase tracking-wider text-[#0ac8b9] hover:underline"
          >
            Xem trong Bộ sưu tập →
          </Link>
        </div>

        {collectionSkins.length === 0 ? (
          <div className="border border-white/10 bg-[#08101f] p-8 text-center text-sm text-slate-400">
            <Sparkles className="w-6 h-6 text-[#c8aa6e] mx-auto mb-2" />
            Chưa có trang phục nào được gắn vào dòng {collection.name}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {collectionSkins.map(({ champion, skin }) => (
              <Link
                key={`${champion.id}-${skin.id}`}
                to={`/champions/${champion.slug}?skin=${encodeURIComponent(skin.id)}`}
                className="group bg-[#08101f] border border-white/10 hover:border-[#c8aa6e] overflow-hidden transition-all"
              >
                <div className="relative aspect-video bg-[#060e1f] overflow-hidden">
                  <SafeImage
                    src={resolveAssetUrl(skin.thumbnailUrl || skin.splashUrl)}
                    alt={skin.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {skin.rarity && (
                    <div className="absolute top-2.5 left-2.5">
                      <SkinRarityBadge rarity={skin.rarity} variant="icon" />
                    </div>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-extrabold italic uppercase text-sm text-white group-hover:text-[#c8aa6e] truncate">
                      {skin.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {champion.name} • {champion.title}
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white shrink-0 ml-2" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CHARACTER UNIVERSE LORE MODAL */}
      {selectedCharModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCharModal(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[90vh] bg-[#08101f] border border-[#c8aa6e]/50 overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video w-full bg-[#060e1f] shrink-0">
              <SafeImage
                src={resolveAssetUrl(
                  selectedCharModal.skin?.splashUrl ||
                    selectedCharModal.champion?.splashUrl ||
                    ''
                )}
                alt={selectedCharModal.entry.universeTitle}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08101f] via-[#08101f]/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedCharModal(null)}
                className="absolute top-3 right-3 p-2 bg-[#060e1f]/80 text-white border border-white/20"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  {selectedCharModal.faction && (
                    <span className="px-2.5 py-0.5 bg-[#060e1f]/85 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                      {selectedCharModal.faction.name}
                    </span>
                  )}
                  {selectedCharModal.rank && (
                    <span
                      className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0a1428]"
                      style={{
                        backgroundColor:
                          selectedCharModal.rank.badgeColor || '#c8aa6e',
                      }}
                    >
                      Cấp {selectedCharModal.rank.level} •{' '}
                      {selectedCharModal.rank.title}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#c8aa6e]">
                  {selectedCharModal.entry.universeTitle}
                </p>
                <h3 className="text-2xl font-black italic uppercase text-white">
                  {selectedCharModal.champion?.name ||
                    selectedCharModal.entry.championId}
                </h3>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {selectedCharModal.entry.roleSummary && (
                <div className="bg-[#060e1f] border border-white/10 p-3 text-xs text-[#0ac8b9] font-semibold">
                  Vai trò: {selectedCharModal.entry.roleSummary}
                </div>
              )}

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c8aa6e] mb-1.5">
                  Câu chuyện trong vũ trụ {collection.name}
                </h4>
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {selectedCharModal.entry.story}
                </p>
              </div>

              {selectedCharModal.entry.relations && (
                <div className="bg-[#060e1f] border border-white/10 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#c8aa6e]" />
                    Mối quan hệ & Liên kết
                  </p>
                  <p className="text-xs text-slate-300">
                    {selectedCharModal.entry.relations}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#060e1f] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <Link
                to={`/admin?tab=lore&collection=${encodeURIComponent(collection.id)}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-[#c8aa6e]"
              >
                <Pencil className="w-3.5 h-3.5" />
                Sửa câu chuyện này
              </Link>
              {selectedCharModal.champion && (
                <Link
                  to={`/champions/${selectedCharModal.champion.slug}${
                    selectedCharModal.skin
                      ? `?skin=${encodeURIComponent(selectedCharModal.skin.id)}`
                      : ''
                  }`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0bc6e3] hover:bg-[#33d5ee] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
                >
                  Xem trang tướng {selectedCharModal.champion.name}
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
