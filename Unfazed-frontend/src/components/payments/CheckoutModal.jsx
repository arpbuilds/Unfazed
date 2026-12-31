import { useState } from "react";
import axiosInstance from "../../api/axiosInstance";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const CheckoutModal = ({ payment, onClose, onSuccess }) => {
  const [method, setMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  if (!payment) return null;

  const handlePay = async () => {
    setProcessing(true);
    setError("");
    try {
      // Brief pause to mimic gateway confirmation
      await new Promise((r) => setTimeout(r, 900));
      const { data } = await axiosInstance.post(
        `/payments/${payment._id}/simulate-pay`,
        { method }
      );
      onSuccess(data.payment);
    } catch (err) {
      setError(
        err.response?.data?.message || "Payment simulation failed. Try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-300 uppercase tracking-wide">
              Unfazed Pay (Test Mode)
            </p>
            <h3 className="text-lg font-bold mt-0.5">
              {formatINR(payment.amount)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="text-slate-300 hover:text-white text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-500">
            <p className="font-medium text-slate-800">
              {payment.description || "Therapy Session"}
            </p>
            <p className="mt-0.5">
              Client: {payment.client?.name || "Client"}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              Select Payment Method
            </p>
            {[
              { id: "upi", label: "UPI (GPay / PhonePe / Paytm)" },
              { id: "card", label: "Card (Test Visa / Mastercard)" },
              { id: "netbanking", label: "Netbanking" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm font-medium cursor-pointer ${
                  method === m.id
                    ? "border-slate-900 bg-slate-50 text-slate-900"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handlePay}
            disabled={processing}
            className="w-full rounded-xl bg-emerald-700 text-white py-2.5 text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            {processing
              ? "Processing Test Payment..."
              : `Pay ${formatINR(payment.amount)} (Simulated)`}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            No real money is charged. Generates a test transaction ID &amp; 2% fee breakdown.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;