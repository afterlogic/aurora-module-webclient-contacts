<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useContactsGroupsToolbar } from '../composables/useContactsGroupsToolbar'

const { isEnableCreateContact, onNewContactClick } = useContactsGroupsToolbar()
</script>

<template>
  <div class="buttons big_single_button">
    <span
      id="selenium_contacts_new_button"
      class="button"
      data-test-id="contacts-create-fab"
      :class="{ disabled: !isEnableCreateContact }"
      @click="isEnableCreateContact && onNewContactClick()"
    >
      {{ t('CONTACTSWEBCLIENT/ACTION_NEW_CONTACT') }}
    </span>
  </div>
</template>
