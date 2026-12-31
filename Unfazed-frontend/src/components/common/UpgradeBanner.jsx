const UpgradeBanner = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="p-4 rounded-2xl bg-[#FDF3E3] border border-[#F2DCBA] flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-[#9A5B13] uppercase tracking-wider">
          Upgrade Required
        </p>
        <p className="text-sm text-[#7A470E] mt-0.5 leading-relaxed">
          {message}
        </p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-[#9A5B13] hover:text-[#6E3F0A] px-2 py-1 rounded-lg hover:bg-[#F7E5C8] transition-colors cursor-pointer shrink-0"
        >
          Dismiss
        </button>
      )}
    </div>
  );
};

export default UpgradeBanner;
