import type { ChampionDifficulty } from '../types/champion';

interface DifficultyMeterProps {
  difficulty: ChampionDifficulty;
}

export function DifficultyMeter({ difficulty }: DifficultyMeterProps) {
  const activeBars = difficulty === 'Thấp' ? 1 : difficulty === 'Trung Bình' ? 2 : 3;

  return (
    <div className="flex items-center gap-1.5" aria-label={`Độ khó: ${difficulty}`}>
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`h-2.5 w-6 skew-x-[-18deg] transition-colors ${
            bar <= activeBars ? 'bg-[#0ac8b9]' : 'bg-[#0ac8b9]/20'
          }`}
        />
      ))}
    </div>
  );
}
