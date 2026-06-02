"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import {
  BookOpen,
  ArrowLeft,
  Info,
  Calendar,
  RefreshCw,
  Video,
  FileText,
  HelpCircle,
  FolderOpen,
  User,
  GraduationCap,
  Clock,
  Download,
  Play,
  Upload,
  CalendarDays,
  Award,
  Layers,
  AlertCircle,
  School,
  Check,
  X,
  PlayCircle,
  ExternalLink,
  ChevronRight,
  Plus,
  GripVertical,
  Settings
} from "lucide-react";
import ScormUploadModal from "@/components/scorm/ScormUploadModal";
import ScormPlayer from "@/components/scorm/ScormPlayer";

export default function CourseViewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  // Lookup & Course States
  const [course, setCourse] = useState<any | null>(null);
  const [school, setSchool] = useState<any | null>(null);
  const [department, setDepartment] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // SCORM States
  const [scormPackages, setScormPackages] = useState<any[]>([]);
  const scormPackagesRef = useRef<any[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [activePlayerPackage, setActivePlayerPackage] = useState<any | null>(null);

  // Edit SCORM States
  const [editingPackage, setEditingPackage] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);

  useEffect(() => {
    if (editingPackage) {
      setEditName(editingPackage.name || "");
      setEditDescription(editingPackage.description || "");
      setEditIsActive(editingPackage.isActive !== false);
    }
  }, [editingPackage]);

  // Tab State: info | contents | live | exams | assignments | files
  const [activeViewTab, setActiveViewTab] = useState<"info" | "contents" | "live" | "exams" | "assignments" | "files">("info");

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Drag and Drop Sort states & handlers
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const handleDragStart = (idx: number) => {
    setDraggedIdx(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === idx) return;

    const items = [...scormPackagesRef.current];
    const draggedItem = items[draggedIdx];
    items.splice(draggedIdx, 1);
    items.splice(idx, 0, draggedItem);
    
    setDraggedIdx(idx);
    setScormPackages(items);
    scormPackagesRef.current = items;
  };

  const handleDragEnd = async () => {
    setDraggedIdx(null);
    try {
      await fetch("/api/scorm/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: id, packages: scormPackagesRef.current })
      });
    } catch (err) {
      console.error("Error saving SCORM package order:", err);
    }
  };

  const handlePlayPackage = (pkg: any, idx: number) => {
    setActivePlayerPackage(pkg);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPackage) return;

    const currentPackages = [...scormPackagesRef.current];
    const idx = currentPackages.findIndex(p => p.id === editingPackage.id);
    if (idx !== -1) {
      currentPackages[idx] = {
        ...currentPackages[idx],
        name: editName,
        description: editDescription,
        isActive: editIsActive
      };

      scormPackagesRef.current = currentPackages;
      setScormPackages(currentPackages);
      setEditingPackage(null);

      try {
        const res = await fetch("/api/scorm/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: id, packages: currentPackages })
        });
        if (res.ok) {
          showToast("İçerik başarıyla güncellendi.", "success");
        } else {
          showToast("İçerik güncellenirken bir hata oluştu.", "error");
        }
      } catch (err) {
        console.error("Error saving SCORM updates:", err);
        showToast("Sunucuyla bağlantı kurulamadı.", "error");
      }
    }
  };

  const handleToggleActive = async (packageId: string) => {
    const currentPackages = [...scormPackagesRef.current];
    const idx = currentPackages.findIndex(p => p.id === packageId);
    if (idx !== -1) {
      const newStatus = currentPackages[idx].isActive === false ? true : false;
      currentPackages[idx] = {
        ...currentPackages[idx],
        isActive: newStatus
      };

      scormPackagesRef.current = currentPackages;
      setScormPackages(currentPackages);

      try {
        const res = await fetch("/api/scorm/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: id, packages: currentPackages })
        });
        if (res.ok) {
          showToast(newStatus ? "İçerik aktif hale getirildi." : "İçerik pasif hale getirildi.", "success");
        } else {
          showToast("Durum güncellenirken hata oluştu.", "error");
        }
      } catch (err) {
        console.error("Error toggling SCORM active state:", err);
        showToast("Sunucuyla bağlantı kurulamadı.", "error");
      }
    }
  };

  useEffect(() => {
    if (!id) return;
    loadCourseData();
  }, [id]);

  const loadCourseData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/courses/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCourse(data);

        // Fetch SCORM packages
        try {
          const scormRes = await fetch(`/api/scorm/list?courseId=${id}`);
          if (scormRes.ok) {
            const list = await scormRes.json();
            setScormPackages(list);
            scormPackagesRef.current = list;
          }
        } catch (scormError) {
          console.error("Error loading scorm packages:", scormError);
        }

        // Fetch School and Department lookups for the course
        const [facRes, deptRes] = await Promise.all([
          fetch("http://localhost:3001/faculties"),
          fetch("http://localhost:3001/departments")
        ]);

        if (facRes.ok) {
          const faculties = await facRes.json();
          const foundSchool = faculties.find((f: any) => f.id === data.department?.facultyId);
          setSchool(foundSchool);
        }
        if (deptRes.ok) {
          const depts = await deptRes.json();
          const foundDept = depts.find((d: any) => d.id === data.departmentId);
          setDepartment(foundDept);
        }
      } else {
        showToast("Ders bilgileri alınamadı.", "error");
      }
    } catch (error) {
      console.error("Error loading course details:", error);
      showToast("Sunucuyla bağlantı kurulamadı.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3 max-w-6xl mx-auto">
          <RefreshCw size={36} className="text-[#7C3AED] animate-spin" />
          <p className="text-sm font-bold text-slate-500 font-body">Ders gösterim sayfası yükleniyor...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!course) {
    return (
      <DashboardLayout>
        <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3 max-w-6xl mx-auto">
          <AlertCircle size={48} className="text-rose-500" />
          <p className="text-sm font-bold text-slate-500 font-body">Ders bulunamadı.</p>
          <button
            onClick={() => router.push("/courses")}
            className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-[#7C3AED] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Ders Listesine Dön</span>
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Parse weekly schedule to array for list rendering
  const scheduleWeeks: string[] = course.weeklySchedule
    ? course.weeklySchedule.split("\n").filter((line: string) => line.trim().length > 0)
    : [];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* HEADER BLOCK */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 animate-fade-in">
            <button
              onClick={() => router.push("/courses")}
              className="p-2.5 bg-white border border-slate-200 hover:border-[#7C3AED]/30 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] rounded-2xl transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <span className="text-[10px] font-extrabold text-[#7C3AED] bg-purple-100 border border-purple-200 px-2.5 py-0.5 rounded-full font-mono">
                ÖĞRENME YÖNETİM SİSTEMİ (LMS)
              </span>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight mt-1 flex items-center gap-2 flex-wrap font-heading">
                <span>{course.name}</span>
                <span className="text-xs md:text-sm font-bold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-lg font-mono">
                  {course.code}
                </span>
              </h1>
            </div>
          </div>

          <button
            onClick={() => router.push(`/courses/${course.id}`)}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-white border border-slate-200 hover:border-[#7C3AED]/20 hover:bg-purple-50 text-slate-700 hover:text-[#7C3AED] text-xs font-bold rounded-2xl shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Layers size={14} />
            <span>LMS Ayarlarına Git</span>
          </button>
        </div>

        {/* PRIMARY HORIZONTAL VIEW TAB SELECTOR */}
        <div className="bg-white p-2 border border-slate-100 rounded-3xl shadow-sm flex flex-wrap gap-1 w-full overflow-x-auto custom-scrollbar">
          {/* 1. Ders Bilgisi - Always Visible */}
          <button
            onClick={() => setActiveViewTab("info")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeViewTab === "info"
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen size={15} />
            <span>Ders Bilgisi</span>
          </button>

          {/* 2. İçerikler - Always Visible */}
          <button
            onClick={() => setActiveViewTab("contents")}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeViewTab === "contents"
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Layers size={15} />
            <span>İçerikler (SCORM)</span>
          </button>

          {/* 3. Canlı Dersler - Visible if active in LMS settings */}
          {course.hasLiveClasses && (
            <button
              onClick={() => setActiveViewTab("live")}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeViewTab === "live"
                  ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Video size={15} />
              <span>Canlı Dersler</span>
            </button>
          )}

          {/* 4. Sınavlar - Visible if active in LMS settings */}
          {course.hasExams && (
            <button
              onClick={() => setActiveViewTab("exams")}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeViewTab === "exams"
                  ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <HelpCircle size={15} />
              <span>Sınavlar</span>
            </button>
          )}

          {/* 5. Ödevler - Visible if active in LMS settings */}
          {course.hasAssignments && (
            <button
              onClick={() => setActiveViewTab("assignments")}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeViewTab === "assignments"
                  ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FileText size={15} />
              <span>Ödevler</span>
            </button>
          )}

          {/* 6. Paylaşılan Dosyalar - Visible if active in LMS settings */}
          {course.hasSharedFiles && (
            <button
              onClick={() => setActiveViewTab("files")}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeViewTab === "files"
                  ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <FolderOpen size={15} />
              <span>Paylaşılan Dosyalar</span>
            </button>
          )}
        </div>

        {/* TAB CONTENTS */}
        <div className="space-y-6">

          {/* TAB 1: DERS BİLGİSİ PANEL (Always Visible) */}
          {activeViewTab === "info" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
              {/* Left Column: Description & Weekly Timeline */}
              <div className="lg:col-span-2 space-y-6">
                {/* Description Block */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <div className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl">
                      <Info size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 font-heading">Ders Açıklaması</h3>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5 font-body">Dersin akademik amacı, kazanımları ve detaylı açıklaması</p>
                    </div>
                  </div>

                  <div className="font-body text-xs text-slate-600 leading-relaxed font-medium">
                    {course.description ? (
                      <p className="whitespace-pre-line">{course.description}</p>
                    ) : (
                      <div className="py-6 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 p-4">
                        <p className="font-bold text-slate-400 italic">Bu ders için henüz bir tanıtım yazısı eklenmemiş.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Weekly Program Block */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                      <CalendarDays size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 font-heading">Ders İçerikleri (Haftalık Program)</h3>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5 font-body">Haftalık ders müfredatı ve işlenecek konular</p>
                    </div>
                  </div>

                  {scheduleWeeks.length === 0 ? (
                    <div className="py-6 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 p-4 font-body">
                      <p className="font-bold text-slate-400 italic">Bu ders için henüz haftalık program oluşturulmamış.</p>
                    </div>
                  ) : (
                    <div className="relative pl-6 space-y-5 border-l border-slate-100 ml-3 py-2">
                      {scheduleWeeks.map((weekText: string, idx: number) => {
                        const matchWeek = weekText.match(/^(Hafta\s*\d+|Week\s*\d+):/i);
                        let title = `Hafta ${idx + 1}`;
                        let detail = weekText;

                        if (matchWeek) {
                          title = matchWeek[0].replace(":", "");
                          detail = weekText.substring(matchWeek[0].length).trim();
                        }

                        return (
                          <div key={idx} className="relative group">
                            {/* Timeline dot */}
                            <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-white border-2 border-[#7C3AED] group-hover:bg-[#7C3AED] transition-all flex items-center justify-center">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] group-hover:bg-white transition-all"></div>
                            </div>

                            <div className="p-4 bg-slate-50 hover:bg-purple-50/10 border border-slate-100 rounded-2xl transition-all">
                              <span className="font-mono text-[10px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md">
                                {title}
                              </span>
                              <p className="text-xs font-bold text-slate-800 mt-2 font-body">{detail}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Academic Details widget and Course Image card */}
              <div className="space-y-6">
                {/* Course Image */}
                <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
                  <h4 className="text-xs font-bold text-slate-700 font-body">Kurs Görseli</h4>
                  <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center relative group shadow-inner">
                    {course.imageUrl ? (
                      <img
                        src={course.imageUrl}
                        alt="Ders Görseli"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "";
                          showToast("Resim yüklenemedi. Geçerli bir görsel URL'si girin.", "error");
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-300 text-center px-4">
                        <div className="p-3.5 bg-purple-50 text-[#7C3AED] rounded-2xl">
                          <BookOpen size={24} />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-body">Görsel Eklenmedi</p>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 bg-slate-900/60 backdrop-blur-md text-white font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                      {course.code}
                    </div>
                  </div>
                </div>

                {/* Quick Info Box */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4 font-body">
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Ders Akademik Bilgileri</h3>

                  <div className="space-y-3.5">
                    {/* School */}
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 border border-slate-100 text-slate-600 rounded-xl">
                        <School size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">OKUL / ENSTİTÜ</p>
                        <p className="text-xs font-bold text-slate-800 truncate mt-1">{school?.name || "Bilinmeyen Okul"}</p>
                      </div>
                    </div>

                    {/* Department */}
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 border border-slate-100 text-slate-600 rounded-xl">
                        <GraduationCap size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">AKADEMİK BÖLÜM</p>
                        <p className="text-xs font-bold text-slate-800 truncate mt-1">{department?.name || "Bilinmeyen Bölüm"}</p>
                      </div>
                    </div>

                    {/* Instructor */}
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 border border-slate-100 text-slate-600 rounded-xl">
                        <User size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">DERS SORUMLUSU</p>
                        <p className="text-xs font-bold text-slate-800 truncate mt-1">
                          {course.instructor ? (
                            <span>{course.instructor.title ? `${course.instructor.title} ` : ""}{course.instructor.firstName} {course.instructor.lastName}</span>
                          ) : (
                            <span className="italic text-slate-400">Atanmamış</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Credits & ECTS */}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-50">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase">KREDİ</p>
                        <p className="text-base font-extrabold text-slate-800 mt-0.5">{course.credit ?? "-"}</p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                        <p className="text-[9px] text-slate-400 font-extrabold uppercase">AKTS</p>
                        <p className="text-base font-extrabold text-[#7C3AED] mt-0.5">{course.ects ?? "-"}</p>
                      </div>
                    </div>

                    {/* Term */}
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <p className="text-[9px] text-slate-400 font-extrabold uppercase">DÖNEM</p>
                      <span className="text-[10px] font-extrabold bg-[#7C3AED] text-white px-3 py-1 rounded-full tracking-wider font-mono">
                        {course.term === "GUZ" ? "GÜZ" : course.term === "BAHAR" ? "BAHAR" : "YAZ"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: İÇERİKLER (SCORM) PANEL (Always Visible) */}
          {activeViewTab === "contents" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in font-body">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <Layers size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-heading">Ders İçerikleri</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5 font-body">Sürükle bırak ile sıralaması değiştirilebilir etkileşimli içerikler</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <Plus size={14} />
                    <span>SCORM Paketi Ekle</span>
                  </button>
                  <div className="text-xs bg-[#7C3AED]/10 text-[#7C3AED] px-3.5 py-1.5 rounded-xl font-bold font-mono hidden sm:block">
                    Sürüm: SCORM 2004 / 1.2
                  </div>
                </div>
              </div>

              {/* SCORM Packages Sortable List */}
              <div className="space-y-4">
                {scormPackages.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-slate-200 rounded-3xl bg-slate-50/50 p-6 flex flex-col items-center justify-center gap-3">
                    <div className="p-3 bg-purple-50 text-[#7C3AED] rounded-2xl">
                      <FolderOpen size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 text-xs">Henüz İçerik Eklenmemiş</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        Bu ders için yüklenmiş herhangi bir interaktif ders içeriği bulunamadı. Yukarıdaki <strong>SCORM Paketi Ekle</strong> butonunu kullanarak yeni zip paketi yükleyebilir veya kütüphaneden ortak içerikleri seçebilirsiniz.
                      </p>
                    </div>
                  </div>
                ) : (
                  scormPackages.map((pkg, idx) => {
                    const progress = pkg.progress ?? 0;
                    const isCompleted = progress === 100;
                    const isStarted = progress > 0;
                    
                    const progressText = isCompleted 
                      ? "TAMAMLANDI" 
                      : isStarted 
                        ? "DEVAM EDİYOR" 
                        : "BAŞLAMADI";

                    const formattedDate = pkg.completedAt 
                      ? new Date(pkg.completedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute:'2-digit' })
                      : "";

                    return (
                      <div 
                        key={pkg.id} 
                        draggable
                        onDragStart={() => handleDragStart(idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDragEnd={handleDragEnd}
                        className={`p-5 border rounded-[1.5rem] flex items-center justify-between gap-6 transition-all cursor-grab active:cursor-grabbing ${
                          pkg.isActive === false
                            ? "opacity-60 border-dashed border-slate-200 bg-slate-50/50 grayscale-[10%]"
                            : "border-slate-100 hover:border-purple-100 hover:bg-purple-50/5 bg-white"
                        } ${
                          draggedIdx === idx 
                            ? "opacity-40 border-purple-300 shadow-md bg-purple-50/10" 
                            : "shadow-sm"
                        }`}
                      >
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          {/* Drag Handle */}
                          <div className="text-slate-300 hover:text-slate-500 shrink-0 cursor-grab">
                            <GripVertical size={16} />
                          </div>
                          
                          <div className="flex-1 space-y-2.5 min-w-0">
                            <h4 className={`text-xs font-bold font-heading truncate ${pkg.isActive === false ? "text-slate-500" : "text-slate-800"}`}>{pkg.name}</h4>
                            
                            {pkg.description && (
                              <p className="text-[10px] text-slate-400 font-medium line-clamp-2 leading-relaxed">{pkg.description}</p>
                            )}

                            {/* Status Badges */}
                            <div className="flex items-center gap-3 pt-1 select-none">
                              {pkg.isActive === false ? (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-[10px] font-bold">
                                  <AlertCircle size={12} />
                                  <span>PASİF</span>
                                </div>
                              ) : isCompleted ? (
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-[10px] font-bold">
                                    <Check size={12} />
                                    <span>{progressText}</span>
                                  </div>
                                  {pkg.completedAt && (
                                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                                      <CalendarDays size={12} />
                                      {formattedDate}
                                    </span>
                                  )}
                                </div>
                              ) : isStarted ? (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[10px] font-bold">
                                  <RefreshCw size={12} className="animate-spin-slow" />
                                  <span>{progressText}</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-bold">
                                  <Clock size={12} />
                                  <span>{progressText}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions Container */}
                        <div className="flex items-center gap-2 shrink-0 self-center">
                          {/* Quick Active/Passive Toggle */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleActive(pkg.id);
                            }}
                            className={`flex items-center justify-center p-2.5 border rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                              pkg.isActive !== false
                                ? "bg-emerald-50 hover:bg-rose-50 border-emerald-200 hover:border-rose-200 text-emerald-600 hover:text-rose-600"
                                : "bg-slate-100 hover:bg-emerald-50 border-slate-300 hover:border-emerald-200 text-slate-500 hover:text-emerald-600"
                            }`}
                            title={pkg.isActive !== false ? "Pasif Yap" : "Aktif Yap"}
                          >
                            {pkg.isActive !== false ? <Check size={14} /> : <X size={14} />}
                          </button>

                          {/* Edit Details Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingPackage(pkg);
                            }}
                            className="flex items-center justify-center p-2.5 bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-slate-500 hover:text-[#7C3AED] rounded-xl transition-all cursor-pointer hover:scale-105 active:scale-95"
                            title="İçeriği Düzenle"
                          >
                            <Settings size={14} />
                          </button>

                          {/* Launch/Play Button */}
                          <button 
                            onClick={() => {
                              if (pkg.isActive !== false) {
                                handlePlayPackage(pkg, idx);
                              }
                            }}
                            disabled={pkg.isActive === false}
                            className={`flex items-center justify-center gap-1.5 px-5 py-3 text-xs font-bold rounded-xl transition-all shadow-md self-center shrink-0 ${
                              pkg.isActive === false
                                ? "bg-slate-100 text-slate-400 border border-slate-200 shadow-none cursor-not-allowed"
                                : isCompleted
                                  ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/10 cursor-pointer hover:scale-105 active:scale-95"
                                  : isStarted
                                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/10 cursor-pointer hover:scale-105 active:scale-95"
                                    : "bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-purple-500/10 cursor-pointer hover:scale-105 active:scale-95"
                            }`}
                          >
                            {pkg.isActive === false ? (
                              <AlertCircle size={14} />
                            ) : isCompleted ? (
                              <Check size={14} />
                            ) : (
                              <PlayCircle size={14} />
                            )}
                            <span>
                              {pkg.isActive === false 
                                ? "Pasif" 
                                : isCompleted 
                                  ? "Tekrar İzle" 
                                  : isStarted 
                                    ? "Devam Et" 
                                    : "Başla"}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: CANLI DERSLER PANEL (Visible if active) */}
          {activeViewTab === "live" && course.hasLiveClasses && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in font-body">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                    <Video size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 font-heading">BigBlueButton Canlı Sınıf Altyapısı</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">BigBlueButton üzerinden sanal sınıflara erişim ve kayıt izleme paneli</p>
                  </div>
                </div>

                <div className="text-xs bg-red-50 text-red-600 px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 w-fit border border-red-100">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  <span>Entegrasyon: BBB API</span>
                </div>
              </div>

              {/* Sanal Sınıf Listesi */}
              <div className="space-y-4">
                {/* Active Session */}
                <div className="p-5 border border-red-100 bg-red-50/5 hover:bg-red-50/10 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[9px] font-extrabold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md animate-pulse">
                        CANLI YAYIN
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Sanal Sınıf: Dönem Ortası Soru-Cevap & Sınav Değerlendirmesi</h4>
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                      <Clock size={12} className="text-red-500" />
                      <span>Bugün, 14:00 - 15:30 (Öğr. Gör. {course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : "Atanmadı"})</span>
                    </p>
                    <p className="text-[10px] text-slate-400">Ders vize sorularının genel analizi ve quiz öncesi öğrencilerin sorularının BigBlueButton üzerinden canlı çözümü yapılacaktır.</p>
                  </div>

                  <button className="flex items-center justify-center gap-1.5 px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-red-500/10 transition-all cursor-pointer active:scale-95 self-end md:self-auto">
                    <Video size={14} />
                    <span>Sınıfa Katıl (BigBlueButton)</span>
                  </button>
                </div>

                {/* Completed Session with Video Record */}
                <div className="p-5 border border-slate-100 hover:border-slate-200 hover:bg-slate-50/20 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[9px] font-extrabold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
                        KAYIT MEVCUT
                      </span>
                      <h4 className="text-xs font-bold text-slate-700 font-heading">Sanal Sınıf 4: SQL DDL ve Schema Tasarımları</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      <Calendar size={12} />
                      <span>26 Mayıs 2026 Salı, 10:00 - 11:30 (Süre: 1 sa 30 dk)</span>
                    </p>
                  </div>

                  <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 border border-slate-200 hover:border-[#7C3AED]/30 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm self-end md:self-auto">
                    <Play size={12} fill="currentColor" />
                    <span>Kaydı İzle</span>
                  </button>
                </div>

                {/* Future Session */}
                <div className="p-5 border border-slate-100 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all opacity-75 bg-slate-50/30">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[9px] font-extrabold text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                        PLANLANDI
                      </span>
                      <h4 className="text-xs font-bold text-slate-600 font-heading">Sanal Sınıf 5: Normalizasyon Kuralları ve 3NF Çözümlemeleri</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      <Calendar size={12} />
                      <span>09 Haziran 2026 Salı, 10:00 - 12:00</span>
                    </p>
                  </div>

                  <button disabled className="px-5 py-2.5 bg-slate-100 text-slate-400 text-xs font-bold rounded-xl border border-slate-200 self-end md:self-auto cursor-not-allowed">
                    Süre Bekleniyor
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SINAVLAR PANEL (Visible if active) */}
          {activeViewTab === "exams" && course.hasExams && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in font-body">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-heading">Online Sınav Sistemi</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Online çoktan seçmeli, doğru/yanlış ve klasik sınavlar</p>
                </div>
              </div>

              {/* Placeholder warning / info */}
              <div className="p-5 bg-purple-50/50 border border-purple-100 rounded-2xl flex items-start gap-3">
                <Info size={16} className="text-[#7C3AED] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-[#7C3AED]">Online Sınav Altyapısı Bilgilendirmesi</p>
                  <p className="text-[10px] text-slate-500 font-medium mt-1">Bu modül üzerinden öğrenciler online olarak sınavlarına girebilecek, süre sınırlı sınav modülüyle anında sonuç raporu alabileceklerdir. Testlerin uygulanması bir sonraki aşamalarda aktif edilecektir. Şu an test şablonları listelenmektedir.</p>
                </div>
              </div>

              {/* Mockup Exams */}
              <div className="space-y-4">
                <div className="p-5 border border-slate-100 hover:border-purple-100 hover:bg-purple-50/5 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Quiz 2: Konu Değerlendirme Testi</h4>
                      <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-mono">AKTİF</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">Süre: 20 Dakika | Soru Sayısı: 10 Çoktan Seçmeli</p>
                    <p className="text-[10px] text-slate-400">Konular: İlişkisel veritabanı tasarımları, tablolar arası foreign key kısıtlamaları.</p>
                  </div>

                  <button className="flex items-center justify-center gap-1.5 px-6 py-3.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold rounded-xl shadow-lg shadow-purple-500/10 transition-all cursor-pointer active:scale-95 self-end md:self-auto">
                    <Play size={12} fill="currentColor" />
                    <span>Sınavı Başlat</span>
                  </button>
                </div>

                <div className="p-5 border border-slate-100 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all opacity-75 bg-slate-50/30">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-700 font-heading">Dönem Sonu Final Sınavı</h4>
                    <p className="text-[10px] text-slate-400 font-semibold">Süre: 60 Dakika | Tarih: 18 Haziran 2026, 10:00</p>
                  </div>

                  <button disabled className="px-5 py-2.5 bg-slate-100 text-slate-400 text-xs font-bold rounded-xl border border-slate-200 self-end md:self-auto cursor-not-allowed">
                    Süre Bekleniyor
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ÖDEVLER PANEL (Visible if active) */}
          {activeViewTab === "assignments" && course.hasAssignments && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in font-body">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-heading">Online Ödev Dağıtım & Toplama Paneli</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Eğitmenlerin online ödev vermesi, öğrencilerin proje yüklemesi ve puanlama takibi</p>
                </div>
              </div>

              {/* Informative placeholder banner */}
              <div className="p-5 bg-amber-50/50 border border-amber-100 rounded-2xl flex items-start gap-3">
                <Info size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-amber-800">Ödev Teslim Altyapısı Bilgilendirmesi</p>
                  <p className="text-[10px] text-slate-500 font-medium mt-1">Gelecek aşamalarda bu panel üzerinden öğrenciler PDF, Word veya ZIP formatlarındaki proje ödevlerini yükleyebilecekler, öğretmenler ise gelen ödevleri Kanban panosu üzerinden puanlayabileceklerdir. Şu an arayüz şablonu tanımlanmıştır.</p>
                </div>
              </div>

              {/* Mockup assignments */}
              <div className="space-y-4">
                <div className="p-5 border border-slate-100 hover:border-amber-100 hover:bg-amber-50/5 rounded-[1.5rem] flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Ödev 1: Veritabanı Normalizasyon Raporu</h4>
                      <span className="text-[9px] font-extrabold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-mono animate-pulse">3 GÜN KALDI</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">Son Teslim Tarihi: 05 Haziran 2026, 23:59 | Durum: Teslim Edilmedi</p>
                    <p className="text-[10px] text-slate-400">Kapsam: Verilen ders senaryosunu inceleyip 1NF, 2NF ve 3NF normal form kurallarına göre tablolaştırıp normalizasyon adımlarını açıklayan bir PDF rapor hazırlayıp buraya yükleyiniz.</p>
                  </div>

                  <button className="flex items-center justify-center gap-1.5 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-amber-500/10 transition-all cursor-pointer active:scale-95 self-end md:self-auto">
                    <Upload size={14} />
                    <span>Ödev Yükle</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PAYLAŞILAN DOSYALAR PANEL (Visible if active) */}
          {activeViewTab === "files" && course.hasSharedFiles && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in font-body">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <FolderOpen size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-heading">Paylaşılan Dosyalar (Ders Dokümanları)</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Ders izlenceleri, slaytlar, PDF kaynaklar ve çalışma soruları</p>
                </div>
              </div>

              {/* Mockup download files list */}
              <div className="space-y-3">
                {/* File 1 */}
                <div className="p-4 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-100">
                      <FolderOpen size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Ders İzlencesi ve Haftalık Okuma Kaynakları (Syllabus).pdf</h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">Boyut: 1.2 MB | Tür: PDF Belgesi | Yüklenme Tarihi: 10 Mayıs 2026</p>
                    </div>
                  </div>
                  <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all active:scale-95 self-end sm:self-auto">
                    <Download size={14} />
                    <span>İndir</span>
                  </button>
                </div>

                {/* File 2 */}
                <div className="p-4 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-100">
                      <FolderOpen size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Hafta 1: İlişkisel Veritabanı Modelleri Giriş Slaytı.pptx</h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">Boyut: 4.8 MB | Tür: PowerPoint Sunumu | Yüklenme Tarihi: 12 Mayıs 2026</p>
                    </div>
                  </div>
                  <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all active:scale-95 self-end sm:self-auto">
                    <Download size={14} />
                    <span>İndir</span>
                  </button>
                </div>

                {/* File 3 */}
                <div className="p-4 border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-100">
                      <FolderOpen size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 font-heading">Hafta 2 & 3: SQL Çalışma Girdileri ve Sorgu Pratikleri.docx</h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">Boyut: 850 KB | Tür: Word Belgesi | Yüklenme Tarihi: 19 Mayıs 2026</p>
                    </div>
                  </div>
                  <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all active:scale-95 self-end sm:self-auto">
                    <Download size={14} />
                    <span>İndir</span>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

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

      {/* SCORM MODALS & PLAYER */}
      <ScormUploadModal
        courseId={id as string}
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={(newPkg) => {
          setScormPackages((prev) => {
            const updated = [...prev, newPkg];
            scormPackagesRef.current = updated;
            return updated;
          });
          showToast("SCORM paketi başarıyla eklendi.", "success");
        }}
        existingPackages={scormPackages}
      />

      {/* EDIT SCORM PACKAGE MODAL */}
      {editingPackage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in font-body">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-scale-up">
            {/* HEADER */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl">
                  <Settings size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-heading">İçerik Detaylarını Düzenle</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">SCORM paketi başlığını, açıklamasını ve aktiflik durumunu güncelleyin</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingPackage(null)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">İçerik Adı</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="İçerik adını girin..."
                    className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-semibold transition-all text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">İçerik Açıklaması</label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Öğrenciler için paketin içeriğini anlatan kısa bir açıklama girin..."
                    className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-semibold transition-all text-slate-800 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                  <div className="space-y-0.5">
                    <label className="block text-xs font-bold text-slate-700">Aktiflik Durumu</label>
                    <p className="text-[10px] text-slate-400 font-medium">Bu paket öğrencilere gösterilsin mi?</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={editIsActive}
                      onChange={(e) => setEditIsActive(e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#7C3AED]"></div>
                  </label>
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPackage(null)}
                  className="px-4 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer text-xs"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
                >
                  <Check size={13} strokeWidth={2.5} />
                  <span>Değişiklikleri Kaydet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activePlayerPackage && (
        <ScormPlayer
          launchUrl={activePlayerPackage.launchUrl}
          packageName={activePlayerPackage.name}
          packageDescription={activePlayerPackage.description}
          totalItems={activePlayerPackage.totalItems}
          onClose={() => setActivePlayerPackage(null)}
          onProgressUpdate={(progress) => {
            const currentPackages = scormPackagesRef.current;
            const idx = currentPackages.findIndex(p => p.id === activePlayerPackage.id);
            if (idx !== -1 && currentPackages[idx].progress !== progress) {
              const updatedPackages = [...currentPackages];
              
              let completedAt = updatedPackages[idx].completedAt;
              if (progress === 100 && !completedAt) {
                completedAt = new Date().toISOString();
              }

              updatedPackages[idx] = { ...updatedPackages[idx], progress, completedAt };

              // 1. Durumu yarıştırmamak için Ref'i senkron olarak güncelliyoruz
              scormPackagesRef.current = updatedPackages;

              // 2. React bileşenini tetikliyoruz
              setScormPackages(updatedPackages);

              // 3. Sunucuya kalıcı olarak yazıyoruz
              fetch("/api/scorm/reorder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ courseId: id, packages: updatedPackages })
              }).catch(err => console.error("Error saving SCORM progress:", err));
            }
          }}
        />
      )}

    </DashboardLayout>
  );
}
