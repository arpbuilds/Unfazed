import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import CheckoutModal from "../../components/payments/CheckoutModal";

const STATUS_STYLES = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  refunded: "bg-slate-100 text-slate-600 border-slate-200",
};

const EMPTY_FORM = {
  clientId: "",
  amount: "",
  method: "upi",
  status: "pending",
  description: "Therapy Session (50 min)",
  transactionRef: "",
};

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const Payment = () => {
  const { therapist, logout } = useAuth();
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [summary, setSummary] = useState({
    totalCollected: 0,
    totalPending: 0,
    totalRefunded: 0,
    paidCount: 0,
    pendingCount: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [checkoutPayment, setCheckoutPayment] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [payRes, sumRes] = await Promise.all([
        axiosInstance.get("/payments", {
          params: statusFilter !== "all" ? { status: statusFilter } : {},
        }),
        axiosInstance.get("/payments/summary"),
      ]);
      setPayments(payRes.data.payments || []);
      if (sumRes.data.summary) setSummary(sumRes.data.summary);
    } catch {
      setFeedback({ type: "error", message: "Failed to load payments." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadClients = async () => {
      try {
        const { data } = await axiosInstance.get("/clients");
        setClients(data.clients || []);
        if (data.clients?.length > 0) {
          setForm((prev) => ({
            ...prev,
            clientId: prev.clientId || data.clients[0]._id,
          }));
        }
      } catch {
        // ignore silently
      }
    };
    loadClients();
  }, []);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      await axiosInstance.post("/payments", {
        ...form,
        amount: Number(form.amount),
      });
      setModalOpen(false);
      setForm({
        ...EMPTY_FORM,
        clientId: clients[0]?._id || "",
      });
      setFeedback({ type: "success", message: "Invoice created." });
      loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Could not create invoice.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await axiosInstance.put(`/payments/${id}`, { status: "paid" });
      setFeedback({ type: "success", message: "Payment marked as paid." });
      loadData();
    } catch {
      setFeedback({
        type: "error",
        message: "Failed to update payment status.",
      });
    }
  };

  const handleDownloadInvoice = async (paymentId) => {
    try {
      const res = await axiosInstance.get(`/payments/${paymentId}/invoice`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setFeedback({
        type: "error",
        message: "Failed to download invoice PDF.",
      });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this payment record?")) return;
    try {
      await axiosInstance.delete(`/payments/${id}`);
      loadData();
    } catch {
      setFeedback({ type: "error", message: "Failed to delete payment." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Unfazed</h1>
          <p className="text-xs text-slate-500">Payments & Billing</p>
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
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Clients
          </Link>
          <Link
            to="/notes"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Notes
          </Link>
          <Link
            to="/payments"
            className="text-sm font-medium text-slate-900 underline"
          >
            Payments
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
            <h2 className="text-2xl font-bold text-slate-900">Payments</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Track session invoices, pending dues, and collected revenue.
            </p>
          </div>
          <button
            onClick={() => {
              setFeedback({ type: "", message: "" });
              setModalOpen(true);
            }}
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 cursor-pointer self-start"
          >
            + New Invoice
          </button>
        </div>

        {/* Summary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Total Collected
            </p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {formatINR(summary.totalCollected)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {summary.paidCount} paid invoice(s)
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Pending Dues
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {formatINR(summary.totalPending)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {summary.pendingCount} pending invoice(s)
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Refunded
            </p>
            <p className="text-2xl font-bold text-slate-700 mt-1">
              {formatINR(summary.totalRefunded)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Lifetime refunds</p>
          </div>
        </section>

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

        {/* Filter & Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Invoices
            </h3>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading payments...</p>
          ) : payments.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No payment records yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                    <th className="py-3 px-5">Client</th>
                    <th className="py-3 px-5">Description</th>
                    <th className="py-3 px-5">Method</th>
                    <th className="py-3 px-5">Amount</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-slate-900">
                          {p.client?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.client?.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700">
                        <p>{p.description}</p>
                        {p.gatewayTransactionId && (
                          <p className="text-[11px] text-slate-400">
                            Txn: {p.gatewayTransactionId}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 uppercase text-xs">
                        {p.method}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        {formatINR(p.amount)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                            STATUS_STYLES[p.status] || STATUS_STYLES.pending
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                        {p.status === "pending" && (
                          <>
                            <button
                              onClick={() => setCheckoutPayment(p)}
                              className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                            >
                              Pay (Test)
                            </button>
                            <button
                              onClick={() => handleMarkPaid(p._id)}
                              className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDownloadInvoice(p._id)}
                          className="text-xs font-medium text-slate-700 hover:underline cursor-pointer"
                        >
                          Invoice PDF
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* New Invoice Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-900">Create Invoice</h3>

            {feedback.message && (
              <div className="mt-3 p-2.5 rounded-lg text-xs bg-red-50 text-red-700 border border-red-200">
                {feedback.message}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Client
                </label>
                <select
                  required
                  value={form.clientId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, clientId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="" disabled>
                    Select a client...
                  </option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="1500"
                    value={form.amount}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, amount: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Method
                </label>
                <select
                  value={form.method}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, method: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="razorpay">Razorpay</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Transaction Reference (optional)
                </label>
                <input
                  type="text"
                  placeholder="UPI/Ref ID"
                  value={form.transactionRef}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, transactionRef: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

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
                  {saving ? "Saving..." : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulated Razorpay Checkout Modal */}
      <CheckoutModal
        payment={checkoutPayment}
        onClose={() => setCheckoutPayment(null)}
        onSuccess={(updated) => {
          setCheckoutPayment(null);
          setFeedback({
            type: "success",
            message: `Test payment captured (${updated.gatewayTransactionId})`,
          });
          loadData();
        }}
      />
    </div>
  );
};

export default Payment;
