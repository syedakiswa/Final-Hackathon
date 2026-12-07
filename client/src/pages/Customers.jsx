import { useEffect, useState } from "react";
import api from "../api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get("/admin/customers");
        setCustomers(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load customers");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  if (loading) return <div className="dashboard">Loading customers...</div>;
  if (error) return <div className="dashboard">{error}</div>;

  return (
    <div className="dashboard">
      <h1>Customers</h1>
      <p>All registered customers</p>

      <section className="panel table-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => (
                <tr key={customer._id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.role}</td>
                  <td>
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}

              {customers.length === 0 && (
                <tr>
                  <td colSpan="4">No customers found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Customers;