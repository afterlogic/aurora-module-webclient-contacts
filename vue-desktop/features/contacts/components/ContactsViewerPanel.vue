<script setup lang="ts">
import { computed, provide } from 'vue'

import AppPanel from '@/commons/components/AppPanel.vue'
import AppScrollArea from '@/commons/components/AppScrollArea.vue'
import { t } from '@/commons/i18n/i18n'

import ContactPgpKeyControls from '@/features/openpgp/components/ContactPgpKeyControls.vue'

import { getVisibleContactsViewerCustomCommands } from '../utils/contactsViewerCustomCommands'
import ContactsContactEditor from './ContactsContactEditor.vue'
import ContactsGroupEditor from './ContactsGroupEditor.vue'
import ContactsGroupViewer from './ContactsGroupViewer.vue'
import ContactsImportPanel from './ContactsImportPanel.vue'
import { contactsContactEditorKey } from '../composables/contactsContactEditorContext'
import { contactsGroupEditorKey } from '../composables/contactsGroupEditorContext'
import { injectContactsListPanel } from '../composables/contactsListPanelContext'
import { useContactsContactEditor } from '../composables/useContactsContactEditor'
import { useContactsGroupEditor } from '../composables/useContactsGroupEditor'
import { useContactsGroupViewer } from '../composables/useContactsGroupViewer'
import { useContactsViewer } from '../composables/useContactsViewer'
import { useGetContactGroupsQuery } from '../queries/getGroups.query'

const listPanel = injectContactsListPanel()
const groupsQuery = useGetContactGroupsQuery()

const viewer = useContactsViewer()

const editor = useContactsContactEditor({
  sourceContact: viewer.contact,
  refetchContact: viewer.refetchContact,
  getCurrentPgpFlags: viewer.getCurrentPgpFlags,
})

const groupViewer = useContactsGroupViewer({
  contacts: listPanel.contacts,
  isEmptyList: listPanel.isEmptyList,
})

const groupEditor = useContactsGroupEditor({
  sourceGroup: groupViewer.group,
  refetchGroup: groupViewer.refetchGroup,
  getCheckedContactUuids: listPanel.getCheckedContactUuids,
  ensureSelectedContactChecked: listPanel.ensureSelectedContactChecked,
})

provide(contactsContactEditorKey, editor)
provide(contactsGroupEditorKey, groupEditor)

const {
  isViewerVisible,
  contact,
  isContactLoading,
  fullEmail,
  hasEmails,
  personalIsEmpty,
  businessIsEmpty,
  otherIsEmpty,
  pgpSettingsEmpty,
  publicPgpKey,
  publicPgpKeyView,
  pgpEncryptMessages,
  pgpSignMessages,
  showEncryptSignFlags,
  isSavingPgpFlags,
  groupsInContactView,
  viewerPanelClass,
  allowComposeMessageToAddresses,
  allowSearchMessagesInInbox,
  allowSendThisContact,
  allowEditContact,
  isOpenPgpEnabled,
  isExternalLink,
  onEmailToContactClick,
  onSendThisContactClick,
  onViewGroupClick,
  searchMessagesInInbox,
  removePublicPgpKey,
  saveEncryptSignFlags,
} = viewer

const isContactViewerBarVisible = computed(
  () =>
    isViewerVisible.value &&
    !editor.isEditorVisible.value &&
    !groupEditor.isEditorVisible.value,
)

const visibleCustomCommands = computed(() => {
  const contactValue = contact.value

  if (!contactValue) {
    return []
  }

  return getVisibleContactsViewerCustomCommands(contactValue)
})
</script>

