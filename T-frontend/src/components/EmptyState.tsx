import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/**
 * Evrensel boş liste / içerik yok durumu bileşeni.
 * Tablo, liste veya kart alanlarında kullanılır.
 */
export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200 border-dashed flex flex-col items-center gap-3">
      {icon && (
        <div className="text-slate-300 mb-1">
          {icon}
        </div>
      )}
      <p className="text-sm font-bold text-slate-500">{title}</p>
      {description && (
        <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">{description}</p>
      )}
      {action && (
        <div className="mt-2">
          {action}
        </div>
      )}
    </div>
  );
}
