
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurants } from "../services/ownerService";

import {
  getOwnerSalesSummary,
  getOwnerPaymentReport,
  getOwnerDailySales,
  getOwnerMonthlySales,
} from "../services/ownerReportService";

import "../styles/OwnerReports.css";

function OwnerReports() {
  const { token } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState("");

  const [summary, setSummary] = useState({});
  const [payments, setPayments] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const result = await getMyRestaurants(token);

        const list = Array.isArray(result)
          ? result
          : result.restaurants || [];

        setRestaurants(list);

        if (list.length > 0) {
          setRestaurantId(String(list[0].restaurant_id));
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    if (token) {
      loadRestaurants();
    }
  }, [token]);

  useEffect(() => {
    if (!restaurantId || !token) return;

    const loadReports = async () => {
      setLoading(true);
      setError("");

      try {
        const [summaryData, paymentData, dailyData, monthlyData] =
          await Promise.all([
            getOwnerSalesSummary(restaurantId, token),
            getOwnerPaymentReport(restaurantId, token),
            getOwnerDailySales(restaurantId, token),
            getOwnerMonthlySales(restaurantId, token),
          ]);

        setSummary(summaryData.summary || {});
        setPayments(paymentData.payments || []);
        setDailySales(dailyData.dailySales || []);
        setMonthlySales(monthlyData.monthlySales || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, [restaurantId, token]);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const totalRevenue = Number(summary.total_revenue || 0);
  const successfulOrders = Number(summary.successful_orders || 0);

  const averageOrderValue =
    successfulOrders > 0
      ? totalRevenue / successfulOrders
      : 0;

  if (loading) {
    return (
      <div className="owner-reports-page">
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="owner-reports-page">

      <div className="owner-reports-header">
        <div>
          <h1>Owner Reports</h1>
          <p>Track your restaurant sales and payments.</p>
        </div>

        <select
          value={restaurantId}
          onChange={(e) => setRestaurantId(e.target.value)}
        >
          {restaurants.map((restaurant) => (
            <option
              key={restaurant.restaurant_id}
              value={restaurant.restaurant_id}
            >
              {restaurant.restaurant_name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="report-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          {/* SUMMARY CARDS */}

          <div className="report-summary-grid">

            <div className="report-card">
              <h4>Total Revenue</h4>
              <h2>{formatCurrency(totalRevenue)}</h2>
              <p>Successful payments</p>
            </div>

            <div className="report-card">
              <h4>Total Orders</h4>
              <h2>{summary.total_orders || 0}</h2>
              <p>All order statuses</p>
            </div>

            <div className="report-card">
              <h4>Successful Orders</h4>
              <h2>{summary.successful_orders || 0}</h2>
              <p>Successfully paid</p>
            </div>

            <div className="report-card">
              <h4>Average Order Value</h4>
              <h2>{formatCurrency(averageOrderValue)}</h2>
              <p>Revenue per successful order</p>
            </div>

          </div>

          {/* PAYMENT SUMMARY */}

          <section className="report-section">
            <h2>Payment Overview</h2>

            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Payment Method</th>
                    <th>Payment Status</th>
                    <th>Transactions</th>
                    <th>Total Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.length > 0 ? (
                    payments.map((payment, index) => (
                      <tr key={index}>
                        <td>{payment.payment_method}</td>
                        <td>{payment.payment_status}</td>
                        <td>{payment.total_transactions}</td>
                        <td>{formatCurrency(payment.total_amount)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">No payment records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* DAILY SALES */}

          <section className="report-section">
            <h2>Daily Sales</h2>

            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Orders</th>
                    <th>Total Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {dailySales.length > 0 ? (
                    dailySales.map((sale, index) => (
                      <tr key={index}>
                        <td>
                          {new Date(sale.sale_date).toLocaleDateString("en-IN")}
                        </td>
                        <td>{sale.total_orders}</td>
                        <td>{formatCurrency(sale.total_revenue)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3">No daily sales found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* MONTHLY SALES */}

          <section className="report-section">
            <h2>Monthly Sales</h2>

            <div className="report-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Total Orders</th>
                    <th>Total Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlySales.length > 0 ? (
                    monthlySales.map((sale, index) => (
                      <tr key={index}>
                        <td>
                          {new Date(sale.sale_month).toLocaleDateString(
                            "en-IN",
                            {
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </td>
                        <td>{sale.total_orders}</td>
                        <td>{formatCurrency(sale.total_revenue)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3">No monthly sales found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* PAYMENT COUNTS */}

          <section className="report-section">
            <h2>Payment Status Summary</h2>

            <div className="report-payment-cards">
              <div>
                <span>Pending Payments</span>
                <h3>{summary.pending_payments || 0}</h3>
              </div>

              <div>
                <span>Failed Payments</span>
                <h3>{summary.failed_payments || 0}</h3>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default OwnerReports;
