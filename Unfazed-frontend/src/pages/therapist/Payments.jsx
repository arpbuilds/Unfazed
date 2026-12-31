import { useEffect, useState } from "react";
import Layout from "../../components/common/Layout";
import axiosInstance from "../../api/axiosInstance";
import CheckoutModal from "../../components/payments/CheckoutModal";

const STATUS_STYLES = {
  paid: "bg-[#E6F4EE] text-[#176044]",
  pending: "bg-[#FDF3E3] text-[#9A5B13]",
  failed: "bg-[#FDECEC] text-[#9E2A2B]",
  refunded: "bg-[#FDECEC] text-[#9E2A2B]",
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

const Payments = () => {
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
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
              Payments
            </h1>
            <p className="text-sm text-[#5C6660] mt-1">
              Track session invoices, pending dues, and collected revenue.
            </p>
          </div>
          <button
            onClick={() => {
              setFeedback({ type: "", message: "" });
              setModalOpen(true);
            }}
            className="bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer self-start"
          >
            + New Invoice
          </button>
        </div>

        {/* Summary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
            <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
              Total Collected
            </p>
            <p className="text-2xl font-semibold text-[#176044] mt-1.5 tracking-tight">
              {formatINR(summary.totalCollected)}
            </p>
            <p className="text-xs text-[#5C6660] mt-1">
              {summary.paidCount} paid invoice(s)
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
            <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
              Pending Dues
            </p>
            <p className="text-2xl font-semibold text-[#9A5B13] mt-1.5 tracking-tight">
              {formatINR(summary.totalPending)}
            </p>
            <p className="text-xs text-[#5C6660] mt-1">
              {summary.pendingCount} pending invoice(s)
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-5">
            <p className="text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
              Refunded
            </p>
            <p className="text-2xl font-semibold text-[#1E2421] mt-1.5 tracking-tight">
              {formatINR(summary.totalRefunded)}
            </p>
            <p className="text-xs text-[#5C6660] mt-1">Lifetime refunds</p>
          </div>
        </section>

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

        {/* Filter & Table */}
        <section className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7E2] flex items-center justify-between gap-4">
            <h2 className="font-serif text-lg font-semibold text-[#1E2421]">
              Recent Invoices
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E5E7E2] bg-white px-3 py-1.5 text-xs text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {loading ? (
            <div className="p-10 text-center text-[#5C6660]">
              <div className="inline-block w-5 h-5 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
              <p className="text-sm">Loading payments...</p>
            </div>
          ) : payments.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-[#1E2421]">
                No payment records yet
              </p>
              <p className="text-xs text-[#5C6660] mt-1">
                Create an invoice to start tracking session billing.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto unfazed-scroll">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F7F7F4]/80 border-b border-[#E5E7E2] text-[11px] font-semibold text-[#5C6660] uppercase tracking-wider">
                    <th className="py-3.5 px-5">Client</th>
                    <th className="py-3.5 px-5">Description</th>
                    <th className="py-3.5 px-5">Method</th>
                    <th className="py-3.5 px-5">Amount</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7E2] text-sm">
                  {payments.map((p) => (
                    <tr
                      key={p._id}
                      className="hover:bg-[#F7F7F4]/60 transition-colors"
                    >
                      <td className="py-4 px-5">
                        <p className="font-medium text-[#1E2421]">
                          {p.client?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-[#5C6660]">
                          {p.client?.email}
                        </p>
                      </td>
                      <td className="py-4 px-5 text-[#1E2421]">
                        <p>{p.description}</p>
                        {p.gatewayTransactionId && (
                          <p className="text-[11px] text-[#5C6660] mt-0.5">
                            Txn: {p.gatewayTransactionId}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-5 text-[#5C6660] uppercase text-xs font-medium">
                        {p.method}
                      </td>
                      <td className="py-4 px-5 font-semibold text-[#1E2421] whitespace-nowrap">
                        {formatINR(p.amount)}
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            STATUS_STYLES[p.status] || STATUS_STYLES.pending
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right space-x-3 whitespace-nowrap">
                        {p.status === "pending" && (
                          <>
                            <button
                              onClick={() => setCheckoutPayment(p)}
                              className="text-xs font-semibold text-[#176044] hover:underline cursor-pointer"
                            >
                              Pay (Test)
                            </button>
                            <button
                              onClick={() => handleMarkPaid(p._id)}
                              className="text-xs font-medium text-[#5C6660] hover:text-[#1E2421] hover:underline cursor-pointer"
                            >
                              Mark Paid
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDownloadInvoice(p._id)}
                          className="text-xs font-medium text-[#1E3A34] hover:underline cursor-pointer"
                        >
                          Invoice PDF
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="text-xs font-medium text-[#9E2A2B] hover:underline cursor-pointer"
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
      </div>

      {/* New Invoice Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-[#1E2421]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-[#E5E7E2] shadow-xl w-full max-w-md p-6">
            <h3 className="font-serif text-xl font-semibold text-[#1E2421]">
              Create Invoice
            </h3>

            {feedback.message && (
              <div className="mt-3 p-3 rounded-xl text-xs bg-[#FDECEC] text-[#9E2A2B] border border-[#F5CECE]">
                {feedback.message}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
                  Client
                </label>
                <select
                  required
                  value={form.clientId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, clientId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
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
                  <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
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
                    className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
                  Method
                </label>
                <select
                  value={form.method}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, method: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                >
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="razorpay">Razorpay</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6660] uppercase tracking-wider mb-1">
                  Transaction Reference (optional)
                </label>
                <input
                  type="text"
                  placeholder="UPI/Ref ID"
                  value={form.transactionRef}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, transactionRef: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E5E7E2] bg-white px-3.5 py-2 text-sm text-[#1E2421] focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none"
                />
              </div>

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
    </Layout>
  );
};

export default Payments;
