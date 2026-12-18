import type {
  Champion,
  ChampionDatabase,
  ChampionInput,
  SkinCollection,
  SkinCollectionInput,
  UniverseLore,
} from '../types/champion';
import { resolveAssetUrl } from '../utils/assetUrl';
import { slugify } from '../utils/slug';

const STORAGE_KEY = 'demo_character_db_v1';

let memoryCache: ChampionDatabase | null = null;

export function createEmptyUniverseLore(
  collection?: Partial<SkinCollection>
): UniverseLore {
  return {
    tagline: collection?.name
      ? `Biên niên sử vũ trụ ${collection.name}`
      : 'Biên niên sử dòng trang phục',
    worldPremise:
      collection?.description ||
      'Viết lại bối cảnh thế giới, quy luật tồn tại và xung đột trung tâm của dòng trang phục này.',
    eraName: 'Kỷ nguyên Khởi Nguyên',
    powerSystem: 'Cổ vật / Nguồn năng lượng đặc trưng',
    factions: [],
    chapters: [],
    characters: [],
    updatedAt: new Date().toISOString(),
  };
}

function normalizeUniverseLore(
  raw: UniverseLore | undefined,
  collection?: Partial<SkinCollection>
): UniverseLore | undefined {
  if (!raw) return undefined;
  return {
    tagline: raw.tagline || `Biên niên sử vũ trụ ${collection?.name || ''}`.trim(),
    worldPremise: raw.worldPremise || collection?.description || '',
    eraName: raw.eraName || '',
    powerSystem: raw.powerSystem || '',
    factions: Array.isArray(raw.factions)
      ? raw.factions.map((f) => ({
          ...f,
          ranks: Array.isArray(f.ranks)
            ? [...f.ranks].sort((a, b) => a.level - b.level)
            : [],
        }))
      : [],
    chapters: Array.isArray(raw.chapters)
      ? [...raw.chapters].sort((a, b) => a.order - b.order)
      : [],
    characters: Array.isArray(raw.characters) ? raw.characters : [],
    updatedAt: raw.updatedAt,
  };
}

function normalizeDatabase(raw: ChampionDatabase): ChampionDatabase {
  return {
    version: raw.version || '1.2.0',
    updatedAt: raw.updatedAt || new Date().toISOString(),
    collections: Array.isArray(raw.collections)
      ? raw.collections.map((c) => ({
          ...c,
          lore: normalizeUniverseLore(c.lore, c),
        }))
      : [],
    champions: Array.isArray(raw.champions) ? raw.champions : [],
  };
}

async function fetchSeedDatabase(): Promise<ChampionDatabase> {
  const res = await fetch(resolveAssetUrl('./data/champions.json'), {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Không thể tải dữ liệu champions.json');
  }
  const data = (await res.json()) as ChampionDatabase;
  if (!data || !Array.isArray(data.champions)) {
    throw new Error('Cấu trúc JSON không hợp lệ');
  }
  return normalizeDatabase(data);
}

function readLocalStorage(): ChampionDatabase | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChampionDatabase;
    if (!parsed || !Array.isArray(parsed.champions)) return null;
    return normalizeDatabase(parsed);
  } catch {
    return null;
  }
}

function writeLocalStorage(db: ChampionDatabase): void {
  const normalized = normalizeDatabase(db);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  memoryCache = normalized;
}

