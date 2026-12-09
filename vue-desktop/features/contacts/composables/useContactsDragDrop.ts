import { makeDroppable, type IDragEvent } from '@vue-dnd-kit/core'
import { computed, inject, ref, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import { queryClient } from '@/api-client'

import { CONTACTS_DND_GROUP } from '../config/dragDrop'
import { contactsDragDropKey } from './contactsDragDropContext'
import type { ContactsListPanelContext } from './contactsListPanelContext'
import { contactsListPanelKey } from './contactsListPanelContext'
import {
  isReceivedAnim,
  receivedAnimTargets,
  triggerReceivedAnim,
} from './contactsReceivedAnim'
import { useContactsRoute } from './useContactsRoute'
import { useAddContactsToGroupMutation } from '../queries/addContactsToGroup.mutation'
import { CONTACTS_GROUPS_QUERY_KEY } from '../queries/getGroups.query'
import { useMoveContactsToStorageMutation } from '../queries/moveContactsToStorage.mutation'
import { useUpdateSharedContactsMutation } from '../queries/updateSharedContacts.mutation'
import type { ContactsDragData, ContactsDropZoneData } from '../types/contactsDragDrop'
import {
  removeContactsFromContactsListQueries,
  restoreContactsListQueries,
  snapshotContactsListQueries,
} from '../utils/contactsListCache'
import { invalidateContactsAfterSharedToggle } from '../utils/sharedContactsMutation'

function isSharedWithAllToggle(fromStorage: string, toStorage: string): boolean {
  return (
    (fromStorage === 'personal' && toStorage === 'shared') ||
    (fromStorage === 'shared' && toStorage === 'personal')
  )
}

function extractDragData(event: IDragEvent): ContactsDragData | null {
  const firstItem = event.draggedItems[0]

  if (!firstItem) {
    return null
  }

  const data = firstItem.data as ContactsDragData | undefined

  if (!data || data.contactUuids.length === 0 || data.fromStorage === '') {
    return null
  }

  return data
}

export function useContactsDragDrop(providedListPanel?: ContactsListPanelContext) {
  const injectedListPanel = inject(contactsListPanelKey)
  const resolvedListPanel = providedListPanel ?? injectedListPanel

  if (!resolvedListPanel) {
    throw new Error('useContactsDragDrop requires contactsListPanelKey provider or listPanel argument')
  }

  const listPanel = resolvedListPanel
  const { routeState } = useContactsRoute()

  const addContactsToGroupMutation = useAddContactsToGroupMutation()
  const moveContactsToStorageMutation = useMoveContactsToStorageMutation()
  const updateSharedContactsMutation = useUpdateSharedContactsMutation()

  const dragContactUuid = ref<string | null>(null)

  const selectedStorage = computed(() => routeState.value.storage)

  const isStorageDropDisabled = computed(() => selectedStorage.value === 'team')

  function isGroupDropDisabled(groupUUID: string): boolean {
    return (
      selectedStorage.value === 'group' && routeState.value.groupUUID === groupUUID
    )
  }

  function prepareDragContact(contactUuid: string): void {
    dragContactUuid.value = contactUuid
    listPanel.checkContactUuid(contactUuid)

    const selectedUuid = listPanel.selectedContactUUID.value

    if (selectedUuid !== '' && !listPanel.getCheckedContactUuids().includes(selectedUuid)) {
      listPanel.checkContactUuid(selectedUuid)
    }
  }

  function finishDragContact(): void {
    dragContactUuid.value = null
  }

  function buildDragData(): ContactsDragData {
    const uuids = new Set(listPanel.getCheckedContactUuids())

    const selectedUuid = listPanel.selectedContactUUID.value

    if (selectedUuid !== '') {
      uuids.add(selectedUuid)
    }

    if (dragContactUuid.value !== null && dragContactUuid.value !== '') {
      uuids.add(dragContactUuid.value)
    }

    const contactUuids = [...uuids]
      .map((uuid) => listPanel.contacts.value.find((contact) => contact.UUID === uuid))
      .filter(
        (contact): contact is NonNullable<typeof contact> =>
          contact != null && !contact.ReadOnly && !contact.IsGroup,
      )
      .map((contact) => contact.UUID)
      .filter((uuid) => uuid !== '')

    return {
      fromStorage: selectedStorage.value,
      contactUuids,
    }
  }

  async function refreshAfterDrop(): Promise<void> {
    await Promise.all([
      listPanel.contactsQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetStorages'] }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
    ])
  }

  async function dropOnGroup(groupUUID: string, dragData: ContactsDragData): Promise<void> {
    if (groupUUID === '' || dragData.contactUuids.length === 0) {
      return
    }

    // Legacy: oGroup.recivedAnim(true) before the request.
    triggerReceivedAnim(`group:${groupUUID}`)

    try {
      await addContactsToGroupMutation.mutateAsync({
        GroupUUID: groupUUID,
        ContactUUIDs: dragData.contactUuids,
      })

      listPanel.clearCheckedUuids()
      await refreshAfterDrop()

      if (listPanel.selectedContactUUID.value !== '') {
        await queryClient.invalidateQueries({
          queryKey: ['Contacts', 'GetContact', { UUID: listPanel.selectedContactUUID.value }],
        })
      }
    } catch {
      // API errors are handled inside mutations.
    }
  }

  async function dropOnStorage(storageId: string, dragData: ContactsDragData): Promise<void> {
    if (
      storageId === '' ||
      dragData.contactUuids.length === 0 ||
      dragData.fromStorage === storageId
    ) {
      return
    }

    // Legacy: recivedAnimPersonal / recivedAnimShared before the request.
    triggerReceivedAnim(`storage:${storageId}`)

    const fromStorage = dragData.fromStorage
    const isSharedToggle = isSharedWithAllToggle(fromStorage, storageId)
    const listSnapshots =
      fromStorage !== 'all' ? snapshotContactsListQueries(queryClient) : null

    if (dragData.contactUuids.includes(listPanel.selectedContactUUID.value)) {
      listPanel.navigateToRoute({
        contactUUID: '',
        action: '',
      })
    }

    // Optimistic UI: remove from the current storage list immediately.
    if (listSnapshots != null) {
      removeContactsFromContactsListQueries(
        queryClient,
        dragData.contactUuids,
        fromStorage,
      )
    }

    try {
      if (isSharedToggle) {
        await updateSharedContactsMutation.mutateAsync({
          UUIDs: dragData.contactUuids,
        })
      } else {
        await moveContactsToStorageMutation.mutateAsync({
          FromStorage: fromStorage,
          ToStorage: storageId,
          UUIDs: dragData.contactUuids,
        })
      }

      listPanel.clearCheckedUuids()

      if (isSharedToggle) {
        await invalidateContactsAfterSharedToggle(queryClient, dragData.contactUuids, {
          waitForListCollapse: fromStorage !== 'all',
        })
      } else {
        await refreshAfterDrop()
      }
    } catch {
      if (listSnapshots != null) {
        restoreContactsListQueries(queryClient, listSnapshots)
      }
    }
  }

  function handleDrop(event: IDragEvent): boolean {
    const dragData = extractDragData(event)
    const zoneData = event.dropZone?.data as ContactsDropZoneData | undefined

    if (!dragData || !zoneData) {
      return false
    }

    if (zoneData.type === 'group') {
      void dropOnGroup(zoneData.targetId, dragData)
      return true
    }

    void dropOnStorage(zoneData.targetId, dragData)
    return true
  }

  return {
    selectedStorage,
    isStorageDropDisabled,
    isGroupDropDisabled,
    isReceivedAnim,
    receivedAnimTargets,
    triggerReceivedAnim,
    prepareDragContact,
    finishDragContact,
    buildDragData,
    handleDrop,
  }
}

export function useContactsDropZone(
  elementRef: Ref<HTMLElement | null>,
  options: {
    zoneData: MaybeRefOrGetter<ContactsDropZoneData>
    disabled?: MaybeRefOrGetter<boolean>
  },
) {
  const dragDrop = inject(contactsDragDropKey)

  if (!dragDrop) {
    throw new Error('useContactsDropZone requires contactsDragDropKey provider')
  }

  const isZoneDisabled = computed(() => toValue(options.disabled) ?? false)

  // vue-dnd-kit stores `disabled` on the entity as-is and truth-checks it without
  // unwrapping Refs/ComputedRefs. A ComputedRef object is always truthy, so the zone
  // would stay permanently disabled. Keep a plain boolean false here and enforce
  // disable logic ourselves for hover + drop.
  const { isDragOver, isAllowed } = makeDroppable(elementRef, {
    groups: [CONTACTS_DND_GROUP],
    disabled: false,
    data: () => toValue(options.zoneData),
    events: {
      onDrop: (event) => {
        if (isZoneDisabled.value) {
          return false
        }

        return dragDrop.handleDrop(event)
      },
    },
  })

  const isDropHover = computed(
    () => !isZoneDisabled.value && isDragOver.value != null,
  )

  return {
    isDragOver: isDropHover,
    isAllowed,
  }
}
