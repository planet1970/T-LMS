"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  children,
  footer,
  maxWidth = "lg"
}: ModalProps) {
  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl"
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div 
        className={`bg-white rounded-2xl border border-slate-200 shadow-2xl w-full ${maxWidthClasses[maxWidth]} max-h-[85vh] flex flex-col overflow-hidden animate-scale-up`}
      >
        {/* Modal Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-start">
          <div>
            {badge && (
              <span className="font-extrabold text-[#7C3AED] text-xs bg-purple-50 border border-purple-100 px-2 py-0.5 rounded uppercase tracking-wide">
                {badge}
              </span>
            )}
            <h3 className="text-lg font-bold text-slate-800 mt-2">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Kapat"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>

        {/* Modal Footer */}
        {footer ? (
          <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-between items-center text-xs">
            {footer}
          </div>
        ) : (
          <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-end text-xs">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-colors cursor-pointer"
            >
              Kapat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
