import React from 'react';
import { getTierDisplayLabel } from '@/lib/scoring';
import { cn } from '@/lib/utils';
import { ProficiencyTier } from '@/types';

const TIER_STYLES: Record<ProficiencyTier, string> = {
  Beginner: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  'Mid / Intermediate': 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Proficient: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  Excellent: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
};

export function TierBadge({
  tier,
  compact = false,
}: {
  tier: ProficiencyTier;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TIER_STYLES[tier],
      )}
    >
      {compact ? tier : getTierDisplayLabel(tier)}
    </span>
  );
}
