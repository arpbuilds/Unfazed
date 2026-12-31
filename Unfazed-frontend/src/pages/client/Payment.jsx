import { Link } from "react-router-dom";

const Payment = () => {
  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1E2421] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-7">
          <span className="w-8 h-8 rounded-xl bg-[#1E3A34] text-white flex items-center justify-center font-serif text-base font-semibold">
            U
          </span>
          <span className="font-serif text-xl font-semibold text-[#1E3A34] tracking-tight">
            Unfazed
          </span>
        </div>

        <div className="rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold text-[#1E2421]">
            Client Payments
          </h1>
          <p className="text-sm text-[#5C6660] mt-2 leading-relaxed">
            Invoices and payment records are securely available inside your
            therapist&apos;s client portal.
          </p>
          <Link
            to="/login"
            className="inline-block mt-6 border border-[#E5E7E2] bg-white hover:bg-[#F7F7F4] text-[#1E2421] rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Payment;
