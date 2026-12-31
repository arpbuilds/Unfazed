import { useEffect, useState } from "react";
import Layout from "../../components/common/Layout";
import axiosInstance from "../../api/axiosInstance";

const STATUS_STYLES = {
  lead: "bg-[#FDF3E3] text-[#9A5B13]",
  active: "bg-[#E6F4EE] text-[#176044]",
  paused: "bg-[#EFEFEA] text-[#5C6660]",
  archived: "bg-[#FDECEC] text-[#9E2A2B]",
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
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
              Clients
            </h1>
            <p className="text-sm text-[#5C6660] mt-1">
              Clients who book via your link are added here automatically.
            </p>
          </div>
          <button
            onClick={openAddModal}
            className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer self-start"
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
              className="flex-1 rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] placeholder:text-[#5C6660]/70 focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
            />
            <button
              type="submit"
              className="border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
            className={`p-3.5 rounded-xl text-sm border ${
              feedback.type === "success"
                ? "bg-[#E6F4EE] text-[#176044] border-[#CBE6D9]"
                : "bg-[#FDECEC] text-[#9E2A2B] border-[#F5CECE]"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client List */}
          <div className="lg:col-span-2 rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-[#5C6660]">
                <div className="inline-block w-5 h-5 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
                <p className="text-sm">Loading clients...</p>
              </div>
            ) : clients.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-semibold text-[#1E2421]">
                  No clients found
                </p>
                <p className="text-xs text-[#5C6660] mt-1">
                  Try adjusting your filter or add a new client record.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7E2]">
                {clients.map((c) => {
                  const isSelected = selectedClient?._id === c._id;
                  return (
                    <div
                      key={c._id}
                      onClick={() => openClientDetail(c._id)}
                      className={`p-4 sm:px-5 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                        isSelected ? "bg-[#EBF1EE]" : "hover:bg-[#F7F7F4]/80"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                            isSelected
                              ? "bg-[#1E3A34] text-white"
                              : "bg-[#EFEFEA] text-[#1E3A34]"
                          }`}
                        >
                          {c.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1E2421] truncate">
                            {c.name}
                          </p>
                          <p className="text-xs text-[#5C6660] truncate">
                            {c.email}
                          </p>
                          {c.tags?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {c.tags.map((t) => (
                                <span
                                  key={t}
                                  className="px-2 py-0.5 rounded-full bg-[#F7F7F4] border border-[#E5E7E2] text-[#5C6660] text-[11px]"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize shrink-0 ${
                          STATUS_STYLES[c.status] || STATUS_STYLES.active
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Client Detail & Session History */}
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-6 h-fit">
            {detailLoading ? (
              <div className="py-8 text-center text-[#5C6660]">
                <div className="inline-block w-5 h-5 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
                <p className="text-sm">Loading details...</p>
              </div>
            ) : !selectedClient ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-[#1E2421]">
                  No client selected
                </p>
                <p className="text-xs text-[#5C6660] mt-1 leading-relaxed">
                  Select a client to view intake notes and session history.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold text-[#1E2421] truncate">
                      {selectedClient.name}
                    </h3>
                    <p className="text-xs text-[#5C6660] truncate mt-0.5">
                      {selectedClient.email}
                    </p>
                    {selectedClient.phone && (
                      <p className="text-xs text-[#5C6660] mt-0.5">
                        {selectedClient.phone}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize shrink-0 ${
                      STATUS_STYLES[selectedClient.status] ||
                      STATUS_STYLES.active
                    }`}
                  >
                    {selectedClient.status}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                    Intake Notes
                  </p>
                  <p className="text-sm text-[#1E2421] mt-1.5 whitespace-pre-wrap leading-relaxed">
                    {selectedClient.intakeNotes || "No notes added yet."}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                    Sessions ({clientSessions.length})
                  </p>
                  {clientSessions.length === 0 ? (
                    <p className="text-xs text-[#5C6660] mt-1.5">
                      No sessions recorded yet.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {clientSessions.map((s) => (
                        <li
                          key={s._id}
                          className="text-xs px-3 py-2 rounded-xl bg-[#F7F7F4] border border-[#E5E7E2] flex justify-between items-center"
                        >
                          <span className="font-medium text-[#1E2421]">
                            {s.date}
                          </span>
                          <span className="text-[#5C6660]">
                            {s.startTime} – {s.endTime}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t border-[#E5E7E2]">
                  <button
                    onClick={() => openEditModal(selectedClient)}
                    className="flex-1 border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] rounded-xl px-4 py-2 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(selectedClient._id)}
                    className="flex-1 rounded-xl border border-[#F5CECE] bg-[#FDECEC]/60 hover:bg-[#FDECEC] py-2 text-xs font-medium text-[#9E2A2B] transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-[#1E2421]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-[#E5E7E2] shadow-xl w-full max-w-md p-6">
            <h3 className="font-serif text-xl font-semibold text-[#1E2421]">
              {editingClient ? "Edit Client" : "Add Client"}
            </h3>

            {feedback.message && (
              <div className="mt-3 p-3 rounded-xl text-xs bg-[#FDECEC] text-[#9E2A2B] border border-[#F5CECE]">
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
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none disabled:bg-[#F7F7F4] disabled:text-[#5C6660]"
              />
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <textarea
                rows={3}
                placeholder="Intake notes..."
                value={form.intakeNotes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, intakeNotes: e.target.value }))
                }
                className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Clients;
