import type { QueryClient } from '@tanstack/vue-query'

import { LIST_ITEM_COLLAPSE_DURATION_S } from '@/commons/motion/listItemCollapse'

export function waitForListItemCollapseAnimation(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, LIST_ITEM_COLLAPSE_DURATION_S * 1000)
  })
}

export async function invalidateContactsAfterSharedToggle(
  queryClient: QueryClient,
  uuids: string[],
  options: { waitForListCollapse?: boolean } = {},
): Promise<void> {
  await Promise.all(
    uuids.map((uuid) =>
      queryClient.invalidateQueries({
        queryKey: ['Contacts', 'GetContact', { UUID: uuid }],
      }),
    ),
  )

  // Always refresh contact lists so the destination storage (personal/shared/all)
  // is not left with a stale optimistic snapshot from the source list.
  if (options.waitForListCollapse) {
    await waitForListItemCollapseAnimation()
  }

  await queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] })
}
