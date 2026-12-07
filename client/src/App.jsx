
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Bookings from "./pages/Bookings";
import Providers from "./pages/Providers";
import Customers from "./pages/Customers";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";
import ContactSupport from "./pages/ContactSupport";
import "./index.css";

function App() {
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user") || "null");
  });

  const [activePage, setActivePage] = useState("Dashboard");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">
        <Navbar activePage={activePage} />
{activePage === "Dashboard" ? (
  <Dashboard user={user} />
) : activePage === "Bookings" ? (
  <Bookings />
) : activePage === "Providers" ? (
  <Providers />
) : activePage === "Customers" ? (
  <Customers />
) : activePage === "Payments" ? (
  <Payments />
) : activePage === "Settings" ? (
  <Settings />
) : activePage === "Contact Support" ? (
  <ContactSupport />
) : (
  <div className="page-placeholder">
    <h2>{activePage}</h2>
    <p>Coming soon...</p>
  </div>
)}
        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </main>
    </div>

  );
}

export default App;
