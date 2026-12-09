<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useContactsSettingsForm } from '../../composables/useContactsSettingsForm'

const { contactsPerPage, contactsPerPageValues, isSaving, save } = useContactsSettingsForm()
</script>

<template>
  <div class="panel_top">
    <h2 class="settings_heading">
      {{ t('CONTACTSWEBCLIENT/ACTION_SHOW_CONTACTS') }}
    </h2>
  </div>
  <div class="panel_center">
    <div class="fields">
      <div class="fieldset">
        <div class="row">
          <span class="label">{{ t('CONTACTSWEBCLIENT/LABEL_CONTACTS_PER_PAGE') }}</span>
          <select v-model.number="contactsPerPage" class="value input">
            <option
              v-for="value in contactsPerPageValues"
              :key="value"
              :value="value"
            >
              {{ value }}
            </option>
          </select>
        </div>
      </div>
      <div class="buttons">
        <span v-if="!isSaving" class="button" @click="save()">
          <span>{{ t('COREWEBCLIENT/ACTION_SAVE') }}</span>
        </span>
        <span v-else class="button">
          <span>{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