<template>
  <AppPanel
    variant="viewer"
    :panel-class="['contact_viewer', viewerPanelClass]"
  >
    <div
      v-show="isContactViewerBarVisible"
      class="middle_bar contact"
      data-test-id="contacts-view"
    >
      <template v-if="contact">
        <div class="panel_top">
          <div class="buttons">
            <span
              v-if="allowSendThisContact && allowComposeMessageToAddresses"
              class="button"
              @click="onSendThisContactClick"
            >
              {{ t('CONTACTSWEBCLIENT/ACTION_SEND_CONTACT') }}
            </span>
            <span
              v-if="hasEmails && allowComposeMessageToAddresses"
              class="button last_button"
              @click="onEmailToContactClick"
            >
              {{ t('CONTACTSWEBCLIENT/ACTION_EMAIL_TO_CONTACT') }}
            </span>
            <span
              v-for="command in visibleCustomCommands"
              :key="command.id"
              class="button"
              :class="command.cssClass"
              @click="command.onClick(contact)"
            >
              {{ t(command.textKey) }}
            </span>
          </div>
          <h2
            v-if="contact.DisplayName !== ''"
            class="contacts_heading"
            data-test-id="contacts-view-name"
          >
            {{ contact.DisplayName }}
          </h2>
          <span
            v-if="contact.Email !== '' && !allowComposeMessageToAddresses"
            class="mailto_link"
          >
            {{ contact.Email }}
          </span>
          <span
            v-if="contact.Email !== '' && allowComposeMessageToAddresses"
            class="mailto_link"
            data-test-id="contacts-view-email-compose"
            v-tooltip="'CONTACTSWEBCLIENT/ACTION_EMAIL_TO_CONTACT'"
            @click="onEmailToContactClick"
          >
            {{ contact.Email }}
          </span>
        </div>

        <div class="decor" />

        <div class="panel_center">
          <div
            v-if="allowEditContact"
            class="buttons"
          >
            <span
              class="button edit"
              data-test-id="contacts-menu-edit"
              @click="editor.startEditContact()"
            >
              <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_EDIT_CONTACT') }}</span>
            </span>
          </div>

          <AppScrollArea>
            <div class="contact_content scroll-inner">
              <div class="contact_data_groups">
                <div class="fields">
                  <div class="fieldset">
                    <div
                      v-if="contact.FirstName !== ''"
                      class="row"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FIRST_NAME') }}</span>:
                      </span>
                      <span class="value">{{ contact.FirstName }}</span>
                    </div>
                    <div
                      v-if="contact.LastName !== ''"
                      class="row"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_LAST_NAME') }}</span>:
                      </span>
                      <span class="value">{{ contact.LastName }}</span>
                    </div>
                    <div
                      v-if="contact.NickName !== ''"
                      class="row"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NICK_NAME') }}</span>:
                      </span>
                      <span class="value">{{ contact.NickName }}</span>
                    </div>
                    <div
                      v-if="contact.Skype !== ''"
                      class="row"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_SKYPE') }}</span>:
                      </span>
                      <a :href="`skype:${contact.Skype}`">
                        <span class="value">{{ contact.Skype }}</span>
                      </a>
                    </div>
                    <div
                      v-if="contact.Facebook !== ''"
                      class="row"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FACEBOOK') }}</span>:
                      </span>
                      <a
                        v-if="isExternalLink(contact.Facebook)"
                        target="_blank"
                        :href="contact.Facebook"
                      >
                        <span class="value">{{ contact.Facebook }}</span>
                      </a>
                      <span
                        v-else
                        class="value"
                      >{{ contact.Facebook }}</span>
                    </div>
                  </div>
                </div>

                <div
                  v-if="!personalIsEmpty"
                  class="fields basic"
                >
                  <h2 class="subheading">{{ t('CONTACTSWEBCLIENT/HEADING_BASIC_INFO') }}</h2>

                  <div class="fieldset">
                    <div
                      v-if="contact.PersonalEmail !== ''"
                      class="row email"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PERSONAL_EMAIL') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalEmail }}</span>
                    </div>
                  </div>

                  <div
                    v-if="
                      contact.PersonalStreetAddress ||
                        contact.PersonalCity ||
                        contact.PersonalState ||
                        contact.PersonalCountry ||
                        contact.PersonalZipCode
                    "
                    class="fieldset address"
                  >
                    <span class="label address">{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESS') }}</span>

                    <div
                      v-if="contact.PersonalStreetAddress !== ''"
                      class="row flex street"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET_ADDRESS') }}</span>:
                      </span>
                      <span class="value pre" data-test-id="contacts-view-address">{{ contact.PersonalStreetAddress }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalCity !== ''"
                      class="row city"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalCity }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalState !== ''"
                      class="row state"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE_PROVINCE') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalState }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalZipCode !== ''"
                      class="row zipcode"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP_CODE') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalZipCode }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalCountry !== ''"
                      class="row country"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY_REGION') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalCountry }}</span>
                    </div>
                  </div>

                  <div class="fieldset">
                    <div
                      v-if="contact.PersonalWeb !== ''"
                      class="row webpage"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB_PAGE') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalWeb }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalFax !== ''"
                      class="row fax"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalFax }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalPhone !== ''"
                      class="row phone"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                      </span>
                      <span class="value">{{ contact.PersonalPhone }}</span>
                    </div>
                    <div
                      v-if="contact.PersonalMobile !== ''"
                      class="row mobile"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_MOBILE') }}</span>:
                      </span>
                      <span class="value" data-test-id="contacts-view-mobile">{{ contact.PersonalMobile }}</span>
                    </div>
                  </div>
                </div>

                <div
                  v-if="!businessIsEmpty"
                  class="fields business"
                >
                  <h2 class="subheading">{{ t('CONTACTSWEBCLIENT/HEADING_BUSINESS_INFO') }}</h2>

                  <div class="fieldset">
                    <div
                      v-if="contact.BusinessEmail !== ''"
                      class="row email"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_BUSINESS_EMAIL') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessEmail }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessCompany !== ''"
                      class="row company"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COMPANY') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessCompany }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessDepartment !== ''"
                      class="row department"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_DEPARTMENT') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessDepartment }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessJob !== ''"
                      class="row job"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_JOB_TITLE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessJob }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessOffice !== ''"
                      class="row office"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_OFFICE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessOffice }}</span>
                    </div>
                  </div>

                  <div
                    v-if="
                      contact.BusinessStreetAddress ||
                        contact.BusinessCity ||
                        contact.BusinessState ||
                        contact.BusinessZipCode ||
                        contact.BusinessCountry
                    "
                    class="fieldset address"
                  >
                    <span class="label address">{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESS') }}</span>

                    <div
                      v-if="contact.BusinessStreetAddress !== ''"
                      class="row flex street"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET_ADDRESS') }}</span>:
                      </span>
                      <span class="value pre">{{ contact.BusinessStreetAddress }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessCity !== ''"
                      class="row city"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessCity }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessState !== ''"
                      class="row state"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE_PROVINCE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessState }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessZipCode !== ''"
                      class="row zipcode"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP_CODE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessZipCode }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessCountry !== ''"
                      class="row country"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY_REGION') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessCountry }}</span>
                    </div>
                  </div>

                  <div class="fieldset">
                    <div
                      v-if="contact.BusinessWeb !== ''"
                      class="row webpage"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB_PAGE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessWeb }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessFax !== ''"
                      class="row fax"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessFax }}</span>
                    </div>
                    <div
                      v-if="contact.BusinessPhone !== ''"
                      class="row phone"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                      </span>
                      <span class="value">{{ contact.BusinessPhone }}</span>
                    </div>
                  </div>
                </div>

                <div
                  v-if="!otherIsEmpty"
                  class="fields other"
                >
                  <h2 class="subheading">{{ t('CONTACTSWEBCLIENT/HEADING_OTHER_INFO') }}</h2>

                  <div class="fieldset">
                    <div
                      v-if="contact.OtherBirthday !== ''"
                      class="row birthday"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_BIRTHDAY') }}</span>:
                      </span>
                      <span class="value">
                        <span>{{ contact.OtherBirthday }}</span>
                      </span>
                    </div>
                    <div
                      v-if="contact.OtherEmail !== ''"
                      class="row email"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_OTHER_EMAIL') }}</span>:
                      </span>
                      <span class="value">{{ contact.OtherEmail }}</span>
                    </div>
                    <div
                      v-if="contact.OtherNotes !== ''"
                      class="row flex notes"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NOTES') }}</span>:
                      </span>
                      <span class="value pre">{{ contact.OtherNotes }}</span>
                    </div>
                  </div>
                </div>

                <div
                  v-if="isOpenPgpEnabled && !pgpSettingsEmpty"
                  class="fields groups"
                >
                  <h2 class="subheading">{{ t('CONTACTSWEBCLIENT/HEADING_PGP_SETTINGS') }}</h2>
                  <div class="fieldset">
                    <div
                      v-if="publicPgpKey !== ''"
                      class="row key"
                    >
                      <span class="label">
                        <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PUBLIC_PGP_KEY') }}</span>:
                      </span>
                      <span class="value">
                        <span>{{ publicPgpKeyView }}</span>
                        <ContactPgpKeyControls
                          v-if="allowEditContact"
                          :public-pgp-key="publicPgpKey"
                          :contact-email="contact.Email"
                          :contact-uuid="contact.UUID"
                          :show-delete="false"
                          @removed="removePublicPgpKey()"
                        />
                      </span>
                    </div>

                    <template v-if="showEncryptSignFlags">
                      <div class="row">
                        <span>{{ t('CONTACTSWEBCLIENT/INFO_ENCRYPT_SIGN_MESSAGES') }}</span>
                      </div>
                      <div class="row">
                        <span class="label">
                          <label
                            class="custom_checkbox"
                            :class="{ checked: pgpEncryptMessages }"
                          >
                            <span class="icon" />
                            <input
                              id="pgpEncryptMessages"
                              v-model="pgpEncryptMessages"
                              type="checkbox"
                            />
                          </label>
                          <label for="pgpEncryptMessages">
                            {{ t('CONTACTSWEBCLIENT/LABEL_ENCRYPT_MESSAGES') }}
                          </label>
                        </span>
                      </div>
                      <div class="row">
                        <span class="label">
                          <label
                            class="custom_checkbox"
                            :class="{ checked: pgpSignMessages }"
                          >
                            <span class="icon" />
                            <input
                              id="pgpSignMessages"
                              v-model="pgpSignMessages"
                              type="checkbox"
                            />
                          </label>
                          <label for="pgpSignMessages">
                            {{ t('CONTACTSWEBCLIENT/LABEL_SIGN_MESSAGES') }}
                          </label>
                        </span>
                      </div>
                      <div class="row buttons buttons_inline">
                        <span
                          v-if="!isSavingPgpFlags"
                          class="button contour_button"
                          @click="saveEncryptSignFlags()"
                        >
                          <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_APPLY') }}</span>
                        </span>
                        <span
                          v-else
                          class="button contour_button"
                        >
                          <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_APPLY_IN_PROGRESS') }}</span>
                        </span>
                      </div>
                    </template>
                  </div>
                </div>

                <div
                  v-if="groupsInContactView.length > 0"
                  class="fields groups"
                >
                  <h2 class="subheading">{{ t('CONTACTSWEBCLIENT/HEADING_GROUPS') }}</h2>
                  <div class="fieldset">
                    <div class="row">
                      <template
                        v-for="(group, index) in groupsInContactView"
                        :key="group.UUID"
                      >
                        <span v-if="index !== 0">, </span>
                        <span
                          class="link"
                          @click="onViewGroupClick(group.UUID)"
                        >{{ group.Name }}</span>
                      </template>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-if="allowSearchMessagesInInbox && hasEmails"
                class="fields_switcher"
              >
                <span
                  class="link"
                  data-test-id="contacts-menu-find-in-mail"
                  @click="searchMessagesInInbox"
                >
                  {{ t('CONTACTSWEBCLIENT/ACTION_SEE_EMAILS_WITH_CONTACT') }}
                </span>
              </div>
            </div>
          </AppScrollArea>
        </div>
      </template>

      <span
        v-else-if="isContactLoading"
        class="list_notification"
      >
        <span class="description">{{ t('COREWEBCLIENT/INFO_LOADING') }}</span>
      </span>
    </div>

    <ContactsContactEditor :groups="groupsQuery.data.value ?? []" />

    <ContactsGroupViewer :viewer="groupViewer" />
    <ContactsGroupEditor />
    <ContactsImportPanel />
  </AppPanel>
</template>
