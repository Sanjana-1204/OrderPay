import { useEffect, useState } from "react";
import { Plus, Search, Building2, X } from "lucide-react";

import Header from "../components/Header";
import api from "../services/api";

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    companyName: "",
    companyEmail: "",
    companyContactNumber: "",
    contactPerson: "",
    contactPersonEmail: "",
    contactPersonPhone: "",
    address: "",
  });

  const fetchClients = async () => {
    try {
      const response = await api.get("/clients");
      const body = response.data;

      const data = Array.isArray(body)
        ? body
        : Array.isArray(body.data)
        ? body.data
        : Array.isArray(body.clients)
        ? body.clients
        : [];

      setClients(data);
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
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
      await api.post("/clients", formData);

      setFormData({
        companyName: "",
        companyEmail: "",
        companyContactNumber: "",
        contactPerson: "",
        contactPersonEmail: "",
        contactPersonPhone: "",
        address: "",
      });

      setShowForm(false);
      fetchClients();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to add client");
    }
  };

  const filteredClients = clients.filter((client) =>
    client.companyName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Header
        title="Clients"
        subtitle="Manage your business relationships."
      />

      <main className="p-8">
        {/* Page actions */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              All Clients ({clients.length})
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Keep your customer information organized.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Plus size={18} />
            Add Client
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Add Client Form */}
        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-lg text-slate-800">
                Add New Client
              </h3>

              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  ["companyName", "Company Name", true],
                  ["companyEmail", "Company Email"],
                  ["companyContactNumber", "Company Contact Number"],
                  ["contactPerson", "Contact Person"],
                  ["contactPersonEmail", "Contact Person Email"],
                  ["contactPersonPhone", "Contact Person Phone"],
                  ["address", "Address"],
                ].map(([name, label, required]) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-slate-600 mb-1">
                      {label}
                    </label>
                    <input
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      required={!!required}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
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
                  Save Client
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Clients Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <p className="p-6 text-slate-500">Loading clients...</p>
          ) : filteredClients.length === 0 ? (
            <p className="p-6 text-slate-500">No clients found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Company</th>
                    <th className="px-6 py-4 font-medium">Contact Person</th>
                    <th className="px-6 py-4 font-medium">Email</th>
                    <th className="px-6 py-4 font-medium">Phone</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((client) => (
                    <tr key={client._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg text-blue-700">
                            <Building2 size={18} />
                          </div>
                          <span className="font-medium text-slate-800">
                            {client.companyName}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {client.contactPerson || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {client.companyEmail || "—"}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {client.companyContactNumber || "—"}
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

export default Clients;