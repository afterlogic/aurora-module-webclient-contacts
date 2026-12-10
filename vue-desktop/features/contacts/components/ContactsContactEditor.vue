<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue'

import AppPanelBottom from '@/commons/components/AppPanelBottom.vue'
import AppScrollArea from '@/commons/components/AppScrollArea.vue'
import { t } from '@/commons/i18n/i18n'

import ContactPgpKeyControls from '@/features/openpgp/components/ContactPgpKeyControls.vue'

import { contactsContactEditorKey } from '../composables/contactsContactEditorContext'
import type { ContactGroupListItem } from '../types/contactGroup'

const props = defineProps<{
  groups: ContactGroupListItem[]
}>()

const editor = inject(contactsContactEditorKey)

if (!editor) {
  throw new Error('ContactsContactEditor requires contactsContactEditorKey provider')
}

const {
  isEditorVisible,
  isNew,
  isSaving,
  extended,
  displayNameFocused,
  personalCollapsed,
  businessCollapsed,
  otherCollapsed,
  groupsCollapsed,
  pgpSettingsCollapsed,
  form,
  email,
  phone,
  address,
  emails,
  phones,
  addresses,
  birthMonthSelect,
  birthDaySelect,
  birthYearSelect,
  showGroupsSection,
  isOpenPgpEnabled,
  showEncryptSignFlags,
  publicPgpKeyView,
  contactEmail,
  addPublicPgpKey,
  removePublicPgpKey,
  save,
  cancel,
  bindGroupCheckbox,
} = editor

const displayNameInputRef = ref<HTMLInputElement | null>(null)

const headingKey = computed(() => {
  if (isNew.value) {
    return 'CONTACTSWEBCLIENT/HEADING_NEW_CONTACT'
  }

  return 'CONTACTSWEBCLIENT/HEADING_EDIT_CONTACT'
})

function onEnterSave(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    void save()
  }
}

watch(
  displayNameFocused,
  async (focused) => {
    if (!focused) {
      return
    }

    await nextTick()
    displayNameInputRef.value?.focus()
    displayNameFocused.value = false
  },
  { immediate: true },
)

onMounted(() => {
  if (displayNameFocused.value) {
    displayNameInputRef.value?.focus()
  }
})
</script>

