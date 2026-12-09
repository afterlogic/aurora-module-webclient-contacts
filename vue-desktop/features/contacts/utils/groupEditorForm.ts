import type {
  ContactGroupApiPayload,
  ContactGroupDetail,
  ContactGroupEditorForm,
} from '../types/contactGroupDetail'

export function createEmptyGroupEditorForm(): ContactGroupEditorForm {
  return {
    UUID: '',
    Name: '',
    IsOrganization: false,
    Email: '',
    Company: '',
    Country: '',
    State: '',
    City: '',
    Street: '',
    Zip: '',
    Phone: '',
    Fax: '',
    Web: '',
  }
}

export function groupDetailToEditorForm(group: ContactGroupDetail): ContactGroupEditorForm {
  return {
    UUID: group.UUID,
    Name: group.Name,
    IsOrganization: group.IsOrganization,
    Email: group.Email,
    Company: group.Company,
    Country: group.Country,
    State: group.State,
    City: group.City,
    Street: group.Street,
    Zip: group.Zip,
    Phone: group.Phone,
    Fax: group.Fax,
    Web: group.Web,
  }
}

export function canSaveGroupEditorForm(form: ContactGroupEditorForm): boolean {
  return form.Name.trim() !== ''
}

export function buildGroupApiPayload(
  form: ContactGroupEditorForm,
  contactUuids: string[] | null,
): ContactGroupApiPayload {
  return {
    UUID: form.UUID,
    Name: form.Name,
    IsOrganization: form.IsOrganization ? '1' : '0',
    Email: form.Email,
    Company: form.Company,
    Country: form.Country,
    State: form.State,
    City: form.City,
    Street: form.Street,
    Zip: form.Zip,
    Phone: form.Phone,
    Fax: form.Fax,
    Web: form.Web,
    Contacts: contactUuids,
  }
}
