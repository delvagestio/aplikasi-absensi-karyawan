import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

// Shared by the API (authoritative checks) and the mobile app (UI-only checks).
// Keep this file free of secrets and server-only imports.
export const statement = {
  ...defaultStatements,
  notes: ["read-any", "delete-any"],
  attendance: ["read-any", "export-any", "manage-settings"],
  leave: ["read-any", "approve-any"],
  dashboard: ["read-any"],
  hr_master: ["read-any", "manage"],
  payroll: ["read-any", "run"],
  access: ["read-any", "manage"],
} as const;

export const ac = createAccessControl(statement);

// A role is a subset of the statement. Keep `user` deliberately empty: the
// signed-in default should be able to do nothing beyond its own records.
export const roles = {
  user: ac.newRole({
    notes: [],
    attendance: [],
    leave: [],
    dashboard: [],
    hr_master: [],
    payroll: [],
    access: [],
  }),
  manager: ac.newRole({
    attendance: ["read-any"],
    leave: ["read-any", "approve-any"],
    dashboard: ["read-any"],
  }),
  hr_admin: ac.newRole({
    attendance: ["read-any", "export-any", "manage-settings"],
    leave: ["read-any", "approve-any"],
    dashboard: ["read-any"],
    hr_master: ["read-any", "manage"],
    payroll: ["read-any", "run"],
    access: ["read-any", "manage"],
  }),
  management: ac.newRole({
    attendance: ["read-any", "export-any"],
    leave: ["read-any"],
    dashboard: ["read-any"],
    payroll: ["read-any"],
  }),
  admin: ac.newRole({
    ...adminAc.statements,
    notes: ["read-any", "delete-any"],
    attendance: ["read-any", "export-any", "manage-settings"],
    leave: ["read-any", "approve-any"],
    dashboard: ["read-any"],
    hr_master: ["read-any", "manage"],
    payroll: ["read-any", "run"],
    access: ["read-any", "manage"],
  }),
} as const;

export type AppRole = keyof typeof roles;

// Roles live in the `user.role` column as a string. Better Auth reads a
// comma-separated list, so "admin,support" grants the union of both.
export const DEFAULT_ROLE = "user" satisfies AppRole;
export const ADMIN_ROLES = ["admin"] satisfies AppRole[];

export const ROLE_LABELS: Record<AppRole, string> = {
  user: "Karyawan",
  manager: "Atasan / Manajer",
  hr_admin: "HR Admin",
  management: "Management",
  admin: "Administrator",
};

export const MENU_KEYS = [
  "absensi",
  "rekap",
  "ekspor",
  "dashboard",
  "cuti",
  "data",
  "payroll",
] as const;

export type MenuKey = (typeof MENU_KEYS)[number];
export type MenuPermissionMap = Record<MenuKey, boolean>;

// The shape accepted by permission checks, e.g. { notes: ["read-any"] }.
export type Permissions = Partial<{
  [Resource in keyof typeof statement]: (typeof statement)[Resource][number][];
}>;

// Local check against the declared roles, for hiding UI and for screen guards in
// the mobile app. The API never relies on it: it asks Better Auth, which reads the
// stored role on every request.
export function roleHasPermission(
  role: string | null | undefined,
  permissions: Permissions,
) {
  const names = (role || DEFAULT_ROLE).split(",").map((name) => name.trim());
  return names.some((name) => {
    if (!Object.hasOwn(roles, name)) return false;
    return roles[name as AppRole].authorize(permissions).success;
  });
}

export function getRoleLabel(role: string | null | undefined): string {
  const primary = (role || DEFAULT_ROLE).split(",")[0]?.trim() as AppRole;
  return Object.hasOwn(ROLE_LABELS, primary)
    ? ROLE_LABELS[primary]
    : ROLE_LABELS.user;
}

export function defaultMenuPermissionsForRole(
  role: string | null | undefined,
): MenuPermissionMap {
  return {
    absensi: true,
    rekap: roleHasPermission(role, { attendance: ["read-any"] }),
    ekspor: roleHasPermission(role, { attendance: ["export-any"] }),
    dashboard: roleHasPermission(role, { dashboard: ["read-any"] }),
    cuti: true,
    data: roleHasPermission(role, { hr_master: ["read-any"] }),
    payroll: roleHasPermission(role, { payroll: ["read-any"] }),
  };
}
