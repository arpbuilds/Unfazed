const UpgradeBanner = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold text-amber-800 uppercase">Upgrade Required</p>
        <p className="text-sm text-amber-900 mt-0.5">{message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-amber-800 hover:underline cursor-pointer shrink-0"
        >
          Dismiss
        </button>
      )}
    </div>
  );
};

export default UpgradeBanner;