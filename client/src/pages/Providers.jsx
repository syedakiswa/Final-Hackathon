
import { useEffect, useState } from "react";
import api from "../api";

function Providers() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProviders = async () => {
    try {
      const res = await api.get("/admin/providers");
      setProviders(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load providers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/providers/${id}`, { status });
      fetchProviders();
    } catch (err) {
      alert(err.response?.data?.message || "Status update failed");
    }
  };

  if (loading) return <div className="dashboard">Loading providers...</div>;
  if (error) return <div className="dashboard">{error}</div>;

  return (
    <div className="dashboard">
      <h1>Provider Applications</h1>
      <p>Review and manage pending providers</p>

      <section className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Provider ID</th>
                <th>Category</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {providers.map((provider) => (
                <tr key={provider._id}>
                  <td>{provider._id}</td>
                  <td>{provider.serviceCategory}</td>
                  <td>{provider.phone}</td>
                  <td>{provider.address}</td>
                  <td>{provider.status}</td>
                <td>
  <div className="action-buttons">
    {provider.status !== "Verified" && (
      <button
        className="verify-btn"
        onClick={() => updateStatus(provider._id, "Verified")}
      >
        Verify
      </button>
    )}

    {provider.status !== "Rejected" && (
      <button
        className="reject-btn"
        onClick={() => updateStatus(provider._id, "Rejected")}
      >
        Reject
      </button>
    )}
  </div>
</td>
                </tr>
              ))}

              {providers.length === 0 && (
                <tr>
                  <td colSpan="6">No pending applications found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Providers;
