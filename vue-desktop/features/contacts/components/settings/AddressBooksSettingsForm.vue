<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useAddressBooksSettingsForm } from '../../composables/useAddressBooksSettingsForm'

const {
  addressBooks,
  loading,
  addAddressBook,
  editAddressBook,
  deleteAddressBook,
} = useAddressBooksSettingsForm()
</script>

<template>
  <div class="panel_top">
    <h2 class="settings_heading">
      {{ t('CONTACTSWEBCLIENT/HEADING_MANAGE_ADDRESSBOOKS') }}
    </h2>
  </div>
  <div class="panel_center">
    <div v-if="!loading && addressBooks.length === 0" class="fields">
      <div class="fieldset">
        <div class="hint hint_no_margin">
          {{ t('CONTACTSWEBCLIENT/INFO_NO_ADDRESSBOOKS') }}
        </div>
      </div>
    </div>
    <div>
      <div v-if="addressBooks.length > 0" class="items_list simple_list">
        <div
          v-for="addressBook in addressBooks"
          :key="addressBook.EntityId"
          class="item account"
        >
          <span class="link delete" @click="deleteAddressBook(addressBook)">
            {{ t('COREWEBCLIENT/ACTION_DELETE') }}
          </span>
          <span class="link edit" @click="editAddressBook(addressBook)">
            {{ t('CONTACTSWEBCLIENT/ACTION_EDIT') }}
          </span>
          <span class="title">{{ addressBook.DisplayName }}</span>
        </div>
      </div>
      <div class="buttons">
        <span class="button" @click="addAddressBook()">
          <span>{{ t('CONTACTSWEBCLIENT/ACTION_ADD_ADDRESSBOOK') }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
