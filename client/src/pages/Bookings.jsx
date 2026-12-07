
import { useEffect, useState } from "react";
import api from "../api";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedProviders, setSelectedProviders] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const [bookingRes, providerRes] = await Promise.all([
        api.get("/admin/bookings"),
        api.get("/admin/providers")
      ]);

      const data = bookingRes.data;

      setBookings(
        Array.isArray(data) ? data : data.bookings || []
      );

      setProviders(
        (Array.isArray(providerRes.data) ? providerRes.data : [])
          .filter((p) => p.status === "Verified")
      );

      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Data load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const assignProvider = async (bookingId) => {
    const providerId = selectedProviders[bookingId];

    if (!providerId) {
      alert("Please select a provider");
      return;
    }

    try {
      await api.patch(`/admin/bookings/${bookingId}/assign`, {
        providerId
      });

      alert("Provider assigned successfully!");
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Assignment failed");
    }
  };

  if (loading) return <div className="dashboard">Loading bookings...</div>;
  if (error) return <div className="dashboard">{error}</div>;

  return (
    <div className="dashboard">
      <h1>All Bookings</h1>
      <p>Manage all customer bookings</p>

      <section className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Service</th>
                <th>Category</th>
                <th>Status</th>
                <th>Address</th>
                <th>Provider</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => {
                const assigned = Boolean(booking.provider);

                return (
                  <tr key={booking._id}>
                    <td>{booking.trackingNumber}</td>
                    <td>{booking.serviceName}</td>
                    <td>{booking.category}</td>
                    <td>{booking.status}</td>
                    <td>{booking.address}</td>

                    <td>
                      {booking.provider?.providerName ||
                        booking.provider?.user?.name ||
                        (assigned ? "Assigned" : "Not Assigned")}
                    </td>

                    <td>
                      {booking.status !== "Requested" ? (
                        "—"
                      ) : assigned ? (
                        <span className="assigned-label">
                          Already Assigned
                        </span>
                      ) : (
                        <div className="assign-actions">
                          <select
                            value={selectedProviders[booking._id] || ""}
                            onChange={(e) =>
                              setSelectedProviders((prev) => ({
                                ...prev,
                                [booking._id]: e.target.value
                              }))
                            }
                          >
                            <option value="">Select Provider</option>

                            {providers.map((provider) => (
                              <option
                                key={provider._id}
                                value={provider._id}
                              >
                                {provider.providerName ||
                                  provider.user?.name ||
                                  provider.serviceCategory}
                              </option>
                            ))}
                          </select>

                          <button
                            className="assign-btn"
                            disabled={providers.length === 0}
                            onClick={() => assignProvider(booking._id)}
                          >
                            Assign
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {bookings.length === 0 && (
                <tr>
                  <td colSpan="7">No bookings found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Bookings;
