"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  BookOpen, 
  ArrowLeft, 
  Save, 
  Info, 
  Image as ImageIcon, 
  Calendar, 
  PlusCircle, 
  Check, 
  AlertCircle, 
  CheckSquare, 
  RefreshCw,
  Video,
  FileText,
  HelpCircle,
  FolderOpen,
  Upload,
  Trash2
} from "lucide-react";

export default function CourseDetailEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  // Lookup States
  const [faculties, setFaculties] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);

  // Form States (Basic Info)
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [credit, setCredit] = useState("");
  const [ects, setEcts] = useState("");
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedInstructorId, setSelectedInstructorId] = useState("");
  const [term, setTerm] = useState("GUZ");
  const [isActive, setIsActive] = useState(true);

  // Form States (Course Details - NEW)
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [weeklySchedule, setWeeklySchedule] = useState("");
  const [hasLiveClasses, setHasLiveClasses] = useState(false);
  const [hasExams, setHasExams] = useState(false);
  const [hasAssignments, setHasAssignments] = useState(false);
  const [hasSharedFiles, setHasSharedFiles] = useState(false);

  // Loading & statuses
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side extension validation
    const validExtensions = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validExtensions.includes(file.type)) {
      showToast("Geçersiz dosya formatı. Sadece JPG, JPEG, PNG veya WEBP yükleyebilirsiniz.", "error");
      return;
    }

    // Client-side size validation (2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      showToast("Dosya boyutu 2MB'den büyük olamaz.", "error");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setImageUrl(data.url);
        showToast("Görsel başarıyla yüklendi.", "success");
      } else {
        showToast(data.message || "Görsel yüklenirken bir hata oluştu.", "error");
      }
    } catch (error) {
      console.error("Upload error:", error);
      showToast("Sunucuyla bağlantı kurulamadı.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    loadAllData();
  }, [id]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Fetch lookups
      const [facRes, deptsRes, instRes, courseRes] = await Promise.all([
        fetch("http://localhost:3001/faculties"),
        fetch("http://localhost:3001/departments"),
        fetch("http://localhost:3001/instructors"),
        fetch(`http://localhost:3001/courses/${id}`)
      ]);

      if (facRes.ok) setFaculties(await facRes.json());
      if (deptsRes.ok) setDepartments(await deptsRes.json());
      if (instRes.ok) setInstructors(await instRes.json());

      if (courseRes.ok) {
        const course = await courseRes.json();
        setName(course.name || "");
        setCode(course.code || "");
        setCredit(course.credit?.toString() || "");
        setEcts(course.ects?.toString() || "");
        
        // Match faculty
        const dept = course.department;
        if (dept) {
          setSelectedFacultyId(dept.facultyId?.toString() || "");
          setSelectedDeptId(course.departmentId?.toString() || "");
        } else {
          setSelectedDeptId(course.departmentId?.toString() || "");
        }

        setSelectedInstructorId(course.instructorId?.toString() || "");
        setTerm(course.term || "GUZ");
        setIsActive(course.isActive);

        // Map advanced details
        setDescription(course.description || "");
        setImageUrl(course.imageUrl || "");
        setWeeklySchedule(course.weeklySchedule || "");
        setHasLiveClasses(!!course.hasLiveClasses);
        setHasExams(!!course.hasExams);
        setHasAssignments(!!course.hasAssignments);
        setHasSharedFiles(!!course.hasSharedFiles);
      } else {
        showToast("Ders bilgileri veritabanından alınamadı.", "error");
      }
    } catch (error) {
      console.error("Error loading edit page data:", error);
      showToast("Sunucuyla bağlantı kurulamadı. Mock veriler kullanılıyor.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Cascading dropdown filter for departments
  const filteredDepartments = departments.filter(
    (d) => !selectedFacultyId || d.facultyId === Number(selectedFacultyId)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !selectedDeptId) {
      showToast("Lütfen zorunlu alanları (Ders Adı, Ders Kodu, Bölüm) doldurun.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`http://localhost:3001/courses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          code,
          credit: credit ? Number(credit) : null,
          ects: ects ? Number(ects) : null,
          departmentId: Number(selectedDeptId),
          instructorId: selectedInstructorId ? Number(selectedInstructorId) : null,
          term,
          isActive,
          description,
          imageUrl,
          weeklySchedule,
          hasLiveClasses,
          hasExams,
          hasAssignments,
          hasSharedFiles
        }),
      });

      if (res.ok) {
        showToast("Ders detayları ve ek menüleri başarıyla güncellendi.", "success");
        setTimeout(() => {
          router.push("/courses");
        }, 1500);
      } else {
        const err = await res.json();
        showToast(err.message || "Ders güncellenirken hata oluştu.", "error");
      }
    } catch (error) {
      console.error("Error updating course details:", error);
      showToast("Bağlantı hatası oluştu, işlem gerçekleştirilemedi.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto pb-12">
        {/* HEADER BLOCK */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/courses")}
              className="p-2.5 bg-white border border-slate-200 hover:border-[#7C3AED]/30 hover:bg-purple-50 text-slate-600 hover:text-[#7C3AED] rounded-2xl transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <span className="text-[10px] font-extrabold text-[#7C3AED] bg-purple-100 border border-purple-200 px-2.5 py-0.5 rounded-full font-mono">
                DERS YAPILANDIRMASI
              </span>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight mt-1 flex items-center gap-2">
                <span>{name || "Yükleniyor..."}</span>
                <span className="text-sm font-semibold text-slate-400 font-mono">[{code}]</span>
              </h1>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || loading}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white text-xs font-bold rounded-2xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/35 transition-all cursor-pointer active:scale-95"
          >
            {submitting ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>Yapılandırmayı Kaydet</span>
          </button>
        </div>

        {loading ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
            <RefreshCw size={36} className="text-[#7C3AED] animate-spin" />
            <p className="text-sm font-bold text-slate-500">Ders yapılandırma sayfası yükleniyor...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* LEFT 2 COLUMNS: Form Fields */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* CARD 1: Advanced Course Details */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                  <div className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl">
                    <Info size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Ders Tanıtım & İçerik Bilgileri</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Dersin OBS ve LMS üzerinde görüntülenecek detayları</p>
                  </div>
                </div>

                {/* Description Textarea */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Ders Açıklaması</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Öğrencilerin göreceği ders tanıtımı, amaçları ve kapsamını içeren detaylı bir açıklama giriniz..."
                    className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-100 rounded-xl p-3 outline-none transition-all placeholder-slate-400 font-medium leading-relaxed"
                  />
                </div>

                {/* Course Image Upload / URL */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-700">Kurs Görseli</label>
                  
                  {/* File Upload Zone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Drag-n-drop Upload Box */}
                    <div className="border-2 border-dashed border-slate-200 hover:border-[#7C3AED]/30 hover:bg-purple-50/5 rounded-2xl p-5 flex flex-col items-center justify-center text-center transition-all relative">
                      {isUploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <RefreshCw size={24} className="text-[#7C3AED] animate-spin" />
                          <p className="text-[10px] font-bold text-slate-500">Görsel Yükleniyor...</p>
                        </div>
                      ) : (
                        <label className="cursor-pointer flex flex-col items-center gap-2 w-full h-full justify-center">
                          <div className="p-3 bg-purple-50 text-[#7C3AED] rounded-2xl">
                            <Upload size={18} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-700">Görsel Seçin veya Sürükleyin</p>
                            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">JPG, PNG veya WEBP (Maks: 2MB)</p>
                          </div>
                          <input
                            type="file"
                            accept="image/png, image/jpeg, image/jpg, image/webp"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {/* URL Input Box */}
                    <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-center space-y-2">
                      <p className="text-[10px] font-extrabold uppercase text-slate-400">VEYA DIŞ BAĞLANTI KULLANIN</p>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <ImageIcon size={13} />
                        </div>
                        <input
                          type="url"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="https://example.com/images/course.jpg"
                          className="w-full text-[11px] bg-white border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl pl-8 pr-3 py-2.5 outline-none transition-all placeholder-slate-400 font-mono font-medium"
                        />
                      </div>
                      <p className="text-[9px] text-slate-400 font-semibold">Web üzerindeki herhangi bir görsel adresini buraya yapıştırabilirsiniz.</p>
                    </div>
                  </div>

                  {/* Uploaded Preview State */}
                  {imageUrl && (
                    <div className="flex items-center justify-between p-3.5 bg-purple-50/10 border border-purple-100/30 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-8 rounded-lg overflow-hidden border border-slate-100 bg-slate-100">
                          <img src={imageUrl} alt="Önizleme" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-700 truncate max-w-xs">{imageUrl}</p>
                          <p className="text-[9px] text-emerald-600 font-bold mt-0.5">Görsel Seçildi</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                        title="Görseli Kaldır"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Weekly Schedule Textarea */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Haftalık Program (Ders Planı)</label>
                  <textarea
                    rows={6}
                    value={weeklySchedule}
                    onChange={(e) => setWeeklySchedule(e.target.value)}
                    placeholder="Hafta 1: Giriş ve Temel Kavramlar&#10;Hafta 2: Veri Modelleri ve İlişkisel Yapı&#10;Hafta 3: SQL Sorguları ve Optimizasyon..."
                    className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-100 rounded-xl p-3 outline-none transition-all placeholder-slate-400 font-mono leading-relaxed"
                  />
                </div>
              </div>

              {/* CARD 2: Basic Course Info Update */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Akademik Ders Bilgileri</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Dersin temel akademik parametreleri ve ilişkileri</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ders Adı *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-semibold transition-all text-slate-800"
                    />
                  </div>

                  {/* Code */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ders Kodu *</label>
                    <input
                      type="text"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-mono font-bold transition-all text-[#7C3AED]"
                    />
                  </div>

                  {/* Faculty */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Okul</label>
                    <select
                      value={selectedFacultyId}
                      onChange={(e) => {
                        setSelectedFacultyId(e.target.value);
                        setSelectedDeptId(""); // reset dept on faculty change
                      }}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="">Okul Seçin</option>
                      {faculties.map((f) => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Department */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Bölüm *</label>
                    <select
                      required
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="">Bölüm Seçin</option>
                      {filteredDepartments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Instructor */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Öğretim Üyesi (Eğitmen)</label>
                    <select
                      value={selectedInstructorId}
                      onChange={(e) => setSelectedInstructorId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="">Eğitmen Seçin (Atanmadı)</option>
                      {instructors.map((ins) => (
                        <option key={ins.id} value={ins.id}>
                          {ins.title ? `${ins.title} ` : ""}{ins.firstName} {ins.lastName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Term */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Dönem</label>
                    <select
                      value={term}
                      onChange={(e) => setTerm(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 outline-none font-semibold text-slate-700 cursor-pointer"
                    >
                      <option value="GUZ">Güz Dönemi</option>
                      <option value="BAHAR">Bahar Dönemi</option>
                      <option value="YAZ">Yaz Dönemi</option>
                    </select>
                  </div>

                  {/* Credit */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ders Kredisi</label>
                    <input
                      type="number"
                      step="0.5"
                      value={credit}
                      onChange={(e) => setCredit(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none font-semibold text-slate-700"
                    />
                  </div>

                  {/* ECTS */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">AKTS</label>
                    <input
                      type="number"
                      step="0.5"
                      value={ects}
                      onChange={(e) => setEcts(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none font-semibold text-slate-700"
                    />
                  </div>
                </div>

                {/* Course Active Status */}
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 mt-2">
                  <div className="flex items-center gap-2">
                    <CheckSquare size={16} className={isActive ? "text-emerald-500" : "text-slate-400"} />
                    <div>
                      <p className="text-xs font-bold text-slate-800">Ders Durumu</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dersin aktif veya pasif olarak işaretlenmesi</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`px-4 py-1.5 text-[10px] font-extrabold rounded-full transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-sm ${
                      isActive 
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                        : "bg-rose-100 text-rose-800 border border-rose-200"
                    }`}
                  >
                    {isActive ? "AKTİF" : "PASİF"}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Sidebar Preview & Extra Menus */}
            <div className="space-y-6">
              
              {/* CARD 3: IMAGE PREVIEW */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-slate-700">Kurs Görsel Önizleme</h4>
                <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center relative group shadow-inner">
                  {imageUrl ? (
                    <img 
                      src={imageUrl} 
                      alt="Ders Görseli Önizleme" 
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
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Görsel Seçilmedi</p>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 bg-slate-900/60 backdrop-blur-md text-white font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                    {code || "CODE101"}
                  </div>
                </div>
              </div>

              {/* CARD 4: EK MENÜLER (Additional Checkbox Menus) */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <CheckSquare size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Ek Menüler & Modüller</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">LMS panelinde yer alacak ek alanlar</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Canlı Dersler */}
                  <label className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                    hasLiveClasses 
                      ? "bg-blue-50/50 border-blue-200 text-blue-900 shadow-sm" 
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasLiveClasses}
                      onChange={(e) => setHasLiveClasses(e.target.checked)}
                      className="hidden"
                    />
                    <div className={`p-1.5 rounded-xl border mt-0.5 transition-all ${
                      hasLiveClasses 
                        ? "bg-blue-600 text-white border-blue-600" 
                        : "bg-slate-50 text-transparent border-slate-200"
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Video size={13} className={hasLiveClasses ? "text-blue-600" : "text-slate-400"} />
                        <span className="text-xs font-bold">Canlı Dersler</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Sanal sınıflar ve canlı yayın kayıtları alanı</p>
                    </div>
                  </label>

                  {/* Sınavlar */}
                  <label className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                    hasExams 
                      ? "bg-purple-50/50 border-purple-200 text-purple-900 shadow-sm" 
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasExams}
                      onChange={(e) => setHasExams(e.target.checked)}
                      className="hidden"
                    />
                    <div className={`p-1.5 rounded-xl border mt-0.5 transition-all ${
                      hasExams 
                        ? "bg-[#7C3AED] text-white border-[#7C3AED]" 
                        : "bg-slate-50 text-transparent border-slate-200"
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <HelpCircle size={13} className={hasExams ? "text-[#7C3AED]" : "text-slate-400"} />
                        <span className="text-xs font-bold">Sınavlar (Online Sınav)</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Vize, final ve kısa online değerlendirmeler</p>
                    </div>
                  </label>

                  {/* Ödevler */}
                  <label className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                    hasAssignments 
                      ? "bg-amber-50/50 border-amber-200 text-amber-900 shadow-sm" 
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasAssignments}
                      onChange={(e) => setHasAssignments(e.target.checked)}
                      className="hidden"
                    />
                    <div className={`p-1.5 rounded-xl border mt-0.5 transition-all ${
                      hasAssignments 
                        ? "bg-amber-500 text-white border-amber-500" 
                        : "bg-slate-50 text-transparent border-slate-200"
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <FileText size={13} className={hasAssignments ? "text-amber-500" : "text-slate-400"} />
                        <span className="text-xs font-bold">Ödevler</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Öğrenci ödev gönderimleri ve geri bildirim paneli</p>
                    </div>
                  </label>

                  {/* Paylaşılan Dosyalar */}
                  <label className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${
                    hasSharedFiles 
                      ? "bg-emerald-50/50 border-emerald-200 text-emerald-900 shadow-sm" 
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasSharedFiles}
                      onChange={(e) => setHasSharedFiles(e.target.checked)}
                      className="hidden"
                    />
                    <div className={`p-1.5 rounded-xl border mt-0.5 transition-all ${
                      hasSharedFiles 
                        ? "bg-emerald-600 text-white border-emerald-600" 
                        : "bg-slate-50 text-transparent border-slate-200"
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <FolderOpen size={13} className={hasSharedFiles ? "text-emerald-600" : "text-slate-400"} />
                        <span className="text-xs font-bold">Paylaşılan Dosyalar</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Ders notları, slaytlar, PDF ve ek kaynak dosyaları</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

          </form>
        )}
      </div>

      {/* PREMIUM FLOATING TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-[9999] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border text-sm font-bold animate-slide-in transition-all ${
          toast.type === "success" 
            ? "bg-emerald-50 border-emerald-100 text-emerald-800 shadow-emerald-500/10" 
            : "bg-rose-50 border-rose-100 text-rose-800 shadow-rose-500/10"
        }`}>
          <div className={`p-1.5 rounded-lg ${toast.type === "success" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}>
            {toast.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
          </div>
          <div className="flex-1">
            <p className="text-slate-500 text-[10px] uppercase tracking-wider font-extrabold mb-0.5">SİSTEM BİLDİRİMİ</p>
            <p className="text-slate-800 text-xs">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer ml-2 p-1"
          >
            <AlertCircle size={14} />
          </button>
        </div>
      )}
    </DashboardLayout>
  );
}
