<script setup lang="ts">
import { computed, inject } from 'vue'

import AppScrollArea from '@/commons/components/AppScrollArea.vue'
import { t } from '@/commons/i18n/i18n'

import { contactsGroupEditorKey } from '../composables/contactsGroupEditorContext'
import type { useContactsGroupViewer } from '../composables/useContactsGroupViewer'

const props = defineProps<{
  viewer: ReturnType<typeof useContactsGroupViewer>
}>()

const groupEditor = inject(contactsGroupEditorKey, null)

const {
  isGroupViewerVisible,
  group,
  allowComposeMessageToAddresses,
  allowSearchMessagesInInbox,
  isEmptyList,
  groupEmails,
  onEmailToGroupClick,
  onDeleteGroupClick,
  searchMessagesInInbox,
} = props.viewer

function onEditGroupClick(): void {
  groupEditor?.startEditGroup()
}

const isGroupViewerBarVisible = computed(
  () => isGroupViewerVisible.value && groupEditor?.isEditorVisible.value !== true,
)
</script>

<template>
  <div
    v-show="isGroupViewerBarVisible"
    class="middle_bar group"
  >
    <template v-if="group">
      <div class="panel_top">
        <div class="buttons">
          <span
            id="selenium_contacts_delete_group_button"
            class="button clear_button"
            data-test-id="contacts-group-view-delete"
            @click="onDeleteGroupClick()"
          >
            {{ t('CONTACTSWEBCLIENT/ACTION_DELETE_GROUP') }}
          </span>
          <span
            class="button clear_button"
            data-test-id="contacts-group-view-edit"
            @click="onEditGroupClick()"
          >
            {{ t('CONTACTSWEBCLIENT/ACTION_EDIT_GROUP') }}
          </span>
          <span
            class="button"
            :class="{ disabled: isEmptyList }"
            :style="{ display: allowComposeMessageToAddresses ? '' : 'none' }"
            @click="onEmailToGroupClick()"
          >
            {{ t('CONTACTSWEBCLIENT/ACTION_EMAIL_TO_GROUP') }}
          </span>
        </div>
        <h2 class="contacts_heading">
          {{ t('CONTACTSWEBCLIENT/HEADING_VIEW_GROUP') }}
        </h2>
      </div>

      <div class="decor" />

      <div class="panel_center">
        <AppScrollArea>
          <div class="contact_content scroll-inner">
            <div class="contact_data_groups">
              <div class="fields clearfix">
                <div
                  v-if="group.Name !== ''"
                  class="row"
                >
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_GROUP_NAME') }}</span>:
                  </span>
                  <span class="value">{{ group.Name }}</span>
                </div>

                <div v-if="group.IsOrganization">
                  <div
                    v-if="group.Email !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
                    </span>
                    <span
                      v-if="!allowComposeMessageToAddresses"
                      class="mailto_link"
                    >{{ group.Email }}</span>
                    <span
                      v-else
                      class="mailto_link"
                      v-tooltip="'CONTACTSWEBCLIENT/ACTION_EMAIL_TO_CONTACT'"
                      @click="onEmailToGroupClick()"
                    >{{ group.Email }}</span>
                  </div>
                  <div
                    v-if="group.Company !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COMPANY') }}</span>:
                    </span>
                    <span class="value">{{ group.Company }}</span>
                  </div>
                  <div
                    v-if="group.Country !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY') }}</span>:
                    </span>
                    <span class="value">{{ group.Country }}</span>
                  </div>
                  <div
                    v-if="group.State !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE') }}</span>:
                    </span>
                    <span class="value">{{ group.State }}</span>
                  </div>
                  <div
                    v-if="group.City !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                    </span>
                    <span class="value">{{ group.City }}</span>
                  </div>
                  <div
                    v-if="group.Street !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET') }}</span>:
                    </span>
                    <span class="value">{{ group.Street }}</span>
                  </div>
                  <div
                    v-if="group.Zip !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP') }}</span>:
                    </span>
                    <span class="value">{{ group.Zip }}</span>
                  </div>
                  <div
                    v-if="group.Phone !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                    </span>
                    <span class="value">{{ group.Phone }}</span>
                  </div>
                  <div
                    v-if="group.Fax !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>:
                    </span>
                    <span class="value">{{ group.Fax }}</span>
                  </div>
                  <div
                    v-if="group.Web !== ''"
                    class="row"
                  >
                    <span class="label">
                      <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB') }}</span>:
                    </span>
                    <span class="value">{{ group.Web }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-if="allowSearchMessagesInInbox && groupEmails.length > 0"
              class="fields_switcher"
            >
              <span
                class="link"
                @click="searchMessagesInInbox()"
              >
                {{ t('CONTACTSWEBCLIENT/ACTION_SEE_EMAILS_WITH_GROUP') }}
              </span>
            </div>
          </div>
        </AppScrollArea>
      </div>
    </template>
  </div>
</template>
