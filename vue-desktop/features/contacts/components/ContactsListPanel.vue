<script setup lang="ts">
import { ref, watch } from 'vue'

import AppAnimatedList from '@/commons/components/AppAnimatedList.vue'
import AppCenterPanel from '@/commons/components/AppCenterPanel.vue'
import AppPageSwitcher from '@/commons/components/AppPageSwitcher.vue'
import AppPanelBottom from '@/commons/components/AppPanelBottom.vue'
import AppScrollArea from '@/commons/components/AppScrollArea.vue'
import { t } from '@/commons/i18n/i18n'

import ContactsListItem from './ContactsListItem.vue'
import ContactsListToolbar from './ContactsListToolbar.vue'
import { injectContactsListPanel } from '../composables/contactsListPanelContext'
import { useContactsImport } from '../composables/useContactsImport'

const listPanel = injectContactsListPanel()
const {
  isImportAllowed,
  dragActive,
  onFileDragEnter,
  onFileDragLeave,
  onFileDragOver,
  onFileDrop,
} = useContactsImport()

const {
  contacts,
  selectedStorage,
  selectedGroupUUID,
  isSearch,
  isSearchFocused,
  searchInput,
  checkAll,
  checkAllIncomplete,
  visibleInfoEmpty,
  visibleInfoLoading,
  visibleInfoSearchBanner,
  visibleCreateOrImportText,
  visibleDragNDropToGroupText,
  infoCreateOrImport,
  searchText,
  totalCount,
  currentPage,
  contactsPerPage,
  showPagination,
  isOpenPgpEnabled,
  showStorageIndicator,
  onSearchSubmit,
  onClearSearchClick,
  navigateToPage,
  onContactClick,
  onCheckboxClick,
} = listPanel

const scrollAreaRef = ref<InstanceType<typeof AppScrollArea> | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)

watch(searchInputRef, (element) => {
  listPanel.setSearchInputElement(element)
})

watch(
  [selectedStorage, selectedGroupUUID, currentPage, contactsPerPage, () => isSearch.value],
  () => {
    scrollAreaRef.value?.scrollToTop()
  },
)

function onSearchKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    onSearchSubmit()
  }
}
</script>

<template>
  <AppCenterPanel :center-panel-class="{ contacts_panel: true }">
    <template #toolbar>
      <ContactsListToolbar />
    </template>

    <div class="panel_top">
      <label
        class="custom_checkbox"
        data-test-id="contacts-select-all"
        :class="{ checked: checkAll, incomplete: checkAllIncomplete }"
      >
        <span class="icon"></span>
        <input v-model="checkAll" type="checkbox" />
      </label>
      <span class="search_block" data-test-id="contacts-search">
        <span class="input" :class="{ focus: isSearchFocused }">
          <span
            class="icon search"
            :title="t('COREWEBCLIENT/ACTION_SEARCH')"
            @click="onSearchSubmit"
          ></span>
          <input
            ref="searchInputRef"
            v-model="searchInput"
            class="field"
            type="text"
            data-test-id="contacts-search-input"
            @focus="isSearchFocused = true"
            @blur="isSearchFocused = false"
            @keydown="onSearchKeydown"
          />
        </span>
      </span>
    </div>

    <AppScrollArea
      ref="scrollAreaRef"
      scroll-class="unselectable"
      inner-class="contact_list_scroll"
    >
      <div
        class="items_list contact_list"
        data-test-id="contacts-list"
        @dragenter="onFileDragEnter"
        @dragleave="onFileDragLeave"
        @dragover="onFileDragOver"
        @drop="onFileDrop"
      >
        <div v-if="visibleInfoEmpty">
          <span v-if="!isSearch" class="list_notification" data-test-id="contacts-empty">
            <span class="description">{{ t('CONTACTSWEBCLIENT/INFO_NO_CONTACTS') }}</span>
            <span v-if="visibleCreateOrImportText" class="description">{{ infoCreateOrImport }}</span>
            <span v-if="visibleDragNDropToGroupText" class="description">{{
              t('CONTACTSWEBCLIENT/INFO_DRAGNDROP_TO_GROUP')
            }}</span>
          </span>
          <span v-else class="list_notification">
            <span class="link" @click="onClearSearchClick">
              {{ t('COREWEBCLIENT/ACTION_CLEAR_SEARCH') }}
            </span>
            <span class="description">{{ t('CONTACTSWEBCLIENT/INFO_NO_CONTACTS_FOUND') }}</span>
          </span>
        </div>

        <span
          v-if="visibleInfoLoading"
          id="selenium_contacts_loading_info"
          class="list_notification"
        >
          <span class="description">{{ t('CONTACTSWEBCLIENT/INFO_LOADING_CONTACT_LIST') }}</span>
        </span>

        <span v-if="visibleInfoSearchBanner" class="list_notification">
          <span class="link" @click="onClearSearchClick">
            {{ t('COREWEBCLIENT/ACTION_CLEAR_SEARCH') }}
          </span>
          <span class="description">{{ searchText }}</span>
        </span>

        <AppAnimatedList
          :items="contacts"
          :get-key="(contact) => contact.UUID"
          container-class="items_sub_list contact_sub_list"
        >
          <template #default="{ item: contact }">
            <ContactsListItem
              :contact="contact"
              :selected-storage="selectedStorage"
              :is-open-pgp-enabled="isOpenPgpEnabled"
              :show-storage-indicator="showStorageIndicator()"
              @click="onContactClick"
              @checkbox-click="onCheckboxClick"
            />
          </template>
        </AppAnimatedList>

        <!--
          Mask is visual-only. Drag handlers live on the visible parent — a hidden
          mask (visibility:hidden) cannot receive dragenter to activate itself.
        -->
        <div
          v-if="isImportAllowed && dragActive"
          class="uploader_mask active"
        >
          <div class="inner"></div>
        </div>
      </div>
    </AppScrollArea>

    <AppPanelBottom v-if="showPagination" bottom-class="unselectable">
      <AppPageSwitcher
        :current-page="currentPage"
        :total-count="totalCount"
        :per-page="contactsPerPage"
        @page-change="(page) => navigateToPage(page)"
      />
    </AppPanelBottom>
  </AppCenterPanel>
</template>