function createUniqueSlug<T extends { id: string; slug: string }>(
  baseName: string,
  existing: T[],
  ignoreId?: string
): string {
  const base = slugify(baseName) || `item-${Date.now()}`;
  let candidate = base;
  let counter = 2;
  while (existing.some((c) => c.slug === candidate && c.id !== ignoreId)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

/**
 * Service lớp dữ liệu cho toàn bộ ứng dụng (Tướng + Bộ sưu tập + Vũ trụ Cốt truyện).
 * Hiện tại dùng JSON tĩnh (`public/data/champions.json`) kết hợp `localStorage` để CRUD trên Frontend.
 * Khi kết nối Backend sau này, chỉ cần thay thế phần đọc/ghi trong file này bằng HTTP fetch tới API.
 */
export const championService = {
  hasLocalChanges(): boolean {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  },

  async getDatabase(): Promise<ChampionDatabase> {
    const local = readLocalStorage();
    if (local) {
      memoryCache = local;
      return local;
    }
    if (memoryCache) return memoryCache;
    const seed = await fetchSeedDatabase();
    memoryCache = seed;
    return seed;
  },

  // --- CHAMPIONS CRUD ---
  async listChampions(): Promise<Champion[]> {
    const db = await this.getDatabase();
    return [...db.champions].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  },

  async getChampionBySlug(slug: string): Promise<Champion | null> {
    const db = await this.getDatabase();
    return db.champions.find((c) => c.slug === slug || c.id === slug) ?? null;
  },

  async createChampion(input: ChampionInput): Promise<Champion> {
    const db = await this.getDatabase();
    const now = new Date().toISOString();
    const slug = createUniqueSlug(input.slug || input.name, db.champions);
    const created: Champion = {
      ...input,
      id: slug,
      slug,
      updatedAt: now,
    };
    writeLocalStorage({
      ...db,
      updatedAt: now,
      champions: [...db.champions, created],
    });
    return created;
  },

  async updateChampion(id: string, input: ChampionInput): Promise<Champion> {
    const db = await this.getDatabase();
    const index = db.champions.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error('Không tìm thấy tướng cần cập nhật');
    }
    const now = new Date().toISOString();
    const slug = createUniqueSlug(input.slug || input.name, db.champions, id);
    const updated: Champion = {
      ...input,
      id,
      slug,
      updatedAt: now,
    };
    const nextChampions = [...db.champions];
    nextChampions[index] = updated;
    writeLocalStorage({
      ...db,
      updatedAt: now,
      champions: nextChampions,
    });
    return updated;
  },

  async duplicateChampion(id: string): Promise<Champion> {
    const db = await this.getDatabase();
    const source = db.champions.find((c) => c.id === id);
    if (!source) {
      throw new Error('Không tìm thấy tướng để nhân bản');
    }
    const copyName = `${source.name} (Bản sao)`;
    return this.createChampion({
      slug: slugify(copyName),
      name: copyName,
      title: source.title,
      lore: source.lore,
      roles: [...source.roles],
      difficulty: source.difficulty,
      portraitUrl: source.portraitUrl,
      splashUrl: source.splashUrl,
      skills: source.skills.map((s, idx) => ({
        ...s,
        id: `${s.id}-copy-${idx}-${Date.now()}`,
      })),
      skins: source.skins.map((sk, idx) => ({
        ...sk,
        id: `${sk.id}-copy-${idx}-${Date.now()}`,
      })),
    });
  },

  async deleteChampion(id: string): Promise<void> {
    const db = await this.getDatabase();
    writeLocalStorage({
      ...db,
      updatedAt: new Date().toISOString(),
      champions: db.champions.filter((c) => c.id !== id),
    });
  },

  // --- SKIN COLLECTIONS & UNIVERSE LORE CRUD ---
  async listCollections(): Promise<SkinCollection[]> {
    const db = await this.getDatabase();
    return [...db.collections].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  },

  async getCollectionBySlug(slug: string): Promise<SkinCollection | null> {
    const db = await this.getDatabase();
    return db.collections.find((c) => c.slug === slug || c.id === slug) ?? null;
  },

  async createCollection(input: SkinCollectionInput): Promise<SkinCollection> {
    const db = await this.getDatabase();
    const now = new Date().toISOString();
    const slug = createUniqueSlug(input.slug || input.name, db.collections);
    const created: SkinCollection = {
      ...input,
      id: slug,
      slug,
      lore: input.lore ?? createEmptyUniverseLore(input),
      updatedAt: now,
    };
    writeLocalStorage({
      ...db,
      updatedAt: now,
      collections: [...db.collections, created],
    });
    return created;
  },

  async updateCollection(
    id: string,
    input: SkinCollectionInput
  ): Promise<SkinCollection> {
    const db = await this.getDatabase();
    const index = db.collections.findIndex((c) => c.id === id);
    if (index === -1) {
      throw new Error('Không tìm thấy dòng trang phục cần cập nhật');
    }
    const existing = db.collections[index];
    const now = new Date().toISOString();
    const slug = createUniqueSlug(input.slug || input.name, db.collections, id);
    const updated: SkinCollection = {
      ...existing,
      ...input,
      id,
      slug,
      lore: input.lore ?? existing.lore,
      updatedAt: now,
    };
    const nextCollections = [...db.collections];
    nextCollections[index] = updated;
    writeLocalStorage({
      ...db,
      updatedAt: now,
      collections: nextCollections,
    });
    return updated;
  },

  async updateCollectionLore(
    collectionId: string,
    lore: UniverseLore
  ): Promise<SkinCollection> {
    const db = await this.getDatabase();
    const index = db.collections.findIndex((c) => c.id === collectionId);
    if (index === -1) {
      throw new Error('Không tìm thấy dòng trang phục để lưu cốt truyện');
    }
    const now = new Date().toISOString();
    const existing = db.collections[index];
    const updated: SkinCollection = {
      ...existing,
      lore: {
        ...lore,
        updatedAt: now,
      },
      updatedAt: now,
    };
    const nextCollections = [...db.collections];
    nextCollections[index] = updated;
    writeLocalStorage({
      ...db,
      updatedAt: now,
      collections: nextCollections,
    });
    return updated;
  },

  async deleteCollection(id: string): Promise<void> {
    const db = await this.getDatabase();
    const now = new Date().toISOString();
    writeLocalStorage({
      ...db,
      updatedAt: now,
      collections: db.collections.filter((c) => c.id !== id),
      champions: db.champions.map((champ) => ({
        ...champ,
        skins: champ.skins.map((sk) =>
          sk.collectionId === id ? { ...sk, collectionId: '' } : sk
        ),
      })),
    });
  },

  // --- JSON IMPORT / EXPORT ---
  async exportDatabaseJson(): Promise<string> {
    const db = await this.getDatabase();
    return JSON.stringify(db, null, 2);
  },

  async importDatabaseJson(jsonText: string): Promise<ChampionDatabase> {
    const parsed = JSON.parse(jsonText) as ChampionDatabase | Champion[];
    const now = new Date().toISOString();
    let nextDb: ChampionDatabase;
    if (Array.isArray(parsed)) {
      const current = await this.getDatabase();
      nextDb = {
        version: '1.2.0',
        updatedAt: now,
        collections: current.collections,
        champions: parsed,
      };
    } else if (parsed && Array.isArray(parsed.champions)) {
      nextDb = normalizeDatabase({
        ...parsed,
        updatedAt: now,
      });
    } else {
      throw new Error(
        'File JSON không đúng định dạng { version, updatedAt, collections, champions }'
      );
    }
    writeLocalStorage(nextDb);
    return nextDb;
  },

  async resetToDefault(): Promise<ChampionDatabase> {
    localStorage.removeItem(STORAGE_KEY);
    memoryCache = null;
    const seed = await fetchSeedDatabase();
    memoryCache = seed;
    return seed;
  },
};
