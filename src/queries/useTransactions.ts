import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchTokenTransfers } from '@/indexer/client';
import { queryKeys } from '@/queries/keys';

const PAGE_SIZE = 20;

export function useTransactions(address: string | null | undefined) {
  return useInfiniteQuery({
    queryKey: address ? queryKeys.transactions(address, 'usdt') : ['transactions', 'empty'],
    enabled: Boolean(address),
    initialPageParam: 0,
    queryFn: async () => {
      if (!address) {
        return [];
      }
      return fetchTokenTransfers({ address });
    },
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.length >= PAGE_SIZE ? lastPageParam + 1 : undefined,
    staleTime: 60_000,
  });
}
