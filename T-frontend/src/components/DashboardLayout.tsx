"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  GraduationCap,
  CalendarDays,
  Library,
  CreditCard,
  MessageSquare,
  LogOut,
  Search,
  Bell,
  Mail,
  Settings,
  FileText,
  School
} from "lucide-react";
import Link from "next/link";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F1F5F9] font-sans text-slate-800 flex overflow-hidden h-screen w-full">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col justify-between hidden lg:flex flex-shrink-0 relative overflow-y-auto custom-scrollbar-dark shadow-2xl h-full">
        {/* Sidebar Background Gradient Decoration */}
        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-[#2563EB]/20 to-transparent pointer-events-none"></div>

        <div>
          {/* Logo */}
          <div className="h-20 flex items-center justify-start px-2 border-b border-slate-200 sticky top-0 bg-white z-10 w-full overflow-hidden">
            <Link href="/" className="flex items-center w-full h-full">
              <img src="/tlogo.png" alt="T-LMS Logo" className="h-full w-full object-contain object-left py-1 scale-[2.4] origin-left translate-x-2 translate-y-1.5 transition-transform" />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            <NavSection title="Ana Menü" />
            <NavItem href="/" icon={<LayoutDashboard size={20} />} label="Dashboard" active={pathname === "/"} />
            <NavItem href="/schools-departments" icon={<School size={20} />} label="Okul-Bölüm" active={pathname.startsWith("/schools-departments")} />
            <NavItem href="/courses" icon={<BookOpen size={20} />} label="Dersler" active={pathname.startsWith("/courses")} />
            <NavItem href="/students" icon={<Users size={20} />} label="Öğrenciler" active={pathname.startsWith("/students")} />
            <NavItem href="/instructors" icon={<GraduationCap size={20} />} label="Eğitmenler" active={pathname.startsWith("/instructors")} />

            <NavSection title="Akademik" />
            <NavItem href="#" icon={<CalendarDays size={20} />} label="Etkinlikler" />
            <NavItem href="#" icon={<Library size={20} />} label="Kütüphane" />
            <NavItem href="#" icon={<FileText size={20} />} label="Sınavlar" />

            <NavSection title="Yönetim" />
            <NavItem href="#" icon={<CreditCard size={20} />} label="Ödemeler" badge="12" badgeColor="bg-[#F97316]" />
            <NavItem href="#" icon={<MessageSquare size={20} />} label="Mesajlar" />
          </nav>
        </div>

        {/* Bottom User Area */}
        <div className="p-4 border-t border-white/5 bg-[#0B1120] sticky bottom-0">
          <div className="flex items-center gap-3">
            <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Prof" alt="Admin" className="w-10 h-10 rounded-full bg-slate-800" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">Prof. Dr. Ahmet</p>
              <p className="text-xs text-slate-400 truncate">Sistem Yöneticisi</p>
            </div>
            <LogOut size={18} className="text-slate-500 hover:text-white cursor-pointer transition-colors" />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* TOP NAVBAR */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-10 flex-shrink-0 z-20 shadow-sm w-full">
          <div className="flex items-center gap-6 flex-1">
            <div className="relative w-full max-w-md hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Öğrenci, Ders veya Doküman ara..."
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <button className="relative p-2.5 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
              <Mail size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#F97316] rounded-full ring-2 ring-white"></span>
            </button>
            <button className="relative p-2.5 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#EF4444] rounded-full ring-2 ring-white"></span>
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <Settings size={20} className="text-slate-500" />
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="flex-1 overflow-auto p-6 lg:p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{
        __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
        .custom-scrollbar-dark::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar-dark::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb { background-color: #334155; border-radius: 20px; }
      `}} />
    </div>
  );
}

function NavSection({ title }: { title: string }) {
  return (
    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-6 mb-2 px-4">
      {title}
    </p>
  );
}

function NavItem({ href, icon, label, active = false, badge, badgeColor }: any) {
  return (
    <Link href={href} className={`flex items-center justify-between px-4 py-2.5 rounded-lg transition-colors ${active ? 'bg-[#7C3AED] text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
      <div className="flex items-center gap-3">
        <span className={active ? 'text-white' : 'text-slate-400'}>{icon}</span>
        <span className="font-medium text-sm">{label}</span>
      </div>
      {badge && (
        <span className={`${badgeColor} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>
          {badge}
        </span>
      )}
    </Link>
  );
}
