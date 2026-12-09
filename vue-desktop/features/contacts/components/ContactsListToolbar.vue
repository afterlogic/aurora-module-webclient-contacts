<script setup lang="ts">
import { onUnmounted, ref } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { injectContactsListToolbar } from '../composables/contactsListToolbarContext'

const {
  showPersonalContacts,
  groups,
  exportFormats,
  sortList,
  selectedCount,
  isCheckedOrSelected,
  isDeleteVisible,
  visibleShareCommand,
  visibleUnshareCommand,
  visibleRemoveFromGroup,
  isImportAllowed,
  allowComposeMessageToAddresses,
  bSortEnabled,
  visibleImportExport,
  enableExport,
  refreshIndicator,
  resolvedSortBy,
  sortOrderAsc,
  sortOrderDesc,
  isTeamStorageSelected,
  isSelectedAddressbookSharedForReading,
  refreshContactsAndGroups,
  onNewGroupClick,
  onDeleteClick,
  onRemoveFromGroupClick,
  onShareClick,
  onComposeMessageClick,
  onAddContactsToGroupClick,
  onImportClick,
  onExportClick,
  onSortClick,
} = injectContactsListToolbar()

const addToMenuOpen = ref(false)
const importExportMenuOpen = ref(false)
const sortMenuOpen = ref(false)
const addToRootRef = ref<HTMLElement | null>(null)
const importExportRootRef = ref<HTMLElement | null>(null)
const sortRootRef = ref<HTMLElement | null>(null)

let documentClickListener: ((event: MouseEvent) => void) | null = null

function detachDocumentClickListener(): void {
  if (documentClickListener) {
    document.removeEventListener('click', documentClickListener)
    documentClickListener = null
  }
}

function closeMenus(): void {
  addToMenuOpen.value = false
  importExportMenuOpen.value = false
  sortMenuOpen.value = false
  detachDocumentClickListener()
}

function openMenu(menu: 'addTo' | 'importExport' | 'sort'): void {
  const nextAddTo = menu === 'addTo' ? !addToMenuOpen.value : false
  const nextImportExport = menu === 'importExport' ? !importExportMenuOpen.value : false
  const nextSort = menu === 'sort' ? !sortMenuOpen.value : false

  addToMenuOpen.value = nextAddTo
  importExportMenuOpen.value = nextImportExport
  sortMenuOpen.value = nextSort

  if (!nextAddTo && !nextImportExport && !nextSort) {
    detachDocumentClickListener()
    return
  }

  window.setTimeout(() => {
    documentClickListener = (event: MouseEvent) => {
      const roots = [addToRootRef.value, importExportRootRef.value, sortRootRef.value]
      const clickedInside = roots.some((root) => root?.contains(event.target as Node))

      if (!clickedInside) {
        closeMenus()
      }
    }

    document.addEventListener('click', documentClickListener)
  }, 0)
}

function handleDeleteClick(): void {
  if (!isCheckedOrSelected.value) {
    return
  }

  void onDeleteClick()
}

function handleRemoveFromGroupClick(): void {
  if (!isCheckedOrSelected.value) {
    return
  }

  void onRemoveFromGroupClick()
}

function handleAddToGroup(groupUUID: string): void {
  closeMenus()
  void onAddContactsToGroupClick(groupUUID)
}

function handleNewGroupFromDropdown(): void {
  closeMenus()
  onNewGroupClick()
}

function handleExport(format: string): void {
  closeMenus()
  void onExportClick(format)
}

function handleImport(): void {
  closeMenus()
  onImportClick()
}

function handleSort(sortBy: string): void {
  closeMenus()
  onSortClick(sortBy)
}

function handleShareClick(): void {
  if (!isCheckedOrSelected.value) {
    return
  }

  void onShareClick()
}

function handleUnshareClick(): void {
  handleShareClick()
}

onUnmounted(() => {
  detachDocumentClickListener()
})
</script>

