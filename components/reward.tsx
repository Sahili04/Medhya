import type { Reward as R } from "@/app/actions/practice";
import { LEVELS } from "@/lib/format";
import { Leaf } from "./ui";

export function Reward({ reward }: { reward?: R }) {
  if (!reward) return <p className="text-fade">Preview only. Nothing was recorded.</p>;
  return (
    <div className="mt-2">
      <p className="flex items-center gap-2"><Leaf /> {reward.xp > 0 ? `+${reward.xp} XP` : "No XP this round"}</p>
      {reward.level !== reward.previousLevel && <p>Mastery is now: <strong>{LEVELS[reward.level]}</strong></p>}
      {reward.badges.length > 0 && <p className="font-bold text-gold">New badge earned. See it on your Progress page.</p>}
    </div>
  );
}
