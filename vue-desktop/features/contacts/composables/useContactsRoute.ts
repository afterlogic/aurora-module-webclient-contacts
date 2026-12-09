import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getContactsPath } from '../config/hashModuleNames'
import { setContactsLastRouteState } from '../utils/contactsLastStorage'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'
import { parseContactsRoute } from '../utils/parseContactsRoute'

function getRouteSegments(routePath: string): string[] {
  const basePath = getContactsPath().replace(/\/$/, '')
  const normalizedPath = routePath.replace(new RegExp(`^${basePath}/?`), '')

  if (!normalizedPath) {
    return []
  }

  return normalizedPath.split('/').filter((segment) => segment.length > 0)
}

export function useContactsRoute() {
  const route = useRoute()
  const { defaultStorage } = useContactsSettings()
  const { storages, checkStorageExists } = useContactsStorages()

  const routeState = computed(() =>
    parseContactsRoute(getRouteSegments(route.path), {
      storages: storages.value,
      defaultStorage: defaultStorage.value,
    }),
  )

  const storageClass = computed(() => `storage_${routeState.value.storage}`)
  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)

  watch(
    routeState,
    (state) => {
      if (route.path.startsWith(getContactsPath())) {
        setContactsLastRouteState({
          storage: state.storage,
          groupUUID: state.storage === 'group' ? state.groupUUID : '',
        })
      }
    },
    { immediate: true },
  )

  return {
    routeState,
    storageClass,
    selectedStorage,
    selectedGroupUUID,
    checkStorageExists,
  }
}
