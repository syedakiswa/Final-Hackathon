import { Bell, Search, ChevronDown } from "lucide-react";

function Navbar({ activePage }) {
  return (
    <header className="navbar">
      <div>
        <p className="breadcrumb">Pages / <strong>{activePage}</strong></p>
        <h2>{activePage}</h2>
      </div>

      <div className="nav-actions">
        <div className="search-box">
          <Search size={18} />
          <input placeholder="Search anything..." />
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="profile">
          <div className="avatar">K</div>
          <div className="profile-info">
            <strong>Kiswa</strong>
            <span>Administrator</span>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default Navbar;