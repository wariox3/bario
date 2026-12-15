import type { ErpModuleDescriptor } from '@erp/core/erp-modules';

export const GENERAL_MODULE: ErpModuleDescriptor = {
  id: 'general',
  displayNameKey: 'modules.general.name',
  iconClass: 'pi pi-cog',
  defaultChildPath: 'inicio',
  menu: [{ kind: 'item', labelKey: 'layout.nav.home', iconClass: 'pi pi-home', path: 'inicio' }],
};
