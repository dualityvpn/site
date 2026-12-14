import { GetProfileLimits, GetProfileResponseItem, Plan, ProfileStatus } from '@/lib/types/profile';

export type AccessTier = 'free' | 'basic' | 'premium' | 'package';

/**
 * Map whatever backend sends in `access_level_id` to what Swift had:
 * .premium / .basic / .none
 */
export function normalizeAccessLevel(accessLevelId: string | null | undefined): 'premium' | 'basic' | 'none' {
  if (!accessLevelId) return 'none';
  const val = accessLevelId.toLowerCase();

  if (val.includes('prem')) return 'premium';
  if (val.includes('basic')) return 'basic';

  return 'none';
}

// The paid plan an access level id stands for (Stars products, plan cards).
export function accessLevelPlan(accessLevelId: string | null | undefined): Plan.Basic | Plan.Premium {
  return normalizeAccessLevel(accessLevelId) === 'basic' ? Plan.Basic : Plan.Premium;
}

export function planFromProfile(
  profile: GetProfileResponseItem | null | undefined,
  networkLimits?: GetProfileLimits | null,
): Plan | null {
  if (!profile) return null;
  return planFromStatus(profile.status, networkLimits?.limits);
}

/**
 * The plan for an account status and its data limits. Shared by the profile
 * (status + /profile/limits) and the Telegram Mini App (/profile/subscription,
 * whose `plan` and `usage` carry the same fields).
 */
export function planFromStatus(
  status: ProfileStatus,
  limits?: { max_usage: number | null; next_reset: string | null } | null,
): Plan | null {
  const accessLevel = normalizeAccessLevel(status.access_level_id);
  const maxUsage = limits?.max_usage ?? null;
  const nextReset = limits?.next_reset ?? null;
  const isActiveUntil = status.active_until;
  const isLifetime = status.is_lifetime;
  const isPremiumFlag = status.is_premium;

  switch (accessLevel) {
    case 'premium': {
      if (isActiveUntil !== null || isLifetime) {
        return Plan.Premium;
      }
      if (maxUsage !== null) {
        return Plan.Package;
      }
      break;
    }

    case 'basic': {
      return Plan.Basic;
    }

    case 'none': {
      if (isPremiumFlag) {
        if (nextReset) {
          return Plan.Premium;
        } else if (maxUsage !== null) {
          return Plan.Package;
        }
      }

      return Plan.Free;
    }
  }

  return null;
}

export function canSelectPlan(current: AccessTier, target: 'free' | 'basic' | 'premium' | 'package'): boolean {
  switch (current) {
    case 'free':
    case 'package':
      // everything is allowed
      return true;
    case 'basic':
      // only premium upgrades make sense
      return target === 'premium';
    case 'premium':
      // already maxed out
      return false;
    default:
      return false;
  }
}
