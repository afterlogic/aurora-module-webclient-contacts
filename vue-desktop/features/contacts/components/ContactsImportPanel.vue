<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useContactsImport } from '../composables/useContactsImport'

const {
  isImportVisible,
  importing,
  extensionInfo,
  importContactsLink,
  acceptFormats,
  fileInputRef,
  onImportButtonClick,
  onFileInputChange,
} = useContactsImport()
</script>

<template>
  <div
    v-show="isImportVisible"
    class="middle_bar import"
  >
    <div class="panel_top">
      <h2 class="contacts_heading">
        {{ t('CONTACTSWEBCLIENT/HEADING_IMPORT_CONTACTS') }}
      </h2>
    </div>

    <div class="decor" />

    <div class="panel_center">
      <div class="contact_content">
        <div class="contact_data_groups">
          <div class="fields clearfix">
            <div class="hint">
              <span>{{ extensionInfo }}</span>
            </div>
            <div class="row">
              <div class="buttons buttons_inline">
                <span
                  v-show="!importing"
                  class="button import"
                  data-test-id="contacts-import-file"
                  @click="onImportButtonClick"
                >
                  {{ t('COREWEBCLIENT/ACTION_IMPORT') }}
                </span>
                <span
                  v-show="importing"
                  class="button import"
                  style="position: relative;"
                >
                  {{ t('COREWEBCLIENT/ACTION_IMPORT_IN_PROGRESS') }}
                </span>
              </div>
            </div>
            <div
              v-if="importContactsLink !== ''"
              class="row"
            >
              <a
                class="link"
                :href="importContactsLink"
                target="_blank"
              >
                <span>{{ t('CONTACTSWEBCLIENT/ACTION_LEARN_MORE_CSV') }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <input
      ref="fileInputRef"
      type="file"
      style="display: none;"
      :accept="acceptFormats"
      @change="onFileInputChange"
    />
  </div>
</template>
