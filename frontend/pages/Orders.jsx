import { useEffect, useState } from "react";
import { Plus, Search, X, ShoppingCart } from "lucide-react";

import Header from "../components/Header";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    client: "",
    orderNumber: "",
    orderAmount: "",
    dueDate: "",
    description: "",
  });

  const getList = (response) => {
    const body = response.data;

    if (Array.isArray(body)) return body;
    if (Array.isArray(body.data)) return body.data;
    if (Array.isArray(body.orders)) return body.orders;
    if (Array.isArray(body.data?.orders)) return body.data.orders;

    return [];
  };

  const fetchData = async () => {
    try {
      const [ordersResponse, clientsResponse] = await Promise.all([
        api.get("/orders"),
        api.get("/clients"),
      ]);

      setOrders(getList(ordersResponse));
      setClients(getList(clientsResponse));
    } catch (error) {
      console.error("Error fetching orders:", error);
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
      await api.post("/orders", {
        ...formData,
        orderAmount: Number(formData.orderAmount),
        dueDate: formData.dueDate || null,
      });

      setFormData({
        client: "",
        orderNumber: "",
        orderAmount: "",
        dueDate: "",
        description: "",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to create order");
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const filteredOrders = orders.filter((order) =>
    `${order.orderNumber} ${order.client?.companyName || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getStatusStyle = (status) => {
    if (status === "paid") return "bg-green-100 text-green-700";
    if (status === "overdue") return "bg-red-100 text-red-700";
    if (status === "partially_paid")
      return "bg-yellow-100 text-yellow-700";

    return "bg-slate-100 text-slate-600";
  };

  return (
    <div>
      <Header
        title="Orders"
        subtitle="Track customer orders and outstanding balances."
      />

      <main className="p-8">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              All Orders ({orders.length})
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Monitor orders from creation to payment.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Plus size={18} />
            Create Order
          </button>
        </div>

        <div className="relative mb-6 max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search orders or clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-slate-800">
                Create New Order
              </h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Client *
                  </label>
                  <select
                    name="client"
                    value={formData.client}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 bg-white"
                  >
                    <option value="">Select a client</option>
                    {clients.map((client) => (
                      <option key={client._id} value={client._id}>
                        {client.companyName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Order Number *
                  </label>
                  <input
                    name="orderNumber"
                    value={formData.orderNumber}
                    onChange={handleChange}
                    required
                    placeholder="e.g. ORD-002"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Order Amount (₹) *
                  </label>
                  <input
                    type="number"
                    name="orderAmount"
                    value={formData.orderAmount}
                    onChange={handleChange}
                    min="1"
                    required
                    placeholder="e.g. 50000"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Payment Due Date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-600 mb-1">
                    Order Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Add details about this order..."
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
                  Save Order
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <p className="p-6 text-slate-500">Loading orders...</p>
          ) : filteredOrders.length === 0 ? (
            <p className="p-6 text-slate-500">No orders found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Order</th>
                    <th className="px-6 py-4 font-medium">Client</th>
                    <th className="px-6 py-4 font-medium">Order Amount</th>
                    <th className="px-6 py-4 font-medium">Outstanding</th>
                    <th className="px-6 py-4 font-medium">Due Date</th>
                    <th className="px-6 py-4 font-medium">Payment Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
                            <ShoppingCart size={17} />
                          </div>
                          <span className="font-medium text-slate-800">
                            {order.orderNumber}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {order.client?.companyName || "Unknown client"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {formatCurrency(order.orderAmount)}
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-800">
                        {formatCurrency(order.outstandingBalance)}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {order.dueDate
                          ? new Date(order.dueDate).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus?.replace("_", " ") || "unpaid"}
                        </span>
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

export default Orders;