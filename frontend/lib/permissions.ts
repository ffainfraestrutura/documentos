export interface UserPermissions {
  is_admin: boolean;
  in_group: boolean;
}

export const permissions = {
  canViewManagement(user: UserPermissions) {
    return Boolean(user.is_admin || user.in_group);
  },

  canViewDocuments(user: UserPermissions) {
    return Boolean(user.is_admin || user.in_group);
  },

  canViewEmployees(user: UserPermissions) {
    return Boolean(user.is_admin || user.in_group);
  },

  canViewGroups(user: UserPermissions) {
    return Boolean(user.is_admin || user.in_group);
  },

  canViewSignatures(user: UserPermissions) {
    return Boolean(user.in_group);
  },

  canViewReports(user: UserPermissions) {
    return Boolean(user.is_admin || user.in_group);
  },
};
