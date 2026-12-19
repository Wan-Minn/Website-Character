import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Layers,
  Maximize2,
  Pencil,
  X,
} from 'lucide-react';
import { championService } from '../services/championService';
import type { Champion, SkinCollection } from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';
import { RoleIcon } from '../components/RoleIcon';
import { DifficultyMeter } from '../components/DifficultyMeter';
import { SkinRarityBadge } from '../components/SkinRarityBadge';

export function ChampionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const [champion, setChampion] = useState<Champion | null>(null);
  const [collections, setCollections] = useState<SkinCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkillIdx, setSelectedSkillIdx] = useState(0);
  const [selectedSkinIdx, setSelectedSkinIdx] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const skinStripRef = useRef<HTMLDivElement | null>(null);
  const skinBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const skinsSectionRef = useRef<HTMLElement | null>(null);

  const orderedSkins = useMemo(() => {
    if (!champion) return [];
    const list = champion.skins.length
      ? [...champion.skins]
      : [
          {
            id: 'default-splash',
            name: `${champion.name} Mặc Định`,
            splashUrl: champion.splashUrl,
            thumbnailUrl: champion.splashUrl,
            rarity: 'Mặc định',
          },
        ];
    const defaultIdx = list.findIndex(
      (s) => s.rarity === 'Mặc định' || s.id.endsWith('-skin-0')
    );
    if (defaultIdx > 0) {
      const [def] = list.splice(defaultIdx, 1);
      list.unshift(def);
    }
    return list;
  }, [champion]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedSkillIdx(0);
    setSelectedSkinIdx(0);

    if (!slug) {
      setChampion(null);
      setLoading(false);
      return;
    }

    championService
      .getDatabase()
      .then((db) => {
        if (!active) return;
        const found =
          db.champions.find((c) => c.slug === slug || c.id === slug) ?? null;
        setChampion(found);
        setCollections(db.collections);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setChampion(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const skinIdParam = searchParams.get('skin');
    if (skinIdParam && orderedSkins.length > 0) {
      const skinIdx = orderedSkins.findIndex((s) => s.id === skinIdParam);
      if (skinIdx >= 0) {
        setSelectedSkinIdx(skinIdx);
        requestAnimationFrame(() => {
          skinsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }
  }, [orderedSkins, searchParams]);

  // Keep selected skin thumbnail horizontally visible inside the strip without jumping page scroll
  useEffect(() => {
    const strip = skinStripRef.current;
    const btn = skinBtnRefs.current[selectedSkinIdx];
    if (!strip || !btn) return;
    if (selectedSkinIdx === 0) {
      strip.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }
    const targetLeft =
      btn.offsetLeft - strip.clientWidth / 2 + btn.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [selectedSkinIdx, orderedSkins.length]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#c8aa6e] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[#c8aa6e] font-bold">
            Đang tải thông tin tướng...
          </p>
        </div>
      </div>
    );
  }

  if (!champion) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#0a1428] flex items-center justify-center px-4">
        <div className="max-w-md w-full border border-[#c8aa6e]/30 bg-[#060e1f] p-8 text-center">
          <h1 className="text-2xl font-black italic uppercase text-white">
            Không tìm thấy tướng
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Tướng bạn đang tìm không tồn tại hoặc đã bị xóa khỏi dữ liệu JSON.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#c8aa6e] text-[#0a1428] text-xs font-extrabold uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách tướng
          </Link>
        </div>
      </div>
    );
  }

  const skills = champion.skills;
  const activeSkill = skills[selectedSkillIdx] ?? skills[0];

  const skins = orderedSkins;
  const activeSkin = skins[selectedSkinIdx] ?? skins[0];

  const handlePrevSkin = () => {
    setSelectedSkinIdx((prev) => (prev === 0 ? skins.length - 1 : prev - 1));
  };

  const handleNextSkin = () => {
    setSelectedSkinIdx((prev) => (prev === skins.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-[#0a1428] text-slate-100">
      {/* SECTION 1: HERO BANNER */}
      <section className="relative min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden bg-[#060e1f]">
        {/* Splash Art Background */}
        <div className="absolute inset-0">
          <SafeImage
            src={resolveAssetUrl(champion.splashUrl)}
            alt={champion.name}
            className="w-full h-full object-cover object-center lg:object-[70%_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a1428] via-[#0a1428]/85 to-[#0a1428]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1428] via-transparent to-[#0a1428]/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Top Navigation Bar inside Hero */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-300 hover:text-[#c8aa6e] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Danh sách tướng
            </Link>

            <Link
              to={`/admin?edit=${encodeURIComponent(champion.id)}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#c8aa6e]/50 bg-[#0a1428]/80 hover:bg-[#c8aa6e] hover:text-[#0a1428] text-[#f0e6d2] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              Sửa tướng này
            </Link>
          </div>

          <div className="max-w-2xl">
            <p className="text-[#c8aa6e] italic font-bold uppercase tracking-[0.18em] text-base sm:text-lg">
              {champion.title}
            </p>
            <h1 className="mt-1 text-5xl sm:text-7xl font-black italic uppercase tracking-tight text-white">
              {champion.name}
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-200/90 leading-relaxed">
              {champion.lore}
            </p>

            {/* Role & Difficulty Boxes */}
            <div className="mt-8 flex flex-wrap gap-4">
              <div className="min-w-[165px] border border-[#c8aa6e]/50 bg-[#0a1428]/75 backdrop-blur-sm px-5 py-4 flex flex-col items-center text-center">
                <div className="flex items-center gap-2 text-[#c8aa6e] mb-2.5">
                  {champion.roles.map((r) => (
                    <RoleIcon key={r} role={r} className="w-5 h-5" />
                  ))}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  VAI TRÒ
                </span>
                <span className="mt-1 text-xs font-extrabold uppercase tracking-wider text-[#f0e6d2]">
                  {champion.roles.join(' / ')}
                </span>
              </div>

              <div className="min-w-[165px] border border-[#c8aa6e]/50 bg-[#0a1428]/75 backdrop-blur-sm px-5 py-4 flex flex-col items-center justify-center text-center">
                <div className="mb-3">
                  <DifficultyMeter difficulty={champion.difficulty} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  ĐỘ KHÓ
                </span>
                <span className="mt-1 text-xs font-extrabold uppercase tracking-wider text-[#f0e6d2]">
                  {champion.difficulty}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: KỸ NĂNG (Image Preview instead of Video) */}
      <section className="border-t border-[#c8aa6e]/25 bg-[#0a1428] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {skills.length === 0 ? (
            <div className="text-center py-12 border border-[#c8aa6e]/20 bg-[#060e1f]">
              <h2 className="text-3xl font-black italic uppercase text-white">
                KỸ NĂNG
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Tướng này chưa có dữ liệu kỹ năng. Hãy thêm trong trang Admin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column: Title & Skill Selector Icons */}
              <div className="lg:col-span-5 lg:pt-8">
                <h2 className="text-4xl sm:text-5xl font-black italic uppercase tracking-tight text-white text-center lg:text-left">
                  KỸ NĂNG
                </h2>

                <div className="mt-8 grid grid-cols-5 gap-2.5 sm:gap-3">
                  {skills.map((skill, idx) => {
                    const isActive = idx === selectedSkillIdx;
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setSelectedSkillIdx(idx)}
                        className="group flex flex-col items-center text-center focus:outline-none"
                      >
                        <div
                          className={`relative w-14 h-14 sm:w-16 sm:h-16 overflow-hidden border-2 transition-all duration-300 ${isActive
                            ? 'border-[#c8aa6e] -translate-y-1.5 shadow-lg shadow-[#c8aa6e]/25'
                            : 'border-slate-700 opacity-60 group-hover:opacity-100 group-hover:border-slate-400'
                            }`}
                        >
                          <SafeImage
                            src={resolveAssetUrl(skill.iconUrl)}
                            alt={skill.name}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0 right-0 bg-[#060e1f]/90 px-1.5 py-0.5 text-[9px] font-extrabold text-[#c8aa6e] border-tl border-[#c8aa6e]/40">
                            {skill.key === 'NỘI TẠI' ? 'P' : skill.key}
                          </span>
                        </div>

                        {/* Active indicator */}
                        <div className="h-3 flex items-center justify-center mt-1">
                          {isActive && (
                            <span className="w-2 h-2 rotate-45 bg-[#c8aa6e] block" />
                          )}
                        </div>

                        <span
                          className={`mt-1 text-[10px] sm:text-[11px] font-bold uppercase leading-tight line-clamp-2 transition-colors ${isActive
                            ? 'text-[#f0e6d2]'
                            : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                        >
                          {skill.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Skill Image Showcase + Description */}
              <div className="lg:col-span-7">
                {activeSkill && (
                  <div>
                    <div className="relative aspect-video w-full border border-[#c8aa6e]/50 bg-[#060e1f] overflow-hidden shadow-2xl group">
                      {activeSkill.previewImageUrl ? (
                        <>
                          <SafeImage
                            src={resolveAssetUrl(activeSkill.previewImageUrl)}
                            alt={`Minh họa kỹ năng ${activeSkill.name}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                            fallbackLabel={`Ảnh minh họa: ${activeSkill.name}`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                url: resolveAssetUrl(activeSkill.previewImageUrl),
                                title: `${champion.name} - ${activeSkill.key}: ${activeSkill.name}`,
                              })
                            }
                            className="absolute top-3 right-3 p-2 bg-[#060e1f]/80 hover:bg-[#c8aa6e] text-slate-200 hover:text-[#0a1428] border border-[#c8aa6e]/40 transition-colors opacity-85 hover:opacity-100"
                            title="Phóng to ảnh minh họa"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
                          <SafeImage
                            src={resolveAssetUrl(champion.splashUrl)}
                            alt={champion.name}
                            className="absolute inset-0 w-full h-full object-cover opacity-20 blur-[2px]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#060e1f] via-[#060e1f]/70 to-[#060e1f]/80" />
                          <div className="relative z-10 flex flex-col items-center max-w-md">
                            <div className="w-20 h-20 border-2 border-[#c8aa6e] shadow-xl shadow-[#c8aa6e]/20 overflow-hidden bg-[#0a1428]">
                              <SafeImage
                                src={resolveAssetUrl(activeSkill.iconUrl)}
                                alt={activeSkill.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="mt-4 px-3 py-0.5 bg-[#c8aa6e]/15 border border-[#c8aa6e]/40 text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
                              {activeSkill.key === 'NỘI TẠI'
                                ? 'NỘI TẠI'
                                : `CHIÊU ${activeSkill.key}`}
                            </span>
                            <p className="mt-2 text-lg font-black italic uppercase text-white">
                              {activeSkill.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Chưa gắn ảnh minh họa riêng — có thể thêm link ảnh
                              chiêu thức trong trang Admin.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Skill Details */}
                    <div className="mt-6 text-center max-w-2xl mx-auto">
                      <h3 className="text-xl sm:text-2xl font-extrabold italic uppercase tracking-wide text-white">
                        {activeSkill.name}
                      </h3>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-[#c8aa6e]">
                        {activeSkill.key === 'NỘI TẠI'
                          ? 'NỘI TẠI'
                          : `KỸ NĂNG ${activeSkill.key}`}
                      </p>

                      {(activeSkill.cooldown || activeSkill.cost) && (
                        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
                          {activeSkill.cooldown && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#060e1f] border border-slate-700/80">
                              <Clock className="w-3.5 h-3.5 text-[#0ac8b9]" />
                              Hồi chiêu: {activeSkill.cooldown}
                            </span>
                          )}
                          {activeSkill.cost && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#060e1f] border border-slate-700/80">
                              <Droplets className="w-3.5 h-3.5 text-sky-400" />
                              Tiêu hao: {activeSkill.cost}
                            </span>
                          )}
                        </div>
                      )}

                      <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                        {activeSkill.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: TRANG PHỤC HIỆN CÓ */}
      <section
        id="skins-section"
        ref={skinsSectionRef}
        className="bg-white text-[#0a1428] py-16 sm:py-20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#0a1428]">
              TRANG PHỤC HIỆN CÓ
            </h2>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {selectedSkinIdx + 1} / {skins.length}
            </span>
          </div>

          {/* Main Skin Showcase */}
          <div className="relative aspect-[16/9] w-full bg-[#060e1f] overflow-hidden shadow-xl border border-slate-200 group">
            <SafeImage
              src={resolveAssetUrl(activeSkin.splashUrl)}
              alt={activeSkin.name}
              className="w-full h-full object-cover transition-all duration-500"
            />

            {/* Gradient caption bar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060e1f]/90 via-[#060e1f]/45 to-transparent px-6 py-5 flex items-end justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {activeSkin.rarity && (
                    <SkinRarityBadge rarity={activeSkin.rarity} variant="icon" />
                  )}
                  {activeSkin.collectionId &&
                    (() => {
                      const col = collections.find(
                        (c) => c.id === activeSkin.collectionId
                      );
                      if (!col) return null;
                      return (
                        <Link
                          to={`/collections?collection=${encodeURIComponent(col.id)}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0a1428]/90 hover:bg-[#c8aa6e] text-[#f0e6d2] hover:text-[#0a1428] border border-[#c8aa6e]/50 text-[10px] font-bold uppercase tracking-wider transition-colors"
                        >
                          <Layers className="w-2.5 h-2.5" />
                          {col.name}
                        </Link>
                      );
                    })()}
                </div>
                <p className="text-lg sm:text-2xl font-black italic uppercase text-white tracking-wide">
                  {activeSkin.name}
                </p>
              </div>
            </div>

            {/* Prev / Next arrows */}
            {skins.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSkin}
                  aria-label="Trang phục trước"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#0a1428]/75 hover:bg-[#c8aa6e] text-white hover:text-[#0a1428] border border-white/20 transition-all opacity-80 group-hover:opacity-100"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSkin}
                  aria-label="Trang phục tiếp theo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#0a1428]/75 hover:bg-[#c8aa6e] text-white hover:text-[#0a1428] border border-white/20 transition-all opacity-80 group-hover:opacity-100"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Skin Thumbnail Strip */}
          <div ref={skinStripRef} className="mt-6 overflow-x-auto pb-3">
            <div className="flex items-start gap-4 w-max mx-auto px-1">
              {skins.map((skin, idx) => {
                const isSelected = idx === selectedSkinIdx;
                return (
                  <button
                    key={skin.id}
                    ref={(el) => {
                      skinBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => setSelectedSkinIdx(idx)}
                    className="w-32 sm:w-40 shrink-0 text-center group focus:outline-none"
                  >
                    <div
                      className={`aspect-video w-full overflow-hidden border-2 transition-all duration-200 ${isSelected
                        ? 'border-[#c8aa6e] shadow-md scale-[1.02]'
                        : 'border-transparent opacity-60 group-hover:opacity-100'
                        }`}
                    >
                      <SafeImage
                        src={resolveAssetUrl(skin.thumbnailUrl || skin.splashUrl)}
                        alt={skin.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p
                      className={`mt-2 text-[11px] font-bold uppercase tracking-wider leading-snug transition-colors ${isSelected
                        ? 'text-[#c8aa6e]'
                        : 'text-slate-500 group-hover:text-[#0a1428]'
                        }`}
                    >
                      {skin.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Skill Preview Image */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-5xl w-full bg-[#060e1f] border border-[#c8aa6e]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#f0e6d2]">
                {lightboxImage.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 text-slate-400 hover:text-white"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <SafeImage
                src={lightboxImage.url}
                alt={lightboxImage.title}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
