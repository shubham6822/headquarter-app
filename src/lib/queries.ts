import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, type Channel, type Platform } from './api';
import { useToast } from '../components/ui';

export const keys = {
  me: ['me'] as const,
  overview: ['overview'] as const,
  channel: (id: string) => ['channel', id] as const,
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: api.me,
    retry: (n, err) => !(err instanceof ApiError && err.status === 401) && n < 2,
    staleTime: 5 * 60 * 1000,
  });
}

export function useOverview() {
  return useQuery({ queryKey: keys.overview, queryFn: api.overview });
}

export function useChannel(id: string) {
  return useQuery({ queryKey: keys.channel(id), queryFn: () => api.channel(id) });
}

/** The account shown for a platform: the primary one, else the first. */
export function primaryOf(channels: Channel[] | undefined, platform: Platform): Channel | undefined {
  const list = (channels ?? []).filter((c) => c.platform === platform);
  return list.find((c) => c.isPrimary) ?? list[0];
}

function useInvalidateAll() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: keys.overview }), qc.invalidateQueries({ queryKey: ['channel'] })]);
}

const RATE_LIMIT_MSG = "Couldn't refresh: Meta is busy. Showing saved data. Try again in a few minutes.";

export function useRefreshAll() {
  const toast = useToast();
  const invalidate = useInvalidateAll();
  return useMutation({
    /** Pass `true` for a background refresh: no success toast. */
    mutationFn: (_silent: boolean = false) => api.refreshAll(),
    onSuccess: (results, silent) => {
      const failed = results.filter((r) => !r.ok);
      if (failed.some((f) => f.kind === 'RATE_LIMIT')) toast(RATE_LIMIT_MSG, true);
      else if (failed.length) toast(`${failed.length} account${failed.length > 1 ? 's' : ''} couldn't update. See the cards for details.`, true);
      else if (!silent) toast('All accounts updated');
    },
    onError: (e: Error) => toast(e.message, true),
    onSettled: invalidate,
  });
}

export function useRefreshChannel() {
  const toast = useToast();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: api.refresh,
    onSuccess: (r) => {
      if (r.ok) toast('Updated');
      else if (r.kind === 'RATE_LIMIT') toast(RATE_LIMIT_MSG, true);
      else if (r.kind === 'AUTH' || r.kind === 'PERMISSION') toast('Meta asked us to log in again. Please reconnect.', true);
      else toast(`Couldn't refresh: ${r.error ?? 'unknown error'}`, true);
    },
    onError: (e: Error) => toast(e.message, true),
    onSettled: invalidate,
  });
}

export function useDisconnect() {
  const toast = useToast();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (c: Channel) => api.disconnect(c.id),
    onSuccess: (_r, c) => toast(`${c.displayName} disconnected`),
    onError: (e: Error) => toast(e.message, true),
    onSettled: invalidate,
  });
}

export function useSetPrimary() {
  const toast = useToast();
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (c: Channel) => api.setPrimary(c.id),
    onSuccess: (_r, c) => toast(`Now showing ${c.displayName}`),
    onError: (e: Error) => toast(e.message, true),
    onSettled: invalidate,
  });
}
