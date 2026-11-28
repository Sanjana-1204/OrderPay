import { useEffect, useState } from "react";
import { Plus, Search, X, Wallet } from "lucide-react";

import Header from "../components/Header";
import api from "../services/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    order: "",
    amount: "",
    paymentMethod: "bank_transfer",
    referenceNumber: "",
    notes: "",
  });

  const getList = (response) => {
    const body = response.data;

    if (Array.isArray(body)) return body;
    if (Array.isArray(body.data)) return body.data;
    if (Array.isArray(body.payments)) return body.payments;
    if (Array.isArray(body.data?.payments)) return body.data.payments;

    return [];
  };

  const fetchData = async () => {
    try {
      const [paymentsResponse, ordersResponse] = await Promise.all([
        api.get("/payments"),
        api.get("/orders"),
      ]);

      setPayments(getList(paymentsResponse));
      setOrders(getList(ordersResponse));
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/payments", {
        ...formData,
        amount: Number(formData.amount),
      });

      setFormData({
        order: "",
        amount: "",
        paymentMethod: "bank_transfer",
        referenceNumber: "",
        notes: "",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to record payment");
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const filteredPayments = payments.filter((payment) => {
    const orderNumber = payment.order?.orderNumber || "";
    const clientName = payment.order?.client?.companyName || "";

    return `${orderNumber} ${clientName} ${payment.referenceNumber || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <div>
      <Header
        title="Payments"
        subtitle="Record incoming payments and track collection history."
      />

      <main className="p-8">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Payment History ({payments.length})
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Every payment is linked to its corresponding order.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Plus size={18} />
            Record Payment
          </button>
        </div>

        <div className="relative mb-6 max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search payments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-slate-800">
                Record New Payment
              </h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Order *
                  </label>

                  <select
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
                  >
                    <option value="">Select an outstanding order</option>

                    {orders
                      .filter((order) => order.outstandingBalance > 0)
                      .map((order) => (
                        <option key={order._id} value={order._id}>
                          {order.orderNumber} —{" "}
                          {order.client?.companyName || "Unknown client"} (
                          {formatCurrency(order.outstandingBalance)} due)
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Amount (₹) *
                  </label>

                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="Enter payment amount"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Payment Method
                  </label>

                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="cheque">Cheque</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Transaction Reference
                  </label>

                  <input
                    name="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={handleChange}
                    placeholder="UTR / Transaction ID"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Notes
                  </label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Optional payment notes..."
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <p className="p-6 text-slate-500">Loading payments...</p>
          ) : filteredPayments.length === 0 ? (
            <p className="p-6 text-slate-500">No payments found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Order</th>
                    <th className="px-6 py-4 font-medium">Client</th>
                    <th className="px-6 py-4 font-medium">Amount Received</th>
                    <th className="px-6 py-4 font-medium">Method</th>
                    <th className="px-6 py-4 font-medium">Reference</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {payment.order?.orderNumber || "Unknown order"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {payment.order?.client?.companyName || "Unknown client"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-green-700">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="px-6 py-4 text-slate-600 capitalize">
                        {payment.paymentMethod?.replace("_", " ")}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {payment.referenceNumber || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {new Date(payment.paymentDate).toLocaleDateString(
                          "en-IN"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Payments;