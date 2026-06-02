"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
  School,
  GraduationCap,
  PlusCircle,
  Check,
  AlertCircle,
  RefreshCw,
  Edit2,
  X
} from "lucide-react";

export default function SchoolsDepartmentsPage() {
  // Tab Control: school | department
  const [activeTab, setActiveTab] = useState<"school" | "department">("school");

  // Core Data States
  const [schools, setSchools] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  // Loading States
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // School Form States
  const [editingSchoolId, setEditingSchoolId] = useState<number | null>(null);
  const [newSchoolName, setNewSchoolName] = useState<string>("");
  const [newSchoolCode, setNewSchoolCode] = useState<string>("");
  const [newSchoolIsActive, setNewSchoolIsActive] = useState<boolean>(true);

  // Department Form States
  const [editingDeptId, setEditingDeptId] = useState<number | null>(null);
  const [newDeptName, setNewDeptName] = useState<string>("");
  const [newDeptCode, setNewDeptCode] = useState<string>("");
  const [newDeptSchoolId, setNewDeptSchoolId] = useState<string>("");
  const [newDeptIsActive, setNewDeptIsActive] = useState<boolean>(true);

  // Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Load all lookups and courses
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [facultiesRes, departmentsRes] = await Promise.all([
        fetch("http://localhost:3001/faculties"),
        fetch("http://localhost:3001/departments")
      ]);

      if (facultiesRes.ok) setSchools(await facultiesRes.json());
      if (departmentsRes.ok) setDepartments(await departmentsRes.json());
    } catch (error) {
      console.error("Error loading academic lookups:", error);
      showToast("Veritabanından akademik birim değerleri alınamadı.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Toggles Status
  const handleToggleSchoolStatus = async (schoolId: number) => {
    try {
      const res = await fetch(`http://localhost:3001/faculties/${schoolId}/toggle`, {
        method: "PATCH"
      });
      if (res.ok) {
        showToast("Okul aktiflik durumu güncellendi.", "success");
        setSchools(prev => prev.map(f => f.id === schoolId ? { ...f, isActive: !f.isActive } : f));
      } else {
        showToast("Okul durumu güncellenemedi.", "error");
      }
    } catch (error) {
      showToast("Bağlantı hatası oluştu.", "error");
    }
  };

  const handleToggleDeptStatus = async (deptId: number) => {
    try {
      const res = await fetch(`http://localhost:3001/departments/${deptId}/toggle`, {
        method: "PATCH"
      });
      if (res.ok) {
        showToast("Bölüm aktiflik durumu güncellendi.", "success");
        setDepartments(prev => prev.map(d => d.id === deptId ? { ...d, isActive: !d.isActive } : d));
      } else {
        showToast("Bölüm durumu güncellenemedi.", "error");
      }
    } catch (error) {
      showToast("Bağlantı hatası oluştu.", "error");
    }
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (activeTab === "school") {
        if (!newSchoolName || !newSchoolCode) {
          throw new Error("Lütfen Okul Adı ve Kodu alanlarını doldurun.");
        }

        const payload = {
          name: newSchoolName,
          code: newSchoolCode,
          isActive: newSchoolIsActive
        };

        const url = editingSchoolId
          ? `http://localhost:3001/faculties/${editingSchoolId}`
          : "http://localhost:3001/faculties";

        const method = editingSchoolId ? "PATCH" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(editingSchoolId ? "Okul başarıyla güncellendi." : "Okul başarıyla sisteme kaydedildi.", "success");
          loadAllData();
          setEditingSchoolId(null);
          setNewSchoolName("");
          setNewSchoolCode("");
          setNewSchoolIsActive(true);
        } else {
          const err = await res.json();
          throw new Error(err.message || "Okul kaydedilemedi.");
        }
      }

      else if (activeTab === "department") {
        if (!newDeptName || !newDeptCode || !newDeptSchoolId) {
          throw new Error("Lütfen Bölüm Adı, Kodu ve Okul alanlarını doldurun.");
        }

        const payload = {
          name: newDeptName,
          code: newDeptCode,
          facultyId: Number(newDeptSchoolId),
          isActive: newDeptIsActive
        };

        const url = editingDeptId
          ? `http://localhost:3001/departments/${editingDeptId}`
          : "http://localhost:3001/departments";

        const method = editingDeptId ? "PATCH" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          showToast(editingDeptId ? "Bölüm başarıyla güncellendi." : "Bölüm başarıyla sisteme kaydedildi.", "success");
          loadAllData();
          setEditingDeptId(null);
          setNewDeptName("");
          setNewDeptCode("");
          setNewDeptSchoolId("");
          setNewDeptIsActive(true);
        } else {
          const err = await res.json();
          throw new Error(err.message || "Bölüm kaydedilemedi.");
        }
      }
    } catch (err: any) {
      showToast(err.message || "Hata oluştu.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">

        {/* UPPER BANNER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-20 -translate-y-20 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none"></div>
          <div className="absolute left-1/3 bottom-0 translate-y-12 w-60 h-60 rounded-full bg-blue-500/20 blur-2xl pointer-events-none"></div>

          <div className="space-y-1.5 z-10 font-body">
            <span className="text-[10px] font-extrabold uppercase bg-white/20 border border-white/30 px-3 py-1 rounded-full tracking-wider font-mono">
              Akademik Yapı Yönetimi
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-heading">Okul & Bölüm Yönetimi</h1>
            <p className="text-white/80 text-xs md:text-sm font-medium">Sistemde yer alan okulların (fakültelerin) ve akademik bölümlerin tanımlanması ve durum yönetimi</p>
          </div>
        </div>

        {/* PRIMARY TAB SELECTOR */}
        <div className="bg-white p-2 border border-slate-100 rounded-3xl shadow-sm flex flex-wrap gap-1 md:max-w-max">
          <button
            onClick={() => { setActiveTab("school"); }}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "school"
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <School size={16} />
            <span>Okul Yönetimi</span>
          </button>

          <button
            onClick={() => { setActiveTab("department"); }}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "department"
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <GraduationCap size={16} />
            <span>Bölüm Yönetimi</span>
          </button>
        </div>

        {/* LOADING INDICATOR */}
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <RefreshCw size={40} className="text-[#7C3AED] animate-spin" />
            <p className="text-slate-500 text-xs font-bold tracking-wide font-body">Akademik birim verileri yükleniyor...</p>
          </div>
        ) : (
          <div className="space-y-6">

            {/* TAB 1: SCHOOL DEFINE */}
            {activeTab === "school" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Form column */}
                <form onSubmit={handleSubmit} className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4 max-w-lg">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <School className="text-[#7C3AED]" size={20} />
                    <h3 className="text-sm font-bold text-slate-800 font-heading">
                      {editingSchoolId ? "Okul Düzenleme" : "Yeni Okul Tanımla"}
                    </h3>
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Okul Adı *</label>
                    <input
                      type="text"
                      required
                      value={newSchoolName}
                      onChange={(e) => setNewSchoolName(e.target.value)}
                      placeholder="Örn: Mühendislik ve Doğa Bilimleri Fakültesi"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Okul Kodu *</label>
                    <input
                      type="text"
                      required
                      value={newSchoolCode}
                      onChange={(e) => setNewSchoolCode(e.target.value)}
                      placeholder="Örn: MDBF"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-mono font-bold text-[#7C3AED] focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Okul Durumu *</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setNewSchoolIsActive(true)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          newSchoolIsActive
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Aktif
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewSchoolIsActive(false)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          !newSchoolIsActive
                            ? "bg-rose-50 border-rose-300 text-rose-700 shadow-sm"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Pasif
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-slate-50 justify-end font-body">
                    {editingSchoolId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSchoolId(null);
                          setNewSchoolName("");
                          setNewSchoolCode("");
                          setNewSchoolIsActive(true);
                        }}
                        className="px-4 py-2.5 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-purple-500/10 cursor-pointer flex items-center gap-1.5"
                    >
                      {isSubmitting ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                      <span>Kaydet</span>
                    </button>
                  </div>
                </form>

                {/* List column */}
                <div className="lg:col-span-2 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider font-heading">Mevcut Okullar ({schools.length})</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5 font-body">Durumlarını değiştirmek için tıklayın</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto max-h-[450px]">
                    {schools.length === 0 ? (
                      <div className="col-span-2 py-12 text-center text-slate-400 font-bold font-body">Sistemde henüz okul bulunmamaktadır.</div>
                    ) : (
                      schools.map((fac) => (
                        <div key={fac.id} className="p-4 border border-slate-100 hover:border-[#7C3AED]/20 hover:bg-purple-50/20 rounded-2xl flex items-center justify-between transition-all">
                          <div className="font-body">
                            <div className="font-mono text-[9px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md inline-block mb-1">
                              {fac.code || "KODSUZ"}
                            </div>
                            <div className="font-bold text-slate-800 text-xs">{fac.name}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleSchoolStatus(fac.id)}
                              className={`px-2.5 py-1 text-[9px] font-extrabold rounded-full cursor-pointer shadow-sm ${
                                fac.isActive
                                  ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                  : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                              }`}
                            >
                              {fac.isActive ? "AKTİF" : "PASİF"}
                            </button>

                            <button
                              onClick={() => {
                                setEditingSchoolId(fac.id);
                                setNewSchoolName(fac.name);
                                setNewSchoolCode(fac.code || "");
                                setNewSchoolIsActive(fac.isActive);
                              }}
                              className="p-1.5 text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 rounded-lg cursor-pointer transition-all"
                              title="Düzenle"
                            >
                              <Edit2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DEPARTMENT DEFINE */}
            {activeTab === "department" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Form column */}
                <form onSubmit={handleSubmit} className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4 max-w-lg">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <GraduationCap className="text-[#7C3AED]" size={20} />
                    <h3 className="text-sm font-bold text-slate-800 font-heading">
                      {editingDeptId ? "Bölüm Düzenleme" : "Yeni Bölüm Tanımla"}
                    </h3>
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Bağlı Olduğu Okul *</label>
                    <select
                      required
                      value={newDeptSchoolId}
                      onChange={(e) => setNewDeptSchoolId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 bg-slate-50 cursor-pointer focus:bg-white focus:ring-2 focus:ring-purple-100 transition-all"
                    >
                      <option value="">Okul Seçiniz...</option>
                      {schools.filter(f => f.isActive).map((f) => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Bölüm Adı *</label>
                    <input
                      type="text"
                      required
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      placeholder="Örn: Bilgisayar Mühendisliği"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Bölüm Kodu *</label>
                    <input
                      type="text"
                      required
                      value={newDeptCode}
                      onChange={(e) => setNewDeptCode(e.target.value)}
                      placeholder="Örn: BLM"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-mono font-bold text-[#7C3AED] focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5 font-body">
                    <label className="text-xs font-bold text-slate-700">Bölüm Durumu *</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setNewDeptIsActive(true)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          newDeptIsActive
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Aktif
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewDeptIsActive(false)}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          !newDeptIsActive
                            ? "bg-rose-50 border-rose-300 text-rose-700 shadow-sm"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Pasif
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-slate-50 justify-end font-body">
                    {editingDeptId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDeptId(null);
                          setNewDeptName("");
                          setNewDeptCode("");
                          setNewDeptSchoolId("");
                          setNewDeptIsActive(true);
                        }}
                        className="px-4 py-2.5 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-purple-500/10 cursor-pointer flex items-center gap-1.5"
                    >
                      {isSubmitting ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                      <span>Kaydet</span>
                    </button>
                  </div>
                </form>

                {/* List column */}
                <div className="lg:col-span-2 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider font-heading">Mevcut Akademik Bölümler ({departments.length})</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5 font-body">Durumlarını değiştirmek için tıklayın</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto max-h-[450px]">
                    {departments.length === 0 ? (
                      <div className="col-span-2 py-12 text-center text-slate-400 font-bold font-body">Sistemde henüz bölüm bulunmamaktadır.</div>
                    ) : (
                      departments.map((dept) => {
                        const fac = schools.find(f => f.id === dept.facultyId);
                        return (
                          <div key={dept.id} className="p-4 border border-slate-100 hover:border-[#7C3AED]/20 hover:bg-purple-50/20 rounded-2xl flex items-center justify-between transition-all">
                            <div className="font-body">
                              <div className="font-mono text-[9px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md inline-block mb-1">
                                {dept.code || "KODSUZ"}
                              </div>
                              <div className="font-bold text-slate-800 text-xs">{dept.name}</div>
                              <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{fac?.name || "Bilinmeyen Okul"}</div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleToggleDeptStatus(dept.id)}
                                className={`px-2.5 py-1 text-[9px] font-extrabold rounded-full cursor-pointer shadow-sm ${
                                  dept.isActive
                                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                                }`}
                              >
                                {dept.isActive ? "AKTİF" : "PASİF"}
                              </button>

                              <button
                                onClick={() => {
                                  setEditingDeptId(dept.id);
                                  setNewDeptName(dept.name);
                                  setNewDeptCode(dept.code || "");
                                  setNewDeptSchoolId(dept.facultyId.toString());
                                  setNewDeptIsActive(dept.isActive);
                                }}
                                className="p-1.5 text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 rounded-lg cursor-pointer transition-all"
                                title="Düzenle"
                              >
                                <Edit2 size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* FLOAT TOAST */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-[9999] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border text-sm font-bold animate-slide-in transition-all ${
          toast.type === "success"
            ? "bg-emerald-50 border-emerald-100 text-emerald-800 shadow-emerald-500/10"
            : "bg-rose-50 border-rose-100 text-rose-800 shadow-rose-500/10"
        }`}>
          <div className={`p-1.5 rounded-lg ${toast.type === "success" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}>
            {toast.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
          </div>
          <div className="flex-1 font-body">
            <p className="text-slate-500 text-[10px] uppercase tracking-wider font-extrabold mb-0.5">SİSTEM BİLDİRİMİ</p>
            <p className="text-slate-800 text-xs">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-600 ml-2">
            <X size={14} />
          </button>
        </div>
      )}

    </DashboardLayout>
  );
}
