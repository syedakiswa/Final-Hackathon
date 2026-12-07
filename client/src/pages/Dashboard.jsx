import { useEffect, useState } from "react";
import api from "../api";

function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, bookingsRes] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/bookings"),
        ]);

        setStats(statsRes.data);
        setBookings(
          Array.isArray(bookingsRes.data)
            ? bookingsRes.data
            : bookingsRes.data.bookings || []
        );
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard");
      }
    };

    if (user?.role === "Admin") {
      fetchDashboard();
    }
  }, [user]);

  if (user?.role !== "Admin") {
    return <div className="dashboard"><h2>Welcome, {user?.name}!</h2><p>Your {user?.role} dashboard is coming next.</p></div>;
  }

  if (error) return <div className="dashboard">{error}</div>;
  if (!stats) return <div className="dashboard">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Welcome back, {user.name}!</h1>
      <p>Your live Sahulat dashboard</p>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total Bookings</p>
          <h2>{stats.totalBookings}</h2>
        </div>

        <div className="stat-card">
          <p>Requested</p>
          <h2>{stats.bookingsByStatus?.requested || 0}</h2>
        </div>

        <div className="stat-card">
          <p>Completed</p>
          <h2>{stats.bookingsByStatus?.completed || 0}</h2>
        </div>

        <div className="stat-card">
          <p>Total Revenue</p>
          <h2>Rs. {stats.totalRevenue || 0}</h2>
        </div>
      </div>

      <section className="panel table-panel">
        <div className="panel-heading">
          <h3>All Bookings</h3>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Service</th>
                <th>Category</th>
                <th>Status</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td>{booking.trackingNumber}</td>
                  <td>{booking.serviceName}</td>
                  <td>{booking.category}</td>
                  <td>{booking.status}</td>
                  <td>{booking.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;