<template>
  <div class="toolbar">
    <span class="content">
      <span
        class="item checkstate"
        :class="{ process: refreshIndicator }"
        @click="refreshContactsAndGroups"
      >
        <span class="icon"></span>
      </span>

      <span
        v-if="showPersonalContacts"
        id="selenium_contacts_new_group_button"
        class="item new_group"
        data-test-id="contacts-create-group"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_NEW_GROUP'"
        @click="onNewGroupClick"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_NEW_GROUP') }}</span>
      </span>

      <span
        v-if="allowComposeMessageToAddresses"
        class="item new_message"
        data-test-id="contacts-select-email"
        :class="{ disabled: !isCheckedOrSelected }"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_NEW_MESSAGE'"
        @click="isCheckedOrSelected && onComposeMessageClick()"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_NEW_MESSAGE') }}</span>
      </span>

      <span
        v-if="showPersonalContacts"
        ref="addToRootRef"
        class="item add_to"
        data-test-id="contacts-assign-group"
        :class="{ disabled: !isCheckedOrSelected, expand: addToMenuOpen }"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_ADD_CONTACT_TO'"
        @click.stop="isCheckedOrSelected && openMenu('addTo')"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_ADD_CONTACT_TO') }}</span>
        <span class="icon arrow"></span>
        <span class="dropdown">
          <span class="dropdown_helper">
            <span class="dropdown_arrow"><span></span></span>
            <span class="dropdown_content">
              <span class="scroll-inner">
                <span
                  v-for="group in groups"
                  :key="group.UUID"
                  class="item"
                  @click.stop="handleAddToGroup(group.UUID)"
                >
                  {{ group.Name }}
                </span>
                <span class="item new-group" @click.stop="handleNewGroupFromDropdown">
                  {{ t('CONTACTSWEBCLIENT/ACTION_NEW_GROUP_DROPDOWN') }}
                </span>
              </span>
            </span>
          </span>
        </span>
      </span>

      <span
        v-if="isDeleteVisible"
        class="item delete"
        data-test-id="contacts-menu-delete"
        :class="{ disabled: !isCheckedOrSelected }"
        v-tooltip="'COREWEBCLIENT/ACTION_DELETE'"
        @click="handleDeleteClick"
      >
        <span class="icon"></span>
        <span class="text">{{ t('COREWEBCLIENT/ACTION_DELETE') }}</span>
        <span v-if="selectedCount > 0" class="hint">{{ selectedCount }}</span>
      </span>

      <span
        v-if="visibleRemoveFromGroup"
        class="item remove_from"
        :class="{ disabled: !isCheckedOrSelected }"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_REMOVE_FROM_GROUP'"
        @click="handleRemoveFromGroupClick"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_REMOVE_FROM_GROUP') }}</span>
        <span v-if="selectedCount > 0" class="hint">{{ selectedCount }}</span>
      </span>

      <span
        v-if="visibleShareCommand"
        class="item share-all"
        data-test-id="contacts-menu-share"
        :class="{ disabled: !isCheckedOrSelected }"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_SHARE'"
        @click="handleShareClick"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_SHARE') }}</span>
      </span>

      <span
        v-if="visibleUnshareCommand"
        class="item unshare-all"
        data-test-id="contacts-menu-unshare"
        :class="{ disabled: !isCheckedOrSelected }"
        v-tooltip="'CONTACTSWEBCLIENT/ACTION_UNSHARE'"
        @click="handleUnshareClick"
      >
        <span class="icon"></span>
        <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_UNSHARE') }}</span>
      </span>

      <span
        v-if="bSortEnabled"
        ref="sortRootRef"
        class="item sort"
        :class="{
          sort_asc: sortOrderAsc,
          sort_desc: sortOrderDesc,
          expand: sortMenuOpen,
        }"
        v-tooltip="'COREWEBCLIENT/ACTION_SORT_BY'"
        @click.stop="openMenu('sort')"
      >
        <span class="icon"></span>
        <span class="text">{{ t('COREWEBCLIENT/ACTION_SORT_BY') }}</span>
        <span class="dropdown">
          <span class="dropdown_helper">
            <span class="dropdown_arrow"><span></span></span>
            <span class="dropdown_content">
              <span
                v-for="item in sortList"
                :key="item.sortBy"
                class="item"
                :class="{ selected: resolvedSortBy === item.sortBy }"
                @click.stop="handleSort(item.sortBy)"
              >
                <span>{{ item.label }}</span>
                <span
                  v-if="resolvedSortBy === item.sortBy"
                  class="sort-order-icon"
                  :class="{ 'sort-order-desc-icon': sortOrderDesc }"
                ></span>
              </span>
            </span>
          </span>
        </span>
      </span>

      <span
        v-if="visibleImportExport && isImportAllowed"
        ref="importExportRootRef"
        class="item control"
        data-test-id="contacts-import-export"
        :class="{ expand: importExportMenuOpen }"
        @click.stop="openMenu('importExport')"
      >
        <span class="icon arrow"></span>
        <span class="dropdown">
          <span class="dropdown_helper">
            <span class="dropdown_arrow"><span></span></span>
            <span class="dropdown_content">
              <span
                v-for="format in exportFormats"
                :key="format"
                class="item export"
                data-test-id="contacts-export-item"
                :class="{ disabled: !enableExport }"
                @click.stop="enableExport && handleExport(format)"
              >
                {{
                  t('CONTACTSWEBCLIENT/ACTION_EXPORT_AS', {
                    FORMAT: format.toUpperCase(),
                  })
                }}
              </span>
              <span
                v-if="isImportAllowed"
                class="item import"
                data-test-id="contacts-import"
                @click.stop="handleImport"
              >
                {{ t('COREWEBCLIENT/ACTION_IMPORT') }}
              </span>
            </span>
          </span>
        </span>
      </span>

      <span
        v-for="format in exportFormats"
        :key="`export-${format}`"
        class="item"
        :class="[`export-${format}`, { disabled: !enableExport }]"
        v-show="isTeamStorageSelected || isSelectedAddressbookSharedForReading"
        v-tooltip="
          t('CONTACTSWEBCLIENT/ACTION_EXPORT_AS', {
            FORMAT: format.toUpperCase(),
          })
        "
        @click="enableExport && onExportClick(format)"
      >
        <span class="icon"></span>
        <span class="text">
          {{
            t('CONTACTSWEBCLIENT/ACTION_EXPORT_AS', {
              FORMAT: format.toUpperCase(),
            })
          }}
        </span>
      </span>
    </span>
  </div>
</template>
