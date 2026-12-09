<script setup lang="ts">
import { watch } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { useEditAddressBookPopup } from '../../composables/useEditAddressBookPopup'

const props = defineProps<{
  entityId: number | null
  displayName: string
}>()

defineOptions({
  name: 'EditAddressBookPopup',
})

const {
  nameInputRef,
  addressBookName,
  addressBookNameFocused,
  createMode,
  isSaving,
  cancelPopup,
  save,
} = useEditAddressBookPopup(props)

watch(
  addressBookNameFocused,
  async (focused) => {
    if (!focused) {
      return
    }

    nameInputRef.value?.focus()
    addressBookNameFocused.value = false
  },
  { immediate: true },
)
</script>

<template>
  <span v-if="createMode" class="popup_heading">
    {{ t('CONTACTSWEBCLIENT/HEADING_CREATE_ADDRESSBOOK') }}
  </span>
  <span v-else class="popup_heading">
    {{ t('CONTACTSWEBCLIENT/HEADING_EDIT_ADDRESSBOOK') }}
  </span>

  <div class="fields">
    <div class="row">
      <span class="label">{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESSBOOK_NAME') }}</span>
      <input
        ref="nameInputRef"
        v-model="addressBookName"
        class="value input"
        type="text"
        spellcheck="false"
        maxlength="30"
      />
    </div>
    <div class="buttons">
      <span
        v-if="createMode && !isSaving"
        class="button"
        @click="save()"
      >
        {{ t('COREWEBCLIENT/ACTION_CREATE') }}
      </span>
      <span v-else-if="createMode && isSaving" class="button">
        {{ t('COREWEBCLIENT/ACTION_CREATE_IN_PROGRESS') }}
      </span>
      <span
        v-else-if="!createMode && !isSaving"
        class="button"
        @click="save()"
      >
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span v-else-if="!createMode && isSaving" class="button">
        {{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}
      </span>
      <span
        v-if="!isSaving"
        class="button secondary_button"
        @click="cancelPopup"
      >
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
