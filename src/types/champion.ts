export type ChampionRole =
  | 'Đấu Sĩ'
  | 'Pháp Sư'
  | 'Sát Thủ'
  | 'Xạ Thủ'
  | 'Hỗ Trợ'
  | 'Đỡ Đòn';

export type ChampionDifficulty = 'Thấp' | 'Trung Bình' | 'Cao';

export type SkillKey = 'NỘI TẠI' | 'Q' | 'W' | 'E' | 'R';

export type SkinRarity =
  | 'Mặc định'
  | 'Thường'
  | 'Sử Thi'
  | 'Huyền Thoại'
  | 'Thần Thoại'
  | 'Hàng Hiệu'
  | 'Tối Thượng'
  | 'Tuyệt Phẩm'
  | 'Trác Việt';

export const SKIN_RARITIES: SkinRarity[] = [
  'Mặc định',
  'Thường',
  'Sử Thi',
  'Huyền Thoại',
  'Thần Thoại',
  'Hàng Hiệu',
  'Tối Thượng',
  'Tuyệt Phẩm',
  'Trác Việt',
];

export interface UniverseFactionRank {
  id: string;
  level: number;
  title: string;
  description?: string;
  badgeColor?: string;
  /**
   * Danh sách ID chức vị cấp trên trực tiếp.
   * - Rỗng / undefined: mặc định trực thuộc tất cả chức vị ở tầng trên liền kề.
   * - 1 ID: chỉ thuộc nhánh của chức vị đó (hiển thị lồng ngay dưới nhánh đó).
   * - Nhiều ID: thuộc nhiều nhánh cấp trên được chọn (hội tụ ở tầng chung).
   */
  parentRankIds?: string[];
}

export interface UniverseFaction {
  id: string;
  name: string;
  motto?: string;
  description: string;
  color?: string;
  logoUrl?: string;
  ranks: UniverseFactionRank[];
}

export interface UniverseChapter {
  id: string;
  order: number;
  eraLabel: string;
  title: string;
  summary: string;
  content: string;
  imageUrl?: string;
}

export interface UniverseCharacterEntry {
  id: string;
  championId: string;
  skinId?: string;
  factionId: string;
  rankId: string;
  universeTitle: string;
  roleSummary?: string;
  story: string;
  relations?: string;
}

export interface UniverseLore {
  tagline: string;
  worldPremise: string;
  eraName?: string;
  powerSystem?: string;
  factions: UniverseFaction[];
  chapters: UniverseChapter[];
  characters: UniverseCharacterEntry[];
  updatedAt?: string;
}

export interface SkinCollection {
  id: string;
  slug: string;
  name: string;
  description: string;
  bannerUrl: string;
  accentColor?: string;
  lore?: UniverseLore;
  updatedAt: string;
}

export type SkinCollectionInput = Omit<SkinCollection, 'id' | 'updatedAt'>;

export interface ChampionSkill {
  id: string;
  key: SkillKey;
  name: string;
  description: string;
  cooldown?: string;
  cost?: string;
  iconUrl: string;
  previewImageUrl: string;
}

export interface ChampionSkin {
  id: string;
  name: string;
  splashUrl: string;
  thumbnailUrl?: string;
  rarity?: SkinRarity | string;
  collectionId?: string;
}

export interface Champion {
  id: string;
  slug: string;
  name: string;
  title: string;
  lore: string;
  roles: ChampionRole[];
  difficulty: ChampionDifficulty;
  portraitUrl: string;
  splashUrl: string;
  skills: ChampionSkill[];
  skins: ChampionSkin[];
  updatedAt: string;
}

export interface ChampionDatabase {
  version: string;
  updatedAt: string;
  collections: SkinCollection[];
  champions: Champion[];
}

export type ChampionInput = Omit<Champion, 'id' | 'updatedAt'>;
