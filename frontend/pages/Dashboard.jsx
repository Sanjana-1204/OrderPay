import { useEffect, useState } from "react";
import {
  IndianRupee,
  AlertCircle,
  ShoppingCart,
  Users,
  ArrowUpRight,
} from "lucide-react";

import api from "../services/api";
import Header from "../components/Header";
import StatCard from "../components/StatCard";

function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersResponse, clientsResponse] = await Promise.all([
          api.get("/orders"),
          api.get("/clients"),
        ]);

        const getList = (response) => {
          const body = response.data;

          if (Array.isArray(body)) return body;
          if (Array.isArray(body.data)) return body.data;
          if (Array.isArray(body.orders)) return body.orders;
          if (Array.isArray(body.clients)) return body.clients;
          if (Array.isArray(body.data?.orders)) return body.data.orders;
          if (Array.isArray(body.data?.clients)) return body.data.clients;

          return [];
        };

        setOrders(getList(ordersResponse));
        setClients(getList(clientsResponse));
      } catch (err) {
        console.error("Dashboard error:", err);
        setError("Unable to load dashboard data. Check your backend server.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalReceivables = orders.reduce(
    (total, order) => total + Number(order.outstandingBalance || 0),
    0
  );

  const overdueOrders = orders.filter(
    (order) =>
      Number(order.outstandingBalance) > 0 &&
      order.dueDate &&
      new Date(order.dueDate) < new Date()
  );

  const overdueAmount = overdueOrders.reduce(
    (total, order) => total + Number(order.outstandingBalance || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const stats = [
    {
      title: "Total Receivables",
      value: formatCurrency(totalReceivables),
      description: "Outstanding across all orders",
      icon: IndianRupee,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Overdue Amount",
      value: formatCurrency(overdueAmount),
      description: `${overdueOrders.length} overdue orders`,
      icon: AlertCircle,
      color: "bg-red-100 text-red-700",
    },
    {
      title: "Total Orders",
      value: orders.length,
      description: "Orders recorded in OrderPay",
      icon: ShoppingCart,
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Total Clients",
      value: clients.length,
      description: "Businesses in your network",
      icon: Users,
      color: "bg-green-100 text-green-700",
    },
  ];

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="Here's what's happening with your business today."
      />

      <main className="p-8">
        {loading ? (
          <p className="text-slate-500">Loading dashboard...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
            </div>

            {/* Recent Orders */}
            <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="p-6 flex items-center justify-between border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Recent Orders
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Track your latest customer orders
                  </p>
                </div>

                <span className="text-sm text-blue-600 font-medium">
                  Latest activity
                </span>
              </div>

              {orders.length === 0 ? (
                <p className="p-6 text-slate-500">No orders found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-6 py-4 font-medium">Order ID</th>
                        <th className="px-6 py-4 font-medium">Client</th>
                        <th className="px-6 py-4 font-medium">Order Amount</th>
                        <th className="px-6 py-4 font-medium">Outstanding</th>
                        <th className="px-6 py-4 font-medium">Payment Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {[...orders]
                        .sort(
                          (a, b) =>
                            new Date(b.createdAt) - new Date(a.createdAt)
                        )
                        .slice(0, 5)
                        .map((order) => (
                          <tr key={order._id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 font-medium text-slate-800">
                              {order.orderNumber}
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

                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  order.outstandingBalance === 0
                                    ? "bg-green-100 text-green-700"
                                    : overdueOrders.some(
                                        (item) => item._id === order._id
                                      )
                                    ? "bg-red-100 text-red-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {order.outstandingBalance === 0
                                  ? "Paid"
                                  : overdueOrders.some(
                                      (item) => item._id === order._id
                                    )
                                  ? "Overdue"
                                  : order.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;