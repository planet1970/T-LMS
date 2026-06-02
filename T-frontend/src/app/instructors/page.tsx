"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Modal from "@/components/Modal";
import { Users, School, Mail, PlusCircle, Check, AlertCircle, RefreshCw, ShieldAlert, Layers, Filter, BookOpen, X } from "lucide-react";

// Mock Fallback Data (In case backend is offline)
const fallbackFaculties = [
  { id: 1, name: "İktisat ve İdari Bilimler Fakültesi", code: "IIBF", isActive: true },
  { id: 2, name: "Mimarlık ve Tasarım Fakültesi", code: "MIM", isActive: true },
  { id: 3, name: "Mühendislik Fakültesi", code: "MUH", isActive: true },
];

const fallbackInstructors = [
  {
    id: 1,
    firstName: "Ahmet",
    lastName: "Yılmaz",
    title: "Prof. Dr.",
    email: "ahmet.yilmaz@tuzem.edu.tr",
    facultyId: 1,
    isActive: true,
    faculty: { name: "İktisat ve İdari Bilimler Fakültesi" }
  },
  {
    id: 2,
    firstName: "Ayşe",
    lastName: "Kaya",
    title: "Doç. Dr.",
    email: "ayse.kaya@tuzem.edu.tr",
    facultyId: 2,
    isActive: true,
    faculty: { name: "Mimarlık ve Tasarım Fakültesi" }
  },
  {
    id: 3,
    firstName: "Mehmet",
    lastName: "Demir",
    title: "Dr. Öğr. Üyesi",
    email: "mehmet.demir@tuzem.edu.tr",
    facultyId: 3,
    isActive: false,
    faculty: { name: "Mühendislik Fakültesi" }
  }
];

const fallbackCourses = [
  { id: 1, name: "Bilgisayar Programlama I", code: "BLG101", credit: 3, ects: 5, term: "GUZ", isActive: true, departmentId: 301, instructorId: 1 },
  { id: 2, name: "İktisada Giriş", code: "IKT101", credit: 4, ects: 6, term: "BAHAR", isActive: true, departmentId: 101, instructorId: 2 }
];

