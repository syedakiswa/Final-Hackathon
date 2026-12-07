
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BriefcaseBusiness,
  CreditCard,
  Settings,
  LogOut,
  HandHelping
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Bookings", icon: CalendarDays },
  { name: "Customers", icon: Users },
  { name: "Providers", icon: BriefcaseBusiness },
  { name: "Payments", icon: CreditCard },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage, setActivePage, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <HandHelping size={24} />
        </div>
        <span>
          Sahulat<span className="brand-dot">.</span>
        </span>
      </div>

      <p className="menu-label">MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <HandHelping size={20} />
          </div>

          <strong>Need help?</strong>
          <p>Our support team is here for you.</p>

          <button onClick={() => setActivePage("Contact Support")}>
            Contact support
          </button>
        </div>

        <button className="nav-item logout" onClick={onLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
