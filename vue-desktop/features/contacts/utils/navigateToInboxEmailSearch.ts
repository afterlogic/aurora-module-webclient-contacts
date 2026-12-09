import type { Router } from 'vue-router'

import { getAccountHash } from '@/features/mail/utils/accountHash'
import { buildMailboxPath } from '@/features/mail/utils/mailFolderLinks'
import { parseMailAccounts } from '@/features/mail/utils/parseMailAccounts'

export function navigateToInboxEmailSearch(
  router: Router,
  mailAccountsSetting: unknown,
  emailSearch: string,
): void {
  if (emailSearch === '') {
    return
  }

  const accounts = parseMailAccounts(mailAccountsSetting)
  const account = accounts[0]

  if (!account) {
    return
  }

  const accountHash = getAccountHash(account.AccountID, account.Email)

  void router.push(
    buildMailboxPath(accountHash, 'INBOX', {
      page: 1,
      search: `email:${emailSearch}`,
    }),
  )
}
