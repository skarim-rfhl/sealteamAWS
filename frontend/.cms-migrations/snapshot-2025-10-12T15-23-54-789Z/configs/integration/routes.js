/**
 * @file routes.js - Application routes configuration
 * @purpose Define all app routes with permissions and labels
 */

export default [
  {
    path: "/",
    component: "Dashboard",
    roles: ["all"],
    label: "Dashboard",
    icon: "📊"
  },
  {
    path: "/entries",
    component: "Entries",
    roles: ["all"],
    label: "Entries",
    icon: "📋"
  },
  {
    path: "/staff",
    component: "StaffManagement",
    roles: ["Supervisor", "Developer"],
    label: "Staff",
    icon: "👥"
  },
  {
    path: "/charts",
    component: "Charts",
    roles: ["all"],
    label: "Analytics",
    icon: "📈"
  }
];

