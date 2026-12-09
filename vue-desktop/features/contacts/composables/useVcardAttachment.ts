import { useQueryClient } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'

import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { useMailMessageViewerContext } from '@/features/mail/composables/useMailMessageViewerContext'

import { useAddContactsFromFileMutation } from '../queries/addContactsFromFile.mutation'
import type { MailVcardAttachment } from '../types/mailVcard'
import { parseMailVcardFromExtend } from '../utils/parseMailVcard'
import {
  getVcardCacheEntry,
  markVcardsExistentByFile,
  setVcardCacheEntry,
  updateVcardUid,
  useVcardCacheVersion,
} from '../utils/vcardAttachmentCache'

const JUST_SAVED_TIMEOUT_MS = 20000

function mergeVcardWithCache(parsed: MailVcardAttachment): MailVcardAttachment {
  const cached = getVcardCacheEntry(parsed.file)

  if (!cached) {
    return parsed
  }

  return {
    ...parsed,
    uid: cached.uid !== '' ? cached.uid : parsed.uid,
    exists: cached.exists,
  }
}

export function useVcardAttachment() {
  const viewer = useMailMessageViewerContext()
  const addContactsMutation = useAddContactsFromFileMutation()
  const headerStore = useAppHeaderStore()
  const queryClient = useQueryClient()
  const vcardCacheVersion = useVcardCacheVersion()

  const vcard = ref<MailVcardAttachment | null>(null)
  const isJustSaved = ref(false)

  let justSavedTimeoutId: ReturnType<typeof setTimeout> | null = null

  const visible = computed(
    () => isAppModuleConfigured('contacts') && vcard.value != null,
  )

  function clearJustSavedTimeout(): void {
    if (justSavedTimeoutId != null) {
      clearTimeout(justSavedTimeoutId)
      justSavedTimeoutId = null
    }
  }

  function scheduleJustSavedReset(): void {
    clearJustSavedTimeout()
    justSavedTimeoutId = setTimeout(() => {
      isJustSaved.value = false
      justSavedTimeoutId = null
    }, JUST_SAVED_TIMEOUT_MS)
  }

  function syncVcardFromMessage(): void {
    const message = viewer.message.value

    if (!message) {
      vcard.value = null
      return
    }

    const parsed = parseMailVcardFromExtend(message.extend)

    if (!parsed || parsed.file === '') {
      vcard.value = null
      return
    }

    const cached = getVcardCacheEntry(parsed.file)

    if (cached) {
      vcard.value = mergeVcardWithCache(parsed)
      return
    }

    vcard.value = parsed
    setVcardCacheEntry(parsed.file, {
      uid: parsed.uid,
      exists: parsed.exists,
    })
  }

  watch(
    () => [viewer.message.value?.longUid, vcardCacheVersion.value] as const,
    () => {
      syncVcardFromMessage()
    },
    { immediate: true },
  )

  async function addContact(): Promise<void> {
    const current = vcard.value

    if (!current || current.file === '' || addContactsMutation.isPending.value) {
      return
    }

    // Optimistic: contact appears as added immediately (button → exists state).
    markVcardsExistentByFile(current.file)
    vcard.value = { ...current, exists: true }
    // Legacy `VcardModel.addContact` → `HeaderItemView.recivedAnim(true)`
    headerStore.triggerReceivedAnim('contacts')

    try {
      const result = await addContactsMutation.mutateAsync({ File: current.file })

      // Success report is not optimistic — only after the request succeeds.
      isJustSaved.value = true
      scheduleJustSavedReset()

      if (result.ImportedUids.length === 1) {
        const uid = result.ImportedUids[0]

        if (uid) {
          updateVcardUid(current.file, uid)
          vcard.value = {
            ...vcard.value,
            uid,
            exists: true,
          }
        }
      }

      await queryClient.invalidateQueries({
        queryKey: ['Contacts', 'GetContactsByEmails'],
      })
    } catch {
      setVcardCacheEntry(current.file, {
        uid: current.uid,
        exists: false,
      })
      vcard.value = { ...current, exists: false }
      isJustSaved.value = false
      clearJustSavedTimeout()
    }
  }

  return {
    visible,
    vcard,
    isJustSaved,
    isAdding: computed(() => addContactsMutation.isPending.value),
    addContact,
  }
}
