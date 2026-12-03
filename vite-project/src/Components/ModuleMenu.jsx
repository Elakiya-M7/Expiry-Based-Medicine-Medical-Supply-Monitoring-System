import { NavLink } from "react-router-dom";

const menuItems = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/medicines", label: "Medicine Registration" },
  { path: "/stock-movement", label: "Stock Movement" },
  { path: "/reports", label: "Reports" },
];

function ModuleMenu() {
  return menuItems.map((item) => (
    <NavLink
      key={item.path}
      to={item.path}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition ${
          isActive
            ? "bg-emerald-50 text-emerald-800"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`
      }
    >
      {item.label}
    </NavLink>
  ));
}

export default ModuleMenu;
