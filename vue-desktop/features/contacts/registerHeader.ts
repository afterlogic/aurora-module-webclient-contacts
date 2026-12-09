import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { buildModuleHash } from '@/commons/utils/appModules'

export function registerContactsHeaderItem(): void {
  const headerStore = useAppHeaderStore()

  headerStore.registerItem({
    moduleId: 'contacts',
    type: 'link',
    linkTextKey: 'CONTACTSWEBCLIENT/ACTION_SHOW_CONTACTS',
    hash: buildModuleHash('contacts'),
    className: 'contacts',
  })
}
