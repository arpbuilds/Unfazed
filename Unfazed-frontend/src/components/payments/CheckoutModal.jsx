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
        { method },
      );
      onSuccess(data.payment);
    } catch (err) {
      setError(
        err.response?.data?.message || "Payment simulation failed. Try again.",
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2421]/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl border border-[#E5E7E2] overflow-hidden">
        {/* Header */}
        <div className="bg-[#1E3A34] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-[#EBF1EE]/80 uppercase tracking-wider">
              Unfazed Pay · Test Mode
            </p>
            <h3 className="font-sans text-2xl font-semibold mt-1 tracking-tight">
              {formatINR(payment.amount)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#EBF1EE]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="p-3.5 rounded-xl bg-[#F7F7F4] border border-[#E5E7E2]">
            <p className="text-sm font-medium text-[#1E2421]">
              {payment.description || "Therapy Session"}
            </p>
            <p className="text-xs text-[#5C6660] mt-0.5">
              Client: {payment.client?.name || "Client"}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#5C6660] uppercase tracking-wider">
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
                className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                  method === m.id
                    ? "border-[#1E3A34] bg-[#EBF1EE] text-[#1E3A34]"
                    : "border-[#E5E7E2] bg-white text-[#5C6660] hover:bg-[#F7F7F4] hover:text-[#1E2421]"
                }`}
              >
                <span>{m.label}</span>
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    method === m.id ? "border-[#1E3A34]" : "border-[#C9CEC5]"
                  }`}
                >
                  {method === m.id && (
                    <span className="w-2 h-2 rounded-full bg-[#1E3A34]" />
                  )}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <p className="text-xs text-[#9E2A2B] bg-[#FDECEC] border border-[#F5CECE] rounded-xl p-3">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handlePay}
            disabled={processing}
            className="w-full rounded-xl bg-[#1E3A34] hover:bg-[#3F6A5A] text-white py-2.5 px-4 text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
          >
            {processing
              ? "Processing Test Payment..."
              : `Pay ${formatINR(payment.amount)} (Simulated)`}
          </button>

          <p className="text-[11px] text-center text-[#5C6660] leading-relaxed">
            No real money is charged. Generates a test transaction ID &amp; 2%
            fee breakdown.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
