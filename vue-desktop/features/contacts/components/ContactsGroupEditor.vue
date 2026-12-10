<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch } from 'vue'

import AppPanelBottom from '@/commons/components/AppPanelBottom.vue'
import AppScrollArea from '@/commons/components/AppScrollArea.vue'
import { t } from '@/commons/i18n/i18n'

import { contactsGroupEditorKey } from '../composables/contactsGroupEditorContext'

const editor = inject(contactsGroupEditorKey)

if (!editor) {
  throw new Error('ContactsGroupEditor requires contactsGroupEditorKey provider')
}

const {
  isEditorVisible,
  isNew,
  isSaving,
  nameFocused,
  form,
  newContactsInGroupHint,
  save,
  cancel,
} = editor

const nameInputRef = ref<HTMLInputElement | null>(null)

const headingKey = computed(() => {
  if (isNew.value) {
    return 'CONTACTSWEBCLIENT/HEADING_NEW_GROUP'
  }

  return 'CONTACTSWEBCLIENT/HEADING_EDIT_GROUP'
})

function onEnterSave(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault()
    void save()
  }
}

watch(
  nameFocused,
  async (focused) => {
    if (!focused) {
      return
    }

    await nextTick()
    nameInputRef.value?.focus()
    nameFocused.value = false
  },
  { immediate: true },
)

onMounted(() => {
  if (nameFocused.value) {
    nameInputRef.value?.focus()
    nameFocused.value = false
  }
})
</script>

<template>
  <div
    v-show="isEditorVisible"
    id="selenium_contacts_edit_group_form"
    class="middle_bar edit_group"
    data-test-id="contacts-group-edit"
  >
    <div class="panel_top">
      <h2 class="contacts_heading">
        {{ t(headingKey) }}
      </h2>
    </div>

    <div class="decor" />

    <div class="panel_center">
      <AppScrollArea>
        <div class="contact_content scroll-inner">
          <div class="contact_data_groups edit">
            <div class="fields clearfix">
              <div class="row">
                <span class="label">
                  <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_GROUP_NAME') }}</span>:
                </span>
                <input
                  id="selenium_contacts_edit_group_name"
                  ref="nameInputRef"
                  v-model="form.Name"
                  class="value input"
                  type="text"
                  data-test-id="contacts-group-edit-name"
                  @keydown="onEnterSave"
                />
              </div>

              <div class="row">
                <span class="value offset">
                  <label
                    class="custom_checkbox"
                    :class="{ checked: form.IsOrganization }"
                  >
                    <span class="icon" />
                    <input
                      id="selenium_contacts_edit_group_is_organization"
                      v-model="form.IsOrganization"
                      type="checkbox"
                    />
                  </label>
                  <label for="selenium_contacts_edit_group_is_organization">
                    {{ t('CONTACTSWEBCLIENT/LABEL_GROUP_IS_COMPANY') }}
                  </label>
                </span>
              </div>

              <template v-if="form.IsOrganization">
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('COREWEBCLIENT/LABEL_EMAIL') }}</span>:
                  </span>
                  <input
                    id="selenium_contacts_edit_group_email"
                    v-model="form.Email"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COMPANY') }}</span>:
                  </span>
                  <input
                    v-model="form.Company"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_COUNTRY') }}</span>:
                  </span>
                  <input
                    v-model="form.Country"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STATE') }}</span>:
                  </span>
                  <input
                    v-model="form.State"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_CITY') }}</span>:
                  </span>
                  <input
                    v-model="form.City"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_STREET') }}</span>:
                  </span>
                  <input
                    v-model="form.Street"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_ZIP') }}</span>:
                  </span>
                  <input
                    v-model="form.Zip"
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
                    v-model="form.Phone"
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
                    v-model="form.Fax"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
                <div class="row">
                  <span class="label">
                    <span class="text">{{ t('CONTACTSWEBCLIENT/LABEL_WEB') }}</span>:
                  </span>
                  <input
                    v-model="form.Web"
                    class="value input"
                    type="text"
                    @keydown="onEnterSave"
                  />
                </div>
              </template>

              <div
                v-if="isNew && newContactsInGroupHint !== ''"
                class="row"
              >
                <span>{{ newContactsInGroupHint }}</span>
              </div>
            </div>
          </div>
        </div>
      </AppScrollArea>
    </div>

    <AppPanelBottom>
      <div class="buttons">
        <span
          v-if="!isSaving"
          class="button"
          data-test-id="contacts-group-edit-save"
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
