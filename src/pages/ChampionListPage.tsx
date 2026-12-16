import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, RotateCcw, Sparkles, SlidersHorizontal } from 'lucide-react';
import { championService } from '../services/championService';
import type {
  Champion,
  ChampionDifficulty,
  ChampionRole,
} from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SafeImage } from '../components/SafeImage';
import { RoleIcon } from '../components/RoleIcon';

const ALL_ROLES: ChampionRole[] = [
  'Đấu Sĩ',
  'Pháp Sư',
  'Sát Thủ',
  'Xạ Thủ',
  'Hỗ Trợ',
  'Đỡ Đòn',
];

const ALL_DIFFICULTIES: ChampionDifficulty[] = ['Thấp', 'Trung Bình', 'Cao'];

export function ChampionListPage() {
  const [champions, setChampions] = useState<Champion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<ChampionRole | 'Tất cả'>('Tất cả');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    ChampionDifficulty | 'Tất cả'
  >('Tất cả');

  useEffect(() => {
    let active = true;
    championService
      .listChampions()
      .then((data) => {
        if (active) {
          setChampions(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Lỗi tải danh sách tướng');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredChampions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return champions.filter((champ) => {
      const matchesKeyword =
        !keyword ||
        champ.name.toLowerCase().includes(keyword) ||
        champ.title.toLowerCase().includes(keyword);
      const matchesRole =
        selectedRole === 'Tất cả' || champ.roles.includes(selectedRole);
      const matchesDiff =
        selectedDifficulty === 'Tất cả' || champ.difficulty === selectedDifficulty;
      return matchesKeyword && matchesRole && matchesDiff;
    });
  }, [champions, search, selectedRole, selectedDifficulty]);

  const isFiltered =
    search.trim() !== '' ||
    selectedRole !== 'Tất cả' ||
    selectedDifficulty !== 'Tất cả';

  const handleResetFilters = () => {
    setSearch('');
    setSelectedRole('Tất cả');
    setSelectedDifficulty('Tất cả');
  };

  return (
    <div className="bg-[#0a1428] min-h-[calc(100vh-4rem)]">
      {/* Main white gallery container framed like LoL Champions page */}
      <div className="max-w-[1440px] mx-auto bg-white text-[#0a1428] shadow-2xl">
        {/* Hero Header */}
        <section className="px-4 sm:px-8 pt-12 pb-8 text-center max-w-3xl mx-auto">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-slate-600">
            CHỌN NGAY MỘT
          </p>
          <h1 className="mt-1 text-5xl sm:text-6xl font-black italic uppercase tracking-tight text-[#0a1428]">
            TƯỚNG
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Với kho tướng đa dạng ({champions.length} tướng hiện có), bạn chắc chắn sẽ
            tìm thấy một lựa chọn phù hợp với lối chơi của mình. Chọn một tướng để xem
            kỹ năng và bộ sưu tập trang phục.
          </p>
        </section>

        {/* Search & Filter Toolbar */}
        <section className="px-4 sm:px-8 lg:px-14 pb-8">
          <div className="border border-slate-200 bg-slate-50/80 p-4 sm:p-5 rounded-sm space-y-4">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm kiếm tên tướng hoặc danh hiệu..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0a1428] transition-colors"
                />
              </div>

              {/* Difficulty Filter & Count */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-slate-500" />
                  <select
                    value={selectedDifficulty}
                    onChange={(e) =>
                      setSelectedDifficulty(
                        e.target.value as ChampionDifficulty | 'Tất cả'
                      )
                    }
                    className="bg-white border border-slate-300 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 focus:outline-none focus:border-[#0a1428]"
                    aria-label="Lọc theo độ khó"
                  >
                    <option value="Tất cả">Tất cả độ khó</option>
                    {ALL_DIFFICULTIES.map((diff) => (
                      <option key={diff} value={diff}>
                        Độ khó: {diff}
                      </option>
                    ))}
                  </select>
                </div>

                {isFiltered && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-[#0a1428] border border-slate-300 bg-white hover:bg-slate-100 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Xóa lọc
                  </button>
                )}

                <span className="text-xs font-semibold text-slate-500 ml-auto lg:ml-2">
                  Hiển thị <strong className="text-[#0a1428]">{filteredChampions.length}</strong> /{' '}
                  {champions.length} tướng
                </span>
              </div>
            </div>

            {/* Role Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => setSelectedRole('Tất cả')}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all border ${
                  selectedRole === 'Tất cả'
                    ? 'bg-[#0a1428] text-[#f0e6d2] border-[#0a1428]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-[#0a1428]'
                }`}
              >
                Tất cả vai trò
              </button>
              {ALL_ROLES.map((role) => {
                const active = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all border ${
                      active
                        ? 'bg-[#0a1428] text-[#c8aa6e] border-[#0a1428]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-[#0a1428]'
                    }`}
                  >
                    <RoleIcon role={role} className="w-3.5 h-3.5" />
                    {role}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Champion Grid */}
        <section className="px-4 sm:px-8 lg:px-14 pb-16">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4.1] bg-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="border border-red-200 bg-red-50 p-8 text-center">
              <p className="text-red-700 font-semibold">{error}</p>
            </div>
          ) : filteredChampions.length === 0 ? (
            <div className="border border-slate-200 bg-slate-50 p-12 text-center">
              <Sparkles className="w-8 h-8 text-[#c8aa6e] mx-auto mb-3" />
              <p className="text-base font-bold text-[#0a1428] uppercase tracking-wide">
                Không tìm thấy tướng phù hợp
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Thử thay đổi từ khóa hoặc bộ lọc vai trò, hoặc thêm tướng mới trong trang Admin.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                {isFiltered && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2 bg-[#0a1428] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    Đặt lại bộ lọc
                  </button>
                )}
                <Link
                  to="/admin"
                  className="px-4 py-2 border border-[#0a1428] text-[#0a1428] text-xs font-bold uppercase tracking-wider hover:bg-slate-100"
                >
                  Vào trang Admin
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredChampions.map((champ) => (
                <Link
                  key={champ.id}
                  to={`/champions/${champ.slug}`}
                  className="group relative flex flex-col bg-[#0a1428] overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
                >
                  {/* Diagonal top-right corner accent */}
                  <div className="relative aspect-[3/4.05] w-full overflow-hidden bg-[#060e1f]">
                    <SafeImage
                      src={resolveAssetUrl(champ.portraitUrl)}
                      alt={champ.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Subtle gradient vignette */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1428] via-transparent to-transparent opacity-60" />

                    {/* Role badges on hover */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {champ.roles.map((r) => (
                        <span
                          key={r}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0a1428]/90 border border-[#c8aa6e]/50 text-[#f0e6d2] text-[10px] font-bold uppercase tracking-wider"
                        >
                          <RoleIcon role={r} className="w-3 h-3 text-[#c8aa6e]" />
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Dark Navy Footer Name Bar */}
                  <div className="px-4 py-3.5 bg-[#0a1428] group-hover:bg-[#006680] transition-colors duration-300 flex items-center justify-between">
                    <div className="min-w-0">
                      <h2 className="text-white font-extrabold italic uppercase tracking-wider text-base truncate">
                        {champ.name}
                      </h2>
                      <p className="text-[11px] text-slate-300/80 truncate">
                        {champ.title}
                      </p>
                    </div>
                    <span className="text-[#c8aa6e] group-hover:text-white group-hover:translate-x-1 transition-all text-xs font-bold uppercase ml-2">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