<template>
  <div
    v-show="isEditorVisible"
    class="middle_bar edit_contact"
    id="selenium_contacts_edit_form"
    data-test-id="contacts-edit"
  >
    <div class="panel_top">
      <h2 class="contacts_heading">{{ t(headingKey) }}</h2>
    </div>

    <div class="decor" />

    <AppScrollArea>
      <div class="contact_content">
          <div class="contact_data_groups edit">
            <div
              v-show="!extended"
              class="fields clearfix"
            >
              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_DISPLAY_NAME') }}</span>:
                </span>
                <input
                  ref="displayNameInputRef"
                  v-model="form.DisplayName"
                  class="value input"
                  type="text"
                  id="selenium_contacts_edit_name"
                  data-test-id="contacts-edit-name"
                  @keydown="onEnterSave"
                />
              </div>

              <div
                v-if="!form.ItsMe"
                class="row"
              >
                <span class="label">
                  <span class="text">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
                </span>
                <input
                  v-model="email"
                  class="value input"
                  type="text"
                  id="selenium_contacts_edit_email"
                  data-test-id="contacts-edit-email"
                  @keydown="onEnterSave"
                />
              </div>
              <div
                v-else
                class="row"
              >
                <span class="label">
                  <span class="text">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
                </span>
                <span class="value">{{ email }}</span>
              </div>

              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                </span>
                <input
                  v-model="phone"
                  class="value input"
                  type="text"
                  @keydown="onEnterSave"
                />
              </div>

              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESS') }}</span>:
                </span>
                <input
                  v-model="address"
                  class="value input"
                  type="text"
                  @keydown="onEnterSave"
                />
              </div>

              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_SKYPE') }}</span>:
                </span>
                <input
                  v-model="form.Skype"
                  class="value input"
                  type="text"
                  @keydown="onEnterSave"
                />
              </div>

              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FACEBOOK') }}</span>:
                </span>
                <input
                  v-model="form.Facebook"
                  class="value input"
                  type="text"
                  @keydown="onEnterSave"
                />
              </div>

              <div class="clear" />

              <div class="fields_switcher">
                <span
                  class="link"
                  @click="extended = true"
                >
                  {{ t('CONTACTSWEBCLIENT/ACTION_SHOW_ADDITIONAL_FIELDS') }}
                </span>
              </div>
            </div>

            <div
              v-show="extended"
              class="fields"
            >
              <div class="fieldset">
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_DISPLAY_NAME') }}</span>:
                  </span>
                  <input
                    v-model="form.DisplayName"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
                  </span>
                  <span
                    v-if="emails.length === 0"
                    class="value"
                  >
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NOT_SPECIFIED_YET') }}</span>
                  </span>
                  <span
                    v-else
                    class="value"
                  >
                    <select
                      v-model.number="form.PrimaryEmail"
                      class="input"
                    >
                      <option
                        v-for="option in emails"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                  </span>
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                  </span>
                  <span
                    v-if="phones.length === 0"
                    class="value"
                  >
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NOT_SPECIFIED_YET') }}</span>
                  </span>
                  <span
                    v-else
                    class="value"
                  >
                    <select v-model.number="form.PrimaryPhone">
                      <option
                        v-for="option in phones"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                  </span>
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ADDRESS') }}</span>:
                  </span>
                  <span
                    v-if="addresses.length === 0"
                    class="value"
                  >
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NOT_SPECIFIED_YET') }}</span>
                  </span>
                  <span
                    v-else
                    class="value"
                  >
                    <select v-model.number="form.PrimaryAddress">
                      <option
                        v-for="option in addresses"
                        :key="option.value"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                  </span>
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_SKYPE') }}</span>:
                  </span>
                  <input
                    v-model="form.Skype"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FACEBOOK') }}</span>:
                  </span>
                  <input
                    v-model="form.Facebook"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
              </div>

              <div class="clear" />

              <div class="fields_switcher">
                <span
                  class="link"
                  @click="extended = false"
                >
                  {{ t('CONTACTSWEBCLIENT/ACTION_HIDE_ADDITIONAL_FIELDS') }}
                </span>
              </div>

              <div
                class="fieldset"
                :class="{ collapsed: personalCollapsed }"
              >
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FIRST_NAME') }}</span>:
                  </span>
                  <input
                    v-model="form.FirstName"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_LAST_NAME') }}</span>:
                  </span>
                  <input
                    v-model="form.LastName"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NICK_NAME') }}</span>:
                  </span>
                  <input
                    v-model="form.NickName"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>

                <h2
                  class="subheading"
                  @click="personalCollapsed = !personalCollapsed"
                >
                  {{ t('CONTACTSWEBCLIENT/HEADING_HOME') }}
                </h2>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PERSONAL_EMAIL') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalEmail"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row textarea">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET_ADDRESS') }}</span>:
                  </span>
                  <textarea
                    v-model="form.PersonalStreetAddress"
                    class="value input"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalCity"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE_PROVINCE') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalState"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP_CODE') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalZipCode"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY_REGION') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalCountry"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB_PAGE') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalWeb"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalFax"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalPhone"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_MOBILE') }}</span>:
                  </span>
                  <input
                    v-model="form.PersonalMobile"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
              </div>

              <div
                class="fieldset"
                :class="{ collapsed: businessCollapsed }"
              >
                <h2
                  class="subheading"
                  @click="businessCollapsed = !businessCollapsed"
                >
                  {{ t('CONTACTSWEBCLIENT/HEADING_BUSINESS') }}
                </h2>

                <div
                  v-if="!form.ItsMe"
                  class="row"
                >
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_BUSINESS_EMAIL') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessEmail"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div
                  v-else
                  class="row"
                >
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_BUSINESS_EMAIL') }}</span>:
                  </span>
                  <span class="value">{{ form.BusinessEmail }}</span>
                </div>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COMPANY') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessCompany"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_DEPARTMENT') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessDepartment"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_JOB_TITLE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessJob"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_OFFICE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessOffice"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row textarea">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET_ADDRESS') }}</span>:
                  </span>
                  <textarea
                    v-model="form.BusinessStreetAddress"
                    class="value input"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessCity"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE_PROVINCE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessState"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP_CODE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessZipCode"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY_REGION') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessCountry"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB_PAGE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessWeb"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_FAX') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessFax"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PHONE') }}</span>:
                  </span>
                  <input
                    v-model="form.BusinessPhone"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
              </div>

              <div
                class="fieldset"
                :class="{ collapsed: otherCollapsed }"
              >
                <h2
                  class="subheading"
                  @click="otherCollapsed = !otherCollapsed"
                >
                  {{ t('CONTACTSWEBCLIENT/HEADING_OTHER') }}
                </h2>

                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_BIRTHDAY') }}</span>:
                  </span>
                  <span class="value">
                    <select
                      v-model.number="form.OtherBirthMonth"
                      class="input"
                      style="width: auto"
                    >
                      <option
                        v-for="option in birthMonthSelect"
                        :key="`month-${option.value}`"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                    <select
                      v-model.number="form.OtherBirthDay"
                      class="input"
                      style="width: auto"
                    >
                      <option
                        v-for="option in birthDaySelect"
                        :key="`day-${option.value}`"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                    <select
                      v-model.number="form.OtherBirthYear"
                      class="input"
                      style="width: auto"
                    >
                      <option
                        v-for="option in birthYearSelect"
                        :key="`year-${option.value}`"
                        :value="option.value"
                      >
                        {{ option.text }}
                      </option>
                    </select>
                  </span>
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_OTHER_EMAIL') }}</span>:
                  </span>
                  <input
                    v-model="form.OtherEmail"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row textarea">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_NOTES') }}</span>:
                  </span>
                  <textarea
                    v-model="form.OtherNotes"
                    class="value input"
                  />
                </div>
              </div>

              <div
                v-if="isOpenPgpEnabled"
                class="fieldset"
                :class="{ collapsed: pgpSettingsCollapsed }"
              >
                <h2
                  class="subheading"
                  @click="pgpSettingsCollapsed = !pgpSettingsCollapsed"
                >
                  {{ t('CONTACTSWEBCLIENT/HEADING_PGP_SETTINGS') }}
                </h2>

                <div
                  v-if="publicPgpKeyView !== ''"
                  class="row"
                >
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_PUBLIC_PGP_KEY') }}</span>:
                  </span>
                  <span class="value">
                    <span>{{ publicPgpKeyView }}</span>
                    <ContactPgpKeyControls
                      :public-pgp-key="form.PublicPgpKey"
                      :contact-email="contactEmail"
                      :contact-uuid="form.UUID"
                      :show-delete="true"
                      :remove-from-server="form.UUID !== ''"
                      @removed="removePublicPgpKey()"
                    />
                  </span>
                </div>

                <div
                  v-if="publicPgpKeyView === ''"
                  class="row buttons buttons_inline"
                >
                  <span
                    class="button contour_button"
                    @click="addPublicPgpKey()"
                  >
                    <span class="text">{{ t('CONTACTSWEBCLIENT/ACTION_ADD_PUBLIC_PGP_KEY') }}</span>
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
                        :class="{ checked: form.PgpEncryptMessages }"
                      >
                        <span class="icon" />
                        <input
                          id="pgpEncryptMessagesEdit"
                          v-model="form.PgpEncryptMessages"
                          type="checkbox"
                        />
                      </label>
                      <label for="pgpEncryptMessagesEdit">
                        {{ t('CONTACTSWEBCLIENT/LABEL_ENCRYPT_MESSAGES') }}
                      </label>
                    </span>
                  </div>
                  <div class="row">
                    <span class="label">
                      <label
                        class="custom_checkbox"
                        :class="{ checked: form.PgpSignMessages }"
                      >
                        <span class="icon" />
                        <input
                          id="pgpSignMessagesEdit"
                          v-model="form.PgpSignMessages"
                          type="checkbox"
                        />
                      </label>
                      <label for="pgpSignMessagesEdit">
                        {{ t('CONTACTSWEBCLIENT/LABEL_SIGN_MESSAGES') }}
                      </label>
                    </span>
                  </div>
                </template>
              </div>

              <div
                v-if="showGroupsSection && props.groups.length > 0"
                class="fieldset"
                :class="{ collapsed: groupsCollapsed }"
              >
                <h2
                  class="subheading"
                  @click="groupsCollapsed = !groupsCollapsed"
                >
                  {{ t('CONTACTSWEBCLIENT/HEADING_GROUPS') }}
                </h2>

                <div class="hint">{{ t('CONTACTSWEBCLIENT/INFO_CONTACT_GROUPS_MARKED') }}</div>
                <div class="row">
                  <div class="value">
                    <template
                      v-for="(group, index) in props.groups"
                      :key="group.UUID"
                    >
                      <span v-if="index !== 0">,</span>
                      <label
                        class="custom_checkbox"
                        :class="{ checked: bindGroupCheckbox(group).checked }"
                      >
                        <span class="icon" />
                        <input
                          type="checkbox"
                          :id="`group${index}`"
                          :checked="bindGroupCheckbox(group).checked"
                          @change="bindGroupCheckbox(group).onChange"
                        />
                      </label>
                      <label :for="`group${index}`">
                        <span>{{ group.Name }}</span>
                      </label>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>
    </AppScrollArea>

    <AppPanelBottom>
      <div class="buttons">
        <span
          v-if="!isSaving"
          class="button"
          data-test-id="contacts-edit-save"
          @click="save()"
        >
          <span class="text">{{ t('COREWEBCLIENT/ACTION_SAVE') }}</span>
        </span>
        <span
          v-else
          class="button"
        >
          <span class="text">{{ t('COREWEBCLIENT/ACTION_SAVE_IN_PROGRESS') }}</span>
        </span>
        {{ ' ' }}
        <span
          class="button secondary_button"
          @click="cancel()"
        >
          <span class="text">{{ t('COREWEBCLIENT/ACTION_CANCEL') }}</span>
        </span>
      </div>
    </AppPanelBottom>
  </div>
</template>
