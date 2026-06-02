interface StatusBadgeProps {
  isActive: boolean;
  activeLabel?: string;
  passiveLabel?: string;
  size?: "sm" | "md";
  onClick?: () => void;
  title?: string;
}

/**
 * Evrensel Aktif/Pasif durum rozeti.
 * onClick verilirse tıklanabilir buton olarak render edilir (toggle için).
 */
export default function StatusBadge({
  isActive,
  activeLabel = "Aktif",
  passiveLabel = "Pasif",
  size = "sm",
  onClick,
  title,
}: StatusBadgeProps) {
  const baseClass = size === "md"
    ? "px-3 py-1.5 text-[10px] font-extrabold rounded-full transition-all active:scale-95 shadow-sm"
    : "px-2.5 py-0.5 rounded-full text-[9px] font-extrabold inline-block";

  const colorClass = isActive
    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
    : "bg-rose-50 text-rose-700 border border-rose-100";

  const hoverClass = onClick
    ? isActive
      ? "hover:bg-emerald-100 cursor-pointer"
      : "hover:bg-rose-100 cursor-pointer"
    : "";

  const label = isActive ? activeLabel : passiveLabel;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title || "Aktif/Pasif durumunu değiştirmek için tıklayın"}
        className={`${baseClass} ${colorClass} ${hoverClass}`}
      >
        {label}
      </button>
    );
  }

  return (
    <span className={`${baseClass} ${colorClass}`}>
      {label}
    </span>
  );
}