export default function InstructorsPage() {
  // Tab State: 'list' or 'add'
  const [activeTab, setActiveTab] = useState<"list" | "add">("list");

  // Lists from DB / Fallback
  const [faculties, setFaculties] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedInstructorForCourses, setSelectedInstructorForCourses] = useState<any | null>(null);

  // Filter State
  const [filterFacultyId, setFilterFacultyId] = useState("");

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [title, setTitle] = useState("Prof. Dr.");
  const [email, setEmail] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Status States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);
  const [editingInstructorId, setEditingInstructorId] = useState<number | null>(null);

  // Fetch faculties & instructors on mount
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const facRes = await fetch("http://localhost:3001/faculties");
      const instRes = await fetch("http://localhost:3001/instructors");
      const coursesRes = await fetch("http://localhost:3001/courses");
      
      if (facRes.ok && instRes.ok && coursesRes.ok) {
        const facs = await facRes.json();
        const insts = await instRes.json();
        const crs = await coursesRes.json();
        setFaculties(facs);
        setInstructors(insts);
        setCourses(crs);

        // Smart UX: If there is ONLY ONE faculty in the database, automatically select it in the filters!
        const activeFacs = facs.filter((f: any) => f.isActive);
        if (activeFacs.length === 1) {
          setFilterFacultyId(activeFacs[0].id.toString());
        }
      } else {
        setFaculties(fallbackFaculties);
        setInstructors(fallbackInstructors);
        setCourses(fallbackCourses);

        const activeFacs = fallbackFaculties.filter((f: any) => f.isActive);
        if (activeFacs.length === 1) {
          setFilterFacultyId(activeFacs[0].id.toString());
        }
      }
    } catch (error) {
      console.error("Backend bağlantı hatası, şablon veriler yükleniyor:", error);
      setFaculties(fallbackFaculties);
      setInstructors(fallbackInstructors);
      setCourses(fallbackCourses);

      const activeFacs = fallbackFaculties.filter((f: any) => f.isActive);
      if (activeFacs.length === 1) {
        setFilterFacultyId(activeFacs[0].id.toString());
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleStatus = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:3001/instructors/${id}/toggle`, {
        method: "PATCH"
      });
      if (res.ok) {
        // Silent reload
        const instRes = await fetch("http://localhost:3001/instructors");
        if (instRes.ok) {
          const insts = await instRes.json();
          setInstructors(insts);
        }
      } else {
        alert("Eğitmen durumu güncellenirken hata oluştu.");
      }
    } catch (error) {
      console.error("Toggle error:", error);
      setInstructors(instructors.map(i => i.id === id ? { ...i, isActive: !i.isActive } : i));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !facultyId) {
      setSubmitStatus("error");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const isEdit = editingInstructorId !== null;
      const url = isEdit
        ? `http://localhost:3001/instructors/${editingInstructorId}`
        : "http://localhost:3001/instructors";

      const response = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          title,
          email: email || undefined,
          facultyId: parseInt(facultyId),
          isActive
        })
      });

      if (response.ok) {
        setSubmitStatus("success");
        setFirstName("");
        setLastName("");
        setEmail("");
        setFacultyId("");
        setIsActive(true);
        setTitle("Prof. Dr.");
        setEditingInstructorId(null);
        await fetchData();

        setTimeout(() => {
          setActiveTab("list");
          setSubmitStatus(null);
        }, 800);
      } else {
        const errData = await response.json();
        alert(errData.message || "Eğitmen eklenirken bir hata oluştu.");
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      
      if (editingInstructorId !== null) {
        setInstructors(instructors.map(i => i.id === editingInstructorId ? {
          ...i,
          firstName,
          lastName,
          title,
          email: email || "tanimsiz@tuzem.edu.tr",
          facultyId: parseInt(facultyId),
          isActive,
          faculty: faculties.find(f => f.id === parseInt(facultyId)) || i.faculty
        } : i));
        setSubmitStatus("success");
        setFirstName("");
        setLastName("");
        setEmail("");
        setFacultyId("");
        setIsActive(true);
        setTitle("Prof. Dr.");
        setEditingInstructorId(null);
        setTimeout(() => {
          setActiveTab("list");
          setSubmitStatus(null);
        }, 800);
        return;
      }

      const newLocalInst = {
        id: instructors.length + 1,
        firstName,
        lastName,
        title,
        email: email || "tanimsiz@tuzem.edu.tr",
        facultyId: parseInt(facultyId),
        isActive,
        faculty: faculties.find(f => f.id === parseInt(facultyId)) || { name: "Bilinmeyen Fakülte" }
      };
      setInstructors([...instructors, newLocalInst]);
      setSubmitStatus("success");
      
      setFirstName("");
      setLastName("");
      setEmail("");
      setFacultyId("");
      setIsActive(true);
      setTitle("Prof. Dr.");
      setTimeout(() => {
        setActiveTab("list");
        setSubmitStatus(null);
      }, 800);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Dynamically Filtered Instructors List
  const displayedInstructors = instructors.filter(inst => {
    return filterFacultyId ? inst.facultyId === Number(filterFacultyId) : true;
  });

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Eğitmen Yönetimi</h1>
            <p className="text-sm text-slate-500 mt-1">
              Eğitmenleri bu panelden tanımlayabilir, durum rozetlerine tıklayarak anlık aktif/pasif hale getirebilirsiniz.
            </p>
          </div>
          {activeTab === "list" && (
            <button
              onClick={() => setActiveTab("add")}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-purple-500/20 transition-all active:scale-95 flex items-center gap-2 text-sm cursor-pointer"
            >
              <PlusCircle size={18} />
              <span>Yeni Eğitmen Ekle</span>
            </button>
          )}
        </div>

        {/* 2 Tabs Menu (Dersler sayfasındaki gibi) */}
        <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm max-w-md overflow-x-auto">
          <button
            onClick={() => { setActiveTab("list"); setSubmitStatus(null); }}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "list" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users size={16} />
            <span>Eğitmenler</span>
          </button>
          <button
            onClick={() => { setActiveTab("add"); setSubmitStatus(null); }}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "add" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <PlusCircle size={16} />
            <span>Eğitmen Ekle</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          
          {/* ======================================= */}
          {/* TAB 1: EĞİTMEN LİSTESİ VE FİLTRELEME     */}
          {/* ======================================= */}
          {activeTab === "list" && (
            <div className="space-y-6">
              
              {/* Filter Toolbar Section */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
                <div className="flex items-center gap-2.5 text-[#7C3AED]">
                  <Filter size={18} />
                  <span className="text-sm font-bold text-slate-800">Eğitmen Filtreleme Paneli</span>
                </div>

                <div className="flex-1 max-w-md md:ml-6">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Fakülteye Göre Filtrele</label>
                    <select
                      value={filterFacultyId}
                      onChange={(e) => setFilterFacultyId(e.target.value)}
                      className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] cursor-pointer"
                    >
                      <option value="">Tüm Fakülteler</option>
                      {faculties.filter(f => f.isActive).map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {filterFacultyId && (
                  <button
                    onClick={() => {
                      const activeFacs = faculties.filter(f => f.isActive);
                      if (activeFacs.length === 1) {
                        setFilterFacultyId(activeFacs[0].id.toString());
                      } else {
                        setFilterFacultyId("");
                      }
                    }}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 transition-colors py-2 px-3 border border-rose-200 hover:bg-rose-50 rounded-lg"
                  >
                    Filtreyi Temizle
                  </button>
                )}
              </div>

              {/* Table Info Header */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Users size={20} className="text-[#7C3AED]" />
                  <span>Tanımlı Eğitmen Listesi</span>
                </h2>
                <div className="flex items-center gap-2">
                  <span className="bg-slate-100 text-slate-600 font-extrabold text-xs px-2.5 py-1 rounded-full">
                    Bulunan: {displayedInstructors.length}
                  </span>
                  <span className="bg-purple-100 text-[#7C3AED] font-extrabold text-xs px-2.5 py-1 rounded-full">
                    Toplam: {instructors.length}
                  </span>
                </div>
              </div>

              {isLoading ? (
                <div className="text-center py-12 flex flex-col items-center gap-3">
                  <RefreshCw size={36} className="text-[#7C3AED] animate-spin" />
                  <span className="text-slate-500 font-semibold text-sm">Eğitmenler veritabanından okunuyor...</span>
                </div>
              ) : displayedInstructors.length === 0 ? (
                <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed">
                  <ShieldAlert size={48} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 font-medium">Seçtiğiniz filtre kriterine uygun eğitmen bulunamadı.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <th className="p-4 pl-6">Unvan / Adı Soyadı</th>
                        <th className="p-4">Bağlı Olduğu Fakülte</th>
                        <th className="p-4">E-Posta Adresi</th>
                        <th className="p-4 text-center">Durum (Değiştir)</th>
                        <th className="p-4 text-right pr-6">İşlemler</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {displayedInstructors.map((inst) => {
                        const instFaculty = faculties.find(f => f.id === inst.facultyId) || inst.faculty;
                        return (
                          <tr
                            key={inst.id}
                            className={`hover:bg-slate-50/50 transition-colors ${
                              !inst.isActive ? "bg-slate-50/30 opacity-70" : ""
                            }`}
                          >
                            <td className="p-4 pl-6">
                              <div className="space-y-0.5">
                                <span className="font-extrabold text-[#7C3AED] text-xs bg-purple-50 border border-purple-100 px-2 py-0.5 rounded">
                                  {inst.title}
                                </span>
                                <span className="font-bold text-slate-800 block mt-1">
                                  {inst.firstName} {inst.lastName}
                                </span>
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-slate-600">
                              {instFaculty?.name || "Fakülte Bilgisi Yok"}
                            </td>
                            <td className="p-4 font-semibold text-slate-600">
                              {inst.email || `${inst.firstName.toLowerCase()}.${inst.lastName.toLowerCase()}@tuzem.edu.tr`}
                            </td>
                            <td className="p-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(inst.id)}
                                title="Durumu değiştirmek için tıklayın"
                                className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full cursor-pointer transition-all active:scale-95 shadow-sm ${
                                  inst.isActive
                                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                                }`}
                              >
                                {inst.isActive ? "Aktif" : "Pasif"}
                              </button>
                            </td>
                            <td className="p-4 text-right pr-6">
                              <button
                                type="button"
                                onClick={() => setSelectedInstructorForCourses(inst)}
                                className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer inline-flex items-center mr-2"
                                title="Verilen Dersleri Göster"
                              >
                                <BookOpen size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingInstructorId(inst.id);
                                  setFirstName(inst.firstName);
                                  setLastName(inst.lastName);
                                  setTitle(inst.title || "Prof. Dr.");
                                  setEmail(inst.email || "");
                                  setFacultyId(inst.facultyId?.toString() || "");
                                  setIsActive(inst.isActive);
                                  setActiveTab("add");
                                }}
                                className="p-1.5 text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 rounded-lg transition-colors cursor-pointer inline-flex items-center"
                                title="Düzenle"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ======================================= */}
          {/* TAB 2: EĞİTMEN EKLE / DÜZENLE FORM     */}
          {/* ======================================= */}
          {activeTab === "add" && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <PlusCircle size={20} className="text-[#7C3AED]" />
                  <span>{editingInstructorId ? "Eğitmen Bilgilerini Düzenle" : "Yeni Eğitmen Tanımlama Formu"}</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Unvan *</label>
                  <select
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all cursor-pointer"
                  >
                    <option value="Prof. Dr.">Prof. Dr.</option>
                    <option value="Doç. Dr.">Doç. Dr.</option>
                    <option value="Dr. Öğr. Üyesi">Dr. Öğr. Üyesi</option>
                    <option value="Öğr. Gör.">Öğr. Gör.</option>
                    <option value="Arş. Gör.">Arş. Gör.</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Adı *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Örn: Ahmet"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Soyadı *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Örn: Yılmaz"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail size={16} className="text-slate-400" /> E-Posta Adresi
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Örn: ahmet.yilmaz@tuzem.edu.tr"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                    <School size={16} className="text-[#7C3AED]" /> Bağlı Olduğu Fakülte *
                  </label>
                  <select
                    required
                    value={facultyId}
                    onChange={(e) => setFacultyId(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all cursor-pointer"
                  >
                    <option value="">Fakülte Seçiniz...</option>
                    {faculties.filter(f => f.isActive).map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-sm font-bold text-slate-700 block">Eğitmen Durumu</label>
                <div className="flex gap-3 max-w-xs">
                  <button
                    type="button"
                    onClick={() => setIsActive(true)}
                    className={`flex-1 py-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm"
                        : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Check size={14} />
                    <span>Aktif</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsActive(false)}
                    className={`flex-1 py-3 rounded-lg border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      !isActive
                        ? "bg-rose-50 text-rose-700 border-rose-300 shadow-sm"
                        : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <ShieldAlert size={14} />
                    <span>Pasif</span>
                  </button>
                </div>
              </div>

              {submitStatus === "success" && (
                <div className="flex items-center gap-2.5 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm animate-fade-in">
                  <Check size={20} className="text-emerald-500 flex-shrink-0" />
                  <span>Eğitmen kaydı başarıyla tamamlandı!</span>
                </div>
              )}

              {submitStatus === "error" && (
                <div className="flex items-center gap-2.5 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm animate-fade-in">
                  <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
                  <span>Lütfen tüm zorunlu (*) alanları doldurun.</span>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
                {editingInstructorId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingInstructorId(null);
                      setFirstName("");
                      setLastName("");
                      setEmail("");
                      setFacultyId("");
                      setIsActive(true);
                      setTitle("Prof. Dr.");
                      setActiveTab("list");
                    }}
                    className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors text-sm cursor-pointer"
                  >
                    Düzenlemeyi İptal Et
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Kaydediliyor...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle size={16} />
                      <span>{editingInstructorId ? "Değişiklikleri Kaydet" : "Eğitmeni Kaydet"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>
      </div>

      {/* INSTRUCTOR COURSES MODAL */}
      {selectedInstructorForCourses && (() => {
        const taughtCourses = courses.filter(c => c.instructorId === selectedInstructorForCourses.id);
        return (
          <Modal
            isOpen={!!selectedInstructorForCourses}
            onClose={() => setSelectedInstructorForCourses(null)}
            badge="EĞİTMEN DERS YÜKÜ"
            title={`${selectedInstructorForCourses.title} ${selectedInstructorForCourses.firstName} ${selectedInstructorForCourses.lastName}`}
            subtitle={`${selectedInstructorForCourses.email || "-"} — Tarafından Verilen Dersler`}
            maxWidth="2xl"
            footer={
              <>
                <span className="font-bold text-slate-500">Toplam Verilen Ders Sayısı: {taughtCourses.length}</span>
                <button
                  type="button"
                  onClick={() => setSelectedInstructorForCourses(null)}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-colors cursor-pointer"
                >
                  Kapat
                </button>
              </>
            }
          >
            {taughtCourses.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                <BookOpen size={36} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-500">Bu eğitmenin henüz tanımlı bir dersi bulunmuyor.</p>
              </div>
            ) : (
              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-500 uppercase tracking-wider">
                      <th className="p-3 pl-4">Ders Kodu</th>
                      <th className="p-3">Ders Adı</th>
                      <th className="p-3">Kredi / AKTS</th>
                      <th className="p-3 text-center">Dönem</th>
                      <th className="p-3 text-center">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-semibold text-slate-600">
                    {taughtCourses.map(course => (
                      <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3 pl-4 font-mono text-[#7C3AED]">{course.code}</td>
                        <td className="p-3 text-slate-800">{course.name}</td>
                        <td className="p-3 text-slate-500">
                          {course.credit || "0"} Kredi / {course.ects || "0"} AKTS
                        </td>
                        <td className="p-3 text-center">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                            {course.term === "GUZ" ? "Güz" : course.term === "BAHAR" ? "Bahar" : "Yaz"}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                            course.isActive ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
                          }`}>
                            {course.isActive ? "Aktif" : "Pasif"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Modal>
        );
      })()}
    </DashboardLayout>
  );
}
