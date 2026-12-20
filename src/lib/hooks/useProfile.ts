import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  changeEmail,
  changePassword,
  deleteAccount,
  getProfile,
  getProfileLimits,
  getSession,
  signOutApi,
} from '@/lib/api/profile';
import type { DeleteAccountResponse, SessionResponse } from '@/lib/api/profile';
import type {
  ChangeEmailPayload,
  ChangeEmailResponse,
  ChangePasswordPayload,
  ChangePasswordResponse,
  GetProfileResponseItem,
} from '@/lib/types/profile';
import { ApiError } from '@/lib/hooks/useAuth';

export function useSession() {
  return useQuery<SessionResponse>({
    queryKey: ['session'],
    queryFn: getSession,
    staleTime: 60_000,
  });
}

export function useProfile(enabled = true) {
  return useQuery<GetProfileResponseItem | null>({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled,
    retry: (count) => count < 1,
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: signOutApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['session'] });
      qc.removeQueries({ queryKey: ['profile'] });
    },
  });
}

/** Signs out and goes to the home page (the header's menu, the account page). */
export function useLogOut() {
  const router = useRouter();
  const { mutate: signOut, isPending } = useSignOut();
  const logOut = () =>
    signOut(undefined, {
      onSuccess: () => {
        router.push('/');
        router.refresh();
      },
    });
  return { logOut, isPending };
}

export function useProfileLimits() {
  return useQuery({
    queryKey: ['profile-limits'],
    queryFn: getProfileLimits,
    staleTime: 60_000,
  });
}

export function useChangePassword() {
  return useMutation<ChangePasswordResponse, ApiError, ChangePasswordPayload>({
    mutationFn: changePassword,
  });
}

export function useChangeEmail() {
  return useMutation<ChangeEmailResponse, ApiError, ChangeEmailPayload>({
    mutationFn: changeEmail,
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation<DeleteAccountResponse, ApiError, void>({
    mutationFn: deleteAccount,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['session'] });
      qc.removeQueries({ queryKey: ['profile'] });
      qc.clear();
    },
  });
}
