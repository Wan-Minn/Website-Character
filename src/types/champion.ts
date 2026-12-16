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

export interface SkinCollection {
  id: string;
  slug: string;
  name: string;
  description: string;
  bannerUrl: string;
  accentColor?: string;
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
