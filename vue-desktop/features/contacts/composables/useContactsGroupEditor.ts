import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { queryClient } from '@/api-client'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import { useContactsRoute } from './useContactsRoute'
import { useCreateGroupMutation } from '../queries/createGroup.mutation'
import { CONTACTS_GROUPS_QUERY_KEY } from '../queries/getGroups.query'
import { useUpdateGroupMutation } from '../queries/updateGroup.mutation'
import type { ContactGroupDetail } from '../types/contactGroupDetail'
import type { ContactGroupEditorForm } from '../types/contactGroupDetail'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import {
  buildGroupApiPayload,
  canSaveGroupEditorForm,
  createEmptyGroupEditorForm,
  groupDetailToEditorForm,
} from '../utils/groupEditorForm'

interface UseContactsGroupEditorOptions {
  sourceGroup: { value: ContactGroupDetail | null }
  refetchGroup: () => Promise<unknown>
  getCheckedContactUuids: () => string[]
  ensureSelectedContactChecked: () => void
}

export function useContactsGroupEditor(options: UseContactsGroupEditorOptions) {
  const router = useRouter()
  const { showError, showReport } = useReportPanel()
  const { routeState } = useContactsRoute()

  const createGroupMutation = useCreateGroupMutation()
  const updateGroupMutation = useUpdateGroupMutation()

  const isEdited = ref(false)
  const nameFocused = ref(false)

  const form = reactive<ContactGroupEditorForm>(createEmptyGroupEditorForm())

  const routeAction = computed(() => routeState.value.action)
  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)

  const isNew = computed(() => routeAction.value === 'create-group' || form.UUID === '')

  const isEditorVisible = computed(
    () => routeAction.value === 'create-group' || isEdited.value,
  )

  const isSaving = computed(
    () => createGroupMutation.isPending.value || updateGroupMutation.isPending.value,
  )

  const newContactsInGroupCount = computed(() => options.getCheckedContactUuids().length)

  const newContactsInGroupHint = computed(() => {
    const count = newContactsInGroupCount.value

    if (!isNew.value || count <= 0) {
      return ''
    }

    return t('CONTACTSWEBCLIENT/INFO_NEW_GROUP_CONTACTS_PLURAL', { COUNT: String(count) }, '', count)
  })

  watch(
    routeAction,
    (action) => {
      if (action === 'create-group') {
        options.ensureSelectedContactChecked()
        startNewGroup()
        return
      }

      if (!isEdited.value) {
        resetEditorState()
      }
    },
    { immediate: true },
  )

  watch(selectedGroupUUID, () => {
    if (isEdited.value && routeAction.value !== 'create-group') {
      isEdited.value = false
      resetEditorState()
    }
  })

  function resetEditorState(): void {
    Object.assign(form, createEmptyGroupEditorForm())
    isEdited.value = false
    nameFocused.value = false
  }

  function startNewGroup(): void {
    resetEditorState()
    isEdited.value = true
    nameFocused.value = true
  }

  function startEditGroup(): void {
    const group = options.sourceGroup.value

    if (!group) {
      return
    }

    Object.assign(form, groupDetailToEditorForm(group))
    isEdited.value = true
    nameFocused.value = false
  }

  async function invalidateGroupQueries(): Promise<void> {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetGroup'] }),
      queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY }),
    ])
  }

  async function save(): Promise<void> {
    if (isSaving.value) {
      return
    }

    if (!canSaveGroupEditorForm(form)) {
      showError(t('CONTACTSWEBCLIENT/ERROR_EMAIL_OR_NAME_BLANK'))
      return
    }

    const checkedContactUuids = options.getCheckedContactUuids()

    try {
      if (isNew.value) {
        const payload = buildGroupApiPayload(form, checkedContactUuids)
        const createdUUID = await createGroupMutation.mutateAsync(payload)

        await invalidateGroupQueries()
        isEdited.value = false

        if (createdUUID !== '') {
          await router.push(
            buildContactsRoutePath({
              storage: 'group',
              groupUUID: createdUUID,
              search: '',
              page: 1,
            }),
          )
        } else {
          await router.push(
            buildContactsRoutePath({
              storage: selectedStorage.value,
              groupUUID: selectedGroupUUID.value,
              search: routeState.value.search,
              page: routeState.value.page,
            }),
          )
        }

        showReport(t('CONTACTSWEBCLIENT/REPORT_GROUP_SUCCESSFULLY_ADDED'))
        return
      }

      const payload = buildGroupApiPayload(form, null)
      await updateGroupMutation.mutateAsync(payload)
      await invalidateGroupQueries()
      isEdited.value = false
      await options.refetchGroup()
      showReport(t('CONTACTSWEBCLIENT/REPORT_GROUP_SUCCESSFULLY_ADDED'))
    } catch {
      // API errors are handled inside mutations.
    }
  }

  async function cancel(): Promise<void> {
    if (isSaving.value) {
      return
    }

    if (isNew.value) {
      resetEditorState()
      router.back()
      return
    }

    if (isEdited.value) {
      isEdited.value = false
      resetEditorState()
      await options.refetchGroup()
    }
  }

  return {
    isEditorVisible,
    isNew,
    isEdited,
    isSaving,
    nameFocused,
    form,
    newContactsInGroupHint,
    startEditGroup,
    save,
    cancel,
  }
}
