export type Permission = { view: boolean; create: boolean; edit: boolean; delete: boolean };
export type Role = { id: string; name: string; description: string; permissions: Record<string, Permission> };
export type Member = { id: string; name: string; email: string; roleId: string; platforms: string[]; active: boolean; password: string; customPermissions?: Record<string, Permission> };
export type Session = { memberId: string; name: string; email: string; roleId: string };

export const modules = ["Dashboard", "Products", "Variations", "Add-ons", "Categories", "Vehicles", "Orders", "Customers", "Wholesale requests", "General enquiries", "Blogs", "Promotions", "Reports", "Platforms", "API keys", "Audit log", "Team & permissions"];
export const allPermissions: Permission = { view: true, create: true, edit: true, delete: true };
export const managerPermissions: Permission = { view: true, create: true, edit: true, delete: false };
export const viewPermissions: Permission = { view: true, create: false, edit: false, delete: false };
export const noPermissions: Permission = { view: false, create: false, edit: false, delete: false };
const permissionsFor = (allowed: string[], permission: Permission) => Object.fromEntries(modules.map(module => [module, allowed.includes(module) ? permission : noPermissions]));
export const defaultRoles: Role[] = [
  { id: "super", name: "Super Admin", description: "Full control across every platform and module.", permissions: Object.fromEntries(modules.map(module => [module, allPermissions])) },
  { id: "manager", name: "Store Manager", description: "Manage day-to-day storefront operations.", permissions: Object.fromEntries(modules.map(module => [module, ["Platforms", "API keys", "Audit log", "Team & permissions"].includes(module) ? viewPermissions : managerPermissions])) },
  { id: "product", name: "Product Manager", description: "Maintain product and vehicle catalog data.", permissions: { ...permissionsFor(["Dashboard", "Products", "Variations", "Add-ons", "Categories", "Vehicles"], viewPermissions), Products: managerPermissions, Variations: managerPermissions, "Add-ons": managerPermissions, Categories: managerPermissions, Vehicles: managerPermissions } },
  { id: "employee", name: "Employee", description: "View assigned orders and update fulfillment.", permissions: { ...permissionsFor(["Dashboard", "Orders"], viewPermissions), Orders: managerPermissions } },
];
export const defaultMembers: Member[] = [
  { id: "u1", name: "Alex Morgan", email: "alex@northstar.io", roleId: "super", platforms: ["Car Retail", "Wholesale", "Main Store"], active: true, password: "admin123" },
  { id: "u2", name: "Priya Nair", email: "priya@northstar.io", roleId: "product", platforms: ["Car Retail", "Wholesale"], active: true, password: "demo123" },
  { id: "u3", name: "Daniel Kim", email: "daniel@northstar.io", roleId: "manager", platforms: ["Wholesale"], active: true, password: "demo123" },
  { id: "u4", name: "Sam Taylor", email: "sam@northstar.io", roleId: "employee", platforms: ["Car Retail"], active: true, password: "demo123" },
];

export function moduleForPath(pathname: string): string | null {
  const routes: [string, string][] = [
    ["/dashboard", "Dashboard"], ["/products", "Products"], ["/variation", "Variations"], ["/add-ons", "Add-ons"], ["/categories", "Categories"], ["/vehicles", "Vehicles"], ["/orders", "Orders"], ["/users", "Customers"], ["/wholesale-requests", "Wholesale requests"], ["/enquiries", "General enquiries"], ["/blogs", "Blogs"], ["/promotions", "Promotions"], ["/reports", "Reports"], ["/platfrom", "Platforms"], ["/api-keys", "API keys"], ["/audit", "Audit log"], ["/team", "Team & permissions"],
  ];
  return routes.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1] ?? null;
}

export function permissionFor(member: Member, role: Role | undefined, module: string): Permission {
  return member.customPermissions?.[module] ?? role?.permissions[module] ?? noPermissions;
}

export function normalizeRoles(roles: Role[]): Role[] {
  return roles.map(role => {
    const template = defaultRoles.find(item => item.id === role.id);
    const hasCurrentModules = modules.every(module => Boolean(role.permissions[module]));
    if (template && !hasCurrentModules) return { ...template, ...role, permissions: template.permissions };
    return { ...role, permissions: Object.fromEntries(modules.map(module => [module, role.permissions[module] ?? noPermissions])) };
  });
}
