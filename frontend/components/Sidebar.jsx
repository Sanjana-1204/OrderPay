import { NavLink, useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Wallet,
  CircleDollarSign,
} from "lucide-react";
const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Clients", path: "/clients", icon: Users },
  { name: "Orders", path: "/orders", icon: ShoppingCart },
  { name: "Payments", path: "/payments", icon: Wallet },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Brand */}
      <div className="px-6 py-7 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <CircleDollarSign size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">OrderPay</h1>
            <p className="text-xs text-slate-400">B2B Receivables</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-4">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
<div className="p-5 border-t border-slate-800">
  <p className="text-sm font-medium">ABC Traders</p>
  <p className="text-xs text-slate-500 mt-1">Business Workspace</p>

  <button
    onClick={handleLogout}
    className="w-full mt-5 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg text-left transition"
  >
    Log out
  </button>
</div>
    </aside>
  );
}

export default Sidebar;