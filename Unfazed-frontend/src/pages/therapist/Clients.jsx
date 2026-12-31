import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const STATUS_STYLES = {
  lead: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  paused: "bg-slate-100 text-slate-600 border-slate-200",
  archived: "bg-red-50 text-red-600 border-red-200",
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  status: "active",
  tags: "",
  intakeNotes: "",
};

const Clients = () => {
  const { therapist, logout } = useAuth();
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Client detail & session history drawer state
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientSessions, setClientSessions] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get("/clients", {
        params: {
          ...(search.trim() && { search: search.trim() }),
          ...(statusFilter !== "all" && { status: statusFilter }),
        },
      });
      setClients(data.clients || []);
    } catch {
      setFeedback({ type: "error", message: "Failed to load clients." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchClients();
  };

  const openAddModal = () => {
    setEditingClient(null);
    setForm(EMPTY_FORM);
    setFeedback({ type: "", message: "" });
    setModalOpen(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setForm({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      status: client.status || "active",
      tags: (client.tags || []).join(", "),
      intakeNotes: client.intakeNotes || "",
    });
    setFeedback({ type: "", message: "" });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      status: form.status,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      intakeNotes: form.intakeNotes,
    };

    try {
      if (editingClient) {
        await axiosInstance.put(`/clients/${editingClient._id}`, payload);
        setFeedback({ type: "success", message: "Client updated." });
      } else {
        await axiosInstance.post("/clients", payload);
        setFeedback({ type: "success", message: "Client added." });
      }
      setModalOpen(false);
      fetchClients();
      if (selectedClient && editingClient?._id === selectedClient._id) {
        openClientDetail(editingClient._id);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Could not save client.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this client record?")) return;
    try {
      await axiosInstance.delete(`/clients/${id}`);
      if (selectedClient?._id === id) setSelectedClient(null);
      fetchClients();
    } catch {
      setFeedback({ type: "error", message: "Failed to delete client." });
    }
  };

  const openClientDetail = async (id) => {
    setDetailLoading(true);
    try {
      const { data } = await axiosInstance.get(`/clients/${id}`);
      setSelectedClient(data.client);
      setClientSessions(data.sessions || []);
    } catch {
      setFeedback({ type: "error", message: "Failed to load client details." });
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Client CRM</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Profile
          </Link>
          <Link
            to="/schedule"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Schedule
          </Link>
          <Link
            to="/clients"
            className="text-sm font-medium text-slate-900 underline"
          >
            Clients
          </Link>
          <Link
            to="/analytics"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Analytics
          </Link>
          {therapist?.slug && (
            <Link
              to={`/${therapist.slug}`}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Public Page
            </Link>
          )}
          <button
            onClick={logout}
            className="text-sm rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Clients</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Clients who book via your link are added here automatically.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 cursor-pointer self-start"
          >
            + Add Client
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Search
            </button>
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">All statuses</option>
            <option value="lead">Lead</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {feedback.message && !modalOpen && (
          <div
            className={`p-3 rounded-lg text-sm border ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client List */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <p className="p-6 text-sm text-slate-500">Loading clients...</p>
            ) : clients.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No clients found.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {clients.map((c) => (
                  <div
                    key={c._id}
                    onClick={() => openClientDetail(c._id)}
                    className={`p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 ${
                      selectedClient?._id === c._id ? "bg-slate-50" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {c.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {c.email}
                      </p>
                      {c.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {c.tags.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize shrink-0 ${
                        STATUS_STYLES[c.status] || STATUS_STYLES.active
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Detail & Session History */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 h-fit">
            {detailLoading ? (
              <p className="text-sm text-slate-500">Loading details...</p>
            ) : !selectedClient ? (
              <p className="text-sm text-slate-500">
                Select a client to view intake notes and session history.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedClient.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedClient.email}
                    </p>
                    {selectedClient.phone && (
                      <p className="text-xs text-slate-500">
                        {selectedClient.phone}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${
                      STATUS_STYLES[selectedClient.status] ||
                      STATUS_STYLES.active
                    }`}
                  >
                    {selectedClient.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Intake Notes
                  </p>
                  <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                    {selectedClient.intakeNotes || "No notes added yet."}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Sessions ({clientSessions.length})
                  </p>
                  {clientSessions.length === 0 ? (
                    <p className="text-xs text-slate-500 mt-1">
                      No sessions recorded yet.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {clientSessions.map((s) => (
                        <li
                          key={s._id}
                          className="text-xs p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between"
                        >
                          <span className="font-medium text-slate-800">
                            {s.date}
                          </span>
                          <span className="text-slate-600">
                            {s.startTime} – {s.endTime}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => openEditModal(selectedClient)}
                    className="flex-1 rounded-lg border border-slate-300 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(selectedClient._id)}
                    className="flex-1 rounded-lg border border-red-200 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-900">
              {editingClient ? "Edit Client" : "Add Client"}
            </h3>

            {feedback.message && (
              <div className="mt-3 p-2.5 rounded-lg text-xs bg-red-50 text-red-700 border border-red-200">
                {feedback.message}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Full name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                disabled={Boolean(editingClient)}
                placeholder="Email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
              />
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="archived">Archived</option>
              </select>
              <input
                type="text"
                placeholder="Tags (comma-separated, e.g. anxiety, evening)"
                value={form.tags}
                onChange={(e) =>
                  setForm((p) => ({ ...p, tags: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Intake notes..."
                value={form.intakeNotes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, intakeNotes: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
