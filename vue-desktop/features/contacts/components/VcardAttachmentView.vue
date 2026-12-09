<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useVcardAttachment } from '../composables/useVcardAttachment'

const { visible, vcard, isJustSaved, isAdding, addContact } = useVcardAttachment()
</script>

<template>
  <div v-if="visible && vcard" class="appointment">
    <div class="fields">
      <div class="row">
        <div v-if="!vcard.exists" class="buttons">
          <span class="button" @click="addContact()">
            {{ t('CONTACTSWEBCLIENT/ACTION_ADD_VCARD') }}
          </span>
        </div>
        <span v-else>
          <span v-if="isJustSaved">
            {{ t('CONTACTSWEBCLIENT/REPORT_CONTACT_SUCCESSFULLY_ADDED') }}
          </span>
          <span v-else-if="!isAdding">
            {{ t('CONTACTSWEBCLIENT/REPORT_CONTACT_EXISTS') }}
          </span>
        </span>
      </div>
      <div class="row">
        <span class="label">{{ t('COREWEBCLIENT/LABEL_NAME') }}</span>:
        <span>{{ vcard.name }}</span>
      </div>
      <div class="row">
        <span class="label">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
        <span>{{ vcard.email }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  name: 'VcardAttachmentView',
}
</script>
