export interface ContactGroupDetail {
  UUID: string
  Name: string
  IsOrganization: boolean
  Email: string
  Company: string
  Country: string
  State: string
  City: string
  Street: string
  Zip: string
  Phone: string
  Fax: string
  Web: string
}

export interface ContactGroupEditorForm {
  UUID: string
  Name: string
  IsOrganization: boolean
  Email: string
  Company: string
  Country: string
  State: string
  City: string
  Street: string
  Zip: string
  Phone: string
  Fax: string
  Web: string
}

export interface ContactGroupApiPayload {
  UUID: string
  Name: string
  IsOrganization: string
  Email: string
  Company: string
  Country: string
  State: string
  City: string
  Street: string
  Zip: string
  Phone: string
  Fax: string
  Web: string
  Contacts: string[] | null
}
