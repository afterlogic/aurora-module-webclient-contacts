import type { Router } from 'vue-router'

import { getContactsPath } from '../config/hashModuleNames'
import { getContactsLastRouteState } from './contactsLastStorage'
import { buildContactsRoutePath } from './buildContactsRoute'
import { parseContactsRoute } from './parseContactsRoute'

function getContactsRouteSegments(path: string): string[] {
  const basePath = getContactsPath().replace(/\/$/, '')
  const normalizedPath = path.replace(new RegExp(`^${basePath}/?`), '')

  if (!normalizedPath) {
    return []
  }

  return normalizedPath.split('/').filter((segment) => segment.length > 0)
}

function isContactsPath(path: string): boolean {
  return path === getContactsPath() || path.startsWith(`${getContactsPath()}/`)
}

export function navigateToNewContact(router: Router, currentPath: string): void {
  const contactsBasePath = getContactsPath()
  const isOnContactsScreen = isContactsPath(currentPath)

  if (!isOnContactsScreen) {
    const lastRoute = getContactsLastRouteState()

    if (lastRoute.storage === 'team') {
      void router.push(
        buildContactsRoutePath({
          storage: 'personal',
          page: 1,
          action: 'create-contact',
        }),
      )
      return
    }

    void router.push(contactsBasePath).then(() => {
      const storage = lastRoute.storage !== '' ? lastRoute.storage : 'personal'
      const groupUUID = storage === 'group' ? lastRoute.groupUUID : ''

      void router.push(
        buildContactsRoutePath({
          storage,
          groupUUID,
          page: 1,
          action: 'create-contact',
        }),
      )
    })

    return
  }

  const routeState = parseContactsRoute(getContactsRouteSegments(currentPath), {
    storages: [],
    defaultStorage: 'personal',
  })

  if (routeState.storage === 'team') {
    void router.push(
      buildContactsRoutePath({
        storage: 'personal',
        page: 1,
        action: 'create-contact',
      }),
    )
    return
  }

  const storage = routeState.storage !== '' ? routeState.storage : 'personal'
  const groupUUID = storage === 'group' ? routeState.groupUUID : ''

  void router.push(
    buildContactsRoutePath({
      storage,
      groupUUID,
      page: 1,
      action: 'create-contact',
    }),
  )
}
