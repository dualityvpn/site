export interface ProfileStatus {
  is_premium: boolean;
  active_until: string | null;
  is_lifetime: boolean;
  access_level_id: string | null;
}

export interface Legal {
  is_accepted_tos: boolean;
  is_accepted_privacy_policy: boolean;
  is_accepted_bandwidth_policy: boolean;
}

export interface GetProfileResponseItem {
  user_id: string;
  email: string;
  is_verified: boolean;
  type: 'customer' | 'developer' | 'system';
  status: ProfileStatus;
  legal: Legal;
}

export interface GetProfileResponse {
  meta: object | null;
  data: GetProfileResponseItem | GetProfileResponseItem[] | null;
}

export interface GetProfileLimits {
  is_online: boolean;
  is_suspended: boolean;
  limits: {
    current_usage: number;
    max_usage: number | null; // bytes, null = no limit
    next_reset: string | null;
  };
}

export enum Plan {
  Free = 'free',
  Basic = 'basic',
  Premium = 'premium',
  Package = 'package',
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ChangePasswordResponse {
  meta: object | null;
  data: object | null;
}

export interface ChangeEmailPayload {
  email: string;
}

export interface ChangeEmailResponse {
  meta: object | null;
  data: object | null;
}
