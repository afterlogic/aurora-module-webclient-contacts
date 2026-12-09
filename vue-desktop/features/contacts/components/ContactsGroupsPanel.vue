<script setup lang="ts">
import AppLeftPanel from '@/commons/components/AppLeftPanel.vue'
import AppPanelBottom from '@/commons/components/AppPanelBottom.vue'
import { t } from '@/commons/i18n/i18n'

import ShareAddressbookControl from '@/features/shared-contacts/components/ShareAddressbookControl.vue'

import ContactsDropTitle from './ContactsDropTitle.vue'
import ContactsGroupsToolbar from './ContactsGroupsToolbar.vue'
import { injectContactsDragDrop } from '../composables/contactsDragDropContext'
import { useContactsGroupsPanel } from '../composables/useContactsGroupsPanel'

const {
  customAddressBooks,
  groups,
  showAllContacts,
  showPersonalContacts,
  showSharedToAllContacts,
  showTeamContacts,
  showGroupsSection,
  isTeamStorageSelected,
  manageAddressBooksHash,
  getStorageDisplayName,
  personalAddressBook,
  isStorageSelected,
  isGroupSelected,
  changeGroupType,
  onViewGroupClick,
  onStorageItemClick,
} = useContactsGroupsPanel()

const { isStorageDropDisabled } = injectContactsDragDrop()
</script>

<template>
  <AppLeftPanel left-panel-class="groups_panel" data-splitter="groups">
    <template #actions>
      <ContactsGroupsToolbar />
    </template>

    <template #list>
      <div class="items_list">
        <div
          v-if="showAllContacts"
          class="item canSelect"
          data-test-id="contacts-storage-item"
          :class="{ selected: isStorageSelected('all') }"
          @click="onStorageItemClick('all')"
        >
          <span class="title" @click.stop="changeGroupType('all')">
            <span class="name fadeout">
              <span class="icon"></span>{{ ' ' }}<span class="text animGoal">{{ getStorageDisplayName('all') }}</span>
            </span>
          </span>
        </div>

        <div
          v-if="showPersonalContacts"
          class="item canSelect"
          data-test-id="contacts-storage-item"
          :class="{ selected: isStorageSelected('personal') }"
          @click="onStorageItemClick('personal')"
        >
          <ContactsDropTitle
            :zone-data="{ type: 'storage', targetId: 'personal' }"
            :disabled="isStorageDropDisabled"
            @click.stop="changeGroupType('personal')"
          >
            <span id="selenium_contacts_personal_button" class="name fadeout">
              <span class="icon type1"></span>{{ ' ' }}<span class="text animGoal">{{ getStorageDisplayName('personal') }}</span>
            </span>
            <ShareAddressbookControl :addressbook="personalAddressBook" />
          </ContactsDropTitle>
        </div>

        <div
          v-if="showSharedToAllContacts"
          class="item canSelect"
          data-test-id="contacts-storage-item"
          :class="{ selected: isStorageSelected('shared') }"
          @click="onStorageItemClick('shared')"
        >
          <ContactsDropTitle
            :zone-data="{ type: 'storage', targetId: 'shared' }"
            :disabled="isStorageDropDisabled"
            @click.stop="changeGroupType('shared')"
          >
            <span class="name fadeout">
              <span class="icon type3"></span>{{ ' ' }}<span class="text animGoal">{{ getStorageDisplayName('shared') }}</span>
            </span>
          </ContactsDropTitle>
        </div>

        <div
          v-if="showTeamContacts"
          class="item canSelect"
          data-test-id="contacts-storage-item"
          :class="{ selected: isTeamStorageSelected }"
          @click="onStorageItemClick('team')"
        >
          <span class="title" @click.stop="changeGroupType('team')">
            <span class="name fadeout">
              <span class="icon type2"></span>{{ ' ' }}<span class="text animGoal">{{ getStorageDisplayName('team') }}</span>
            </span>
          </span>
        </div>

        <div
          v-for="addressBook in customAddressBooks"
          :key="addressBook.Id"
          class="item canSelect"
          data-test-id="contacts-storage-item"
          :class="{ selected: isStorageSelected(addressBook.Id) }"
          @click="onStorageItemClick(addressBook.Id)"
        >
          <ContactsDropTitle
            :zone-data="{ type: 'storage', targetId: addressBook.Id }"
            :disabled="isStorageDropDisabled"
            @click.stop="changeGroupType(addressBook.Id)"
          >
            <span class="name fadeout">
              <span class="icon type1"></span>{{ ' ' }}<span class="text animGoal">{{ addressBook.DisplayName }}</span>
            </span>
            <ShareAddressbookControl :addressbook="addressBook" />
          </ContactsDropTitle>
        </div>

        <div v-if="showGroupsSection">
          <div class="section_title fadeout">
            {{ t('CONTACTSWEBCLIENT/HEADING_GROUPS') }}
          </div>
          <div class="items_section">
            <div
              v-for="group in groups"
              :key="group.UUID"
              class="item canSelect"
              :data-test-id="'contacts-group-item'"
              :class="{ selected: isGroupSelected(group.UUID) }"
            >
              <ContactsDropTitle
                :zone-data="{ type: 'group', targetId: group.UUID }"
                :disabled="isGroupSelected(group.UUID)"
                @click="onViewGroupClick(group.UUID)"
              >
                <span class="name fadeout">
                  <span class="icon type4"></span>{{ ' ' }}<span class="text animGoal">{{ group.Name }}</span>
                </span>
              </ContactsDropTitle>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <AppPanelBottom>
        <div v-if="manageAddressBooksHash !== '#'" class="manage_folders">
          <a :href="manageAddressBooksHash">
            {{ t('CONTACTSWEBCLIENT/ACTION_MANAGE_ADDRESSBOOKS') }}
          </a>
        </div>
      </AppPanelBottom>
    </template>
  </AppLeftPanel>
</template>
