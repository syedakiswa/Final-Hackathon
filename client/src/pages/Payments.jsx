
import { useEffect, useState } from "react";
import api from "../api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await api.get("/payments");
        setPayments(Array.isArray(res.data) ? res.data : res.data.payments || []);
      } catch (error) {
        console.error("Payments error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  if (loading) return <p>Loading payments...</p>;

  return (
    <div className="page-content">
      <h2>Payments</h2>
      <p>Manage all customer payments</p>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Booking ID</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {payments.length > 0 ? (
              payments.map((payment) => (
                <tr key={payment._id}>
                  <td>{payment._id}</td>
                  <td>{payment.booking?.trackingNumber || payment.booking || "N/A"}</td>
                  <td>Rs. {payment.amount}</td>
                  <td>{payment.paymentMethod || "N/A"}</td>
                  <td>{payment.status || "N/A"}</td>
                  <td>
                    {payment.createdAt
                      ? new Date(payment.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No payments found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Payments;
