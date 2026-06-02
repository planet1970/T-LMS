"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  BookOpen, 
  School, 
  GraduationCap, 
  Users, 
  PlusCircle, 
  Check, 
  AlertCircle, 
  RefreshCw,
  Search,
  Filter,
  SlidersHorizontal,
  Edit2,
  Trash2,
  X,
  UserPlus,
  Eye
} from "lucide-react";

export default function CoursesPage() {
  const router = useRouter();

  // Tab Control: list | course
  const [activeTab, setActiveTab] = useState<"list" | "course">("list");

  // Lookup & Core Data States
  const [courses, setCourses] = useState<any[]>([]);
  const [faculties, setFaculties] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  // Loading States
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Filters (List View)
  const [filterFacultyId, setFilterFacultyId] = useState<string>("");
  const [filterDeptId, setFilterDeptId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Course Form States
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [courseName, setCourseName] = useState<string>("");
  const [courseCode, setCourseCode] = useState<string>("");
  const [credit, setCredit] = useState<string>("");
  const [ects, setEcts] = useState<string>("");
  const [courseFacultyId, setCourseFacultyId] = useState<string>("");
  const [courseDeptId, setCourseDeptId] = useState<string>("");
  const [courseInstructorId, setCourseInstructorId] = useState<string>("");
  const [term, setTerm] = useState<string>("GUZ");
  const [courseIsActive, setCourseIsActive] = useState<boolean>(true);

  // Student Enrollment Modal States
  const [selectedCourseForStudents, setSelectedCourseForStudents] = useState<any | null>(null);
  const [enrolledStudents, setEnrolledStudents] = useState<any[]>([]);
  const [loadingEnrolledStudents, setLoadingEnrolledStudents] = useState<boolean>(false);
  const [selectedStudentForEnroll, setSelectedStudentForEnroll] = useState<string>("");
  const [enrollingStudent, setEnrollingStudent] = useState<boolean>(false);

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
      const [coursesRes, facultiesRes, departmentsRes, instructorsRes, studentsRes] = await Promise.all([
        fetch("http://localhost:3001/courses"),
        fetch("http://localhost:3001/faculties"),
        fetch("http://localhost:3001/departments"),
        fetch("http://localhost:3001/instructors"),
        fetch("http://localhost:3001/students")
      ]);

      if (coursesRes.ok) setCourses(await coursesRes.ok ? await coursesRes.json() : []);
      if (facultiesRes.ok) setFaculties(await facultiesRes.json());
      if (departmentsRes.ok) setDepartments(await departmentsRes.json());
      if (instructorsRes.ok) setInstructors(await instructorsRes.json());
      if (studentsRes.ok) setStudents(await studentsRes.json());
    } catch (error) {
      console.error("Error loading courses screen lookups:", error);
      showToast("Veritabanından lookup değerleri alınamadı.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Cascading Dropdowns
  const courseFilteredDepts = departments.filter(
    (d) => !courseFacultyId || d.facultyId === Number(courseFacultyId)
  );

  const courseFilteredInstructors = instructors.filter(
    (i) => !courseFacultyId || i.facultyId === Number(courseFacultyId)
  );

  const filterFilteredDepts = departments.filter(
    (d) => !filterFacultyId || d.facultyId === Number(filterFacultyId)
  );

  // Toggles Status
  const handleToggleCourseStatus = async (courseId: number) => {
    try {
      const res = await fetch(`http://localhost:3001/courses/${courseId}/toggle`, {
        method: "PATCH"
      });
      if (res.ok) {
        showToast("Ders aktiflik durumu güncellendi.", "success");
        // Update state locally
        setCourses(prev => prev.map(c => c.id === courseId ? { ...c, isActive: !c.isActive } : c));
      } else {
        showToast("Durum güncellenirken bir hata oluştu.", "error");
      }
    } catch (error) {
      showToast("Sunucuyla bağlantı kurulamadı.", "error");
    }
  };



  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      if (activeTab === "course") {
        if (!courseName || !courseCode || !courseDeptId) {
          throw new Error("Lütfen Ders Adı, Ders Kodu ve Bölüm alanlarını doldurun.");
        }
        
        const payload = {
          name: courseName,
          code: courseCode,
          credit: credit ? Number(credit) : null,
          ects: ects ? Number(ects) : null,
          departmentId: Number(courseDeptId),
          instructorId: courseInstructorId ? Number(courseInstructorId) : null,
          term,
          isActive: courseIsActive
        };

        const url = editingCourseId 
          ? `http://localhost:3001/courses/${editingCourseId}` 
          : "http://localhost:3001/courses";
        
        const method = editingCourseId ? "PATCH" : "POST";

        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          setSubmitStatus("success");
          showToast(editingCourseId ? "Ders başarıyla güncellendi." : "Yeni ders başarıyla tanımlandı.", "success");
          loadAllData();
          setTimeout(() => {
            setEditingCourseId(null);
            setCourseName("");
            setCourseCode("");
            setCredit("");
            setEcts("");
            setCourseFacultyId("");
            setCourseDeptId("");
            setCourseInstructorId("");
            setTerm("GUZ");
            setCourseIsActive(true);
            setActiveTab("list");
            setSubmitStatus("idle");
          }, 1500);
        } else {
          const err = await res.json();
          throw new Error(err.message || "Ders kaydedilirken hata oluştu.");
        }
      }
    } catch (err: any) {
      setSubmitStatus("error");
      setErrorMessage(err.message || "İşlem başarısız oldu.");
      showToast(err.message || "Hata oluştu.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Student Enrollment Handlers
  const openCourseStudentsModal = async (course: any) => {
    setSelectedCourseForStudents(course);
    setEnrolledStudents([]);
    setLoadingEnrolledStudents(true);
    setSelectedStudentForEnroll("");
    try {
      const res = await fetch(`http://localhost:3001/enrollments/course/${course.id}`);
      if (res.ok) {
        const data = await res.json();
        setEnrolledStudents(data);
      } else {
        showToast("Kayıtlı öğrenciler getirilemedi.", "error");
      }
    } catch (error) {
      showToast("Öğrenci listesi alınırken hata oluştu.", "error");
    } finally {
      setLoadingEnrolledStudents(false);
    }
  };

  const handleEnrollStudent = async () => {
    if (!selectedStudentForEnroll || !selectedCourseForStudents) return;
    setEnrollingStudent(true);
    try {
      const res = await fetch("http://localhost:3001/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: Number(selectedStudentForEnroll),
          courseId: selectedCourseForStudents.id,
          createdBy: "Sistem Yöneticisi"
        })
      });

      if (res.ok) {
        showToast("Öğrenci derse başarıyla kaydedildi.", "success");
        setSelectedStudentForEnroll("");
        // Reload enrolled students list
        openCourseStudentsModal(selectedCourseForStudents);
      } else {
        const err = await res.json();
        showToast(err.message || "Kayıt işlemi başarısız.", "error");
      }
    } catch (error) {
      showToast("Bağlantı hatası oluştu.", "error");
    } finally {
      setEnrollingStudent(false);
    }
  };

  const handleUnenrollStudent = async (studentId: number) => {
    if (!selectedCourseForStudents) return;
    if (!confirm("Öğrencinin bu derse kaydını iptal etmek istediğinize emin misiniz?")) return;

    try {
      const res = await fetch(`http://localhost:3001/enrollments/student/${studentId}/course/${selectedCourseForStudents.id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        showToast("Öğrenci kaydı başarıyla silindi.", "success");
        // Reload enrolled students list
        openCourseStudentsModal(selectedCourseForStudents);
      } else {
        showToast("Kayıt silinemedi.", "error");
      }
    } catch (error) {
      showToast("İptal işlemi gerçekleştirilemedi.", "error");
    }
  };

  // Course Filtering Logic
  const filteredCourses = courses.filter((c) => {
    const matchFaculty = !filterFacultyId || c.department?.facultyId === Number(filterFacultyId);
    const matchDept = !filterDeptId || c.departmentId === Number(filterDeptId);
    
    let matchSearch = true;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const code = (c.code || "").toLowerCase();
      const name = (c.name || "").toLowerCase();
      const instName = c.instructor 
        ? `${c.instructor.firstName} ${c.instructor.lastName}`.toLowerCase()
        : "";
      matchSearch = code.includes(query) || name.includes(query) || instName.includes(query);
    }

    return matchFaculty && matchDept && matchSearch;
  });

  // Students list eligible for enrollment (active and not currently enrolled)
  const eligibleStudents = students.filter(s => {
    const isEnrolled = enrolledStudents.some(item => item.studentId === s.id);
    return s.isActive && !isEnrolled;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        
        {/* UPPER BANNER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-[#7C3AED] to-[#4F46E5] text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-20 -translate-y-20 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none"></div>
          <div className="absolute left-1/3 bottom-0 translate-y-12 w-60 h-60 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none"></div>
          
          <div className="space-y-1.5 z-10 font-body">
            <span className="text-[10px] font-extrabold uppercase bg-white/20 border border-white/30 px-3 py-1 rounded-full tracking-wider font-mono">
              Ders ve Müfredat Yönetimi
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-heading">Ders & Müfredat İşlemleri</h1>
            <p className="text-white/80 text-xs md:text-sm font-medium">Ders tanımlamaları, müfredat işlemleri ve öğrencilerin ders kayıt yönetim paneli</p>
          </div>

          <button
            onClick={() => {
              setEditingCourseId(null);
              setCourseName("");
              setCourseCode("");
              setCredit("");
              setEcts("");
              setCourseFacultyId("");
              setCourseDeptId("");
              setCourseInstructorId("");
              setTerm("GUZ");
              setCourseIsActive(true);
              setActiveTab("course");
            }}
            className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white hover:bg-slate-50 text-[#7C3AED] text-xs font-bold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
          >
            <PlusCircle size={16} />
            <span>Yeni Ders Tanımla</span>
          </button>
        </div>

        {/* PRIMARY TAB SELECTOR */}
        <div className="bg-white p-2 border border-slate-100 rounded-3xl shadow-sm flex flex-wrap gap-1 md:max-w-max">
          <button
            onClick={() => { setActiveTab("list"); setSubmitStatus("idle"); }}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "list" 
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20" 
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen size={16} />
            <span>Ders Listesi</span>
          </button>
          
          <button
            onClick={() => { setActiveTab("course"); setSubmitStatus("idle"); }}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "course" 
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20" 
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <PlusCircle size={16} />
            <span>{editingCourseId ? "Ders Düzenle" : "Ders Tanımla"}</span>
          </button>
        </div>

        {/* LOADING INDICATOR */}
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <RefreshCw size={40} className="text-[#7C3AED] animate-spin" />
            <p className="text-slate-500 text-xs font-bold tracking-wide">Lookup ve ders verileri yükleniyor...</p>
          </div>
        ) : (
          <div className="space-y-6">

            {/* TAB 1: COURSE LIST */}
            {activeTab === "list" && (
              <div className="space-y-6">
                
                {/* FILTERS PANEL */}
                <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
                    <SlidersHorizontal size={16} className="text-[#7C3AED]" />
                    <h3 className="text-xs font-bold uppercase text-slate-800 tracking-wider">Arama & Filtreleme Seçenekleri</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* School Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-slate-400">Okul</label>
                      <select
                        value={filterFacultyId}
                        onChange={(e) => {
                          setFilterFacultyId(e.target.value);
                          setFilterDeptId("");
                        }}
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 cursor-pointer"
                      >
                        <option value="">Tüm Okullar</option>
                        {faculties.map((f) => (
                          <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Department Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-slate-400">Bölüm</label>
                      <select
                        value={filterDeptId}
                        onChange={(e) => setFilterDeptId(e.target.value)}
                        className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 cursor-pointer"
                      >
                        <option value="">Tüm Bölümler</option>
                        {filterFilteredDepts.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Search query */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-slate-400">Arama</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Search size={14} />
                        </div>
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Ders adı, kodu veya eğitmen..."
                          className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-3 outline-none font-semibold text-slate-700 placeholder-slate-400 focus:bg-white transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* COURSES TABLE */}
                <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-800">Ders Tanımlamaları</h2>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Sistemde tanımlı toplam {filteredCourses.length} ders bulundu</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-extrabold uppercase tracking-wider">
                          <th className="p-4 pl-6">Ders Kodu / Adı</th>
                          <th className="p-4">Okul / Bölüm</th>
                          <th className="p-4">Eğitmen</th>
                          <th className="p-4 text-center">Kredi / AKTS</th>
                          <th className="p-4 text-center">Dönem</th>
                          <th className="p-4 text-center">Durum (Değiştir)</th>
                          <th className="p-4 text-right pr-6">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {filteredCourses.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-20 text-center font-bold text-slate-400 bg-white">
                              Filtrelere uygun ders bulunamadı.
                            </td>
                          </tr>
                        ) : (
                          filteredCourses.map((course) => {
                            const courseDept = departments.find((d) => d.id === course.departmentId);
                            const courseFaculty = faculties.find((f) => f.id === courseDept?.facultyId);
                            
                            return (
                              <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                                {/* Code / Name */}
                                <td className="p-4 pl-6 max-w-xs">
                                  <div className="font-mono font-bold text-[#7C3AED] text-[11px] bg-purple-50 px-2 py-0.5 rounded-md inline-block mb-1">
                                    {course.code}
                                  </div>
                                  <div className="font-bold text-slate-800 truncate" title={course.name}>
                                    {course.name}
                                  </div>
                                </td>

                                {/* Dept / Faculty */}
                                <td className="p-4">
                                  <div className="font-bold text-slate-700 truncate">{courseDept?.name || "Belirtilmemiş"}</div>
                                  <div className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">{courseFaculty?.name || "Bilinmiyor"}</div>
                                </td>

                                {/* Instructor */}
                                <td className="p-4 font-semibold text-slate-600">
                                  {course.instructor ? (
                                    <div className="flex items-center gap-1.5">
                                      <div className="w-6 h-6 rounded-full bg-purple-100 text-[#7C3AED] font-extrabold flex items-center justify-center text-[9px]">
                                        {course.instructor.firstName?.[0] || "?"}
                                      </div>
                                      <span>
                                        {course.instructor.title ? `${course.instructor.title} ` : ""}
                                        {course.instructor.firstName} {course.instructor.lastName}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-slate-400 italic text-[11px]">Atanmamış</span>
                                  )}
                                </td>

                                {/* Credit / Ects */}
                                <td className="p-4 text-center">
                                  <div className="font-bold text-slate-600">Kredi: {course.credit ?? "-"}</div>
                                  <div className="text-slate-400 text-[10px] font-semibold mt-0.5">AKTS: {course.ects ?? "-"}</div>
                                </td>

                                {/* Term */}
                                <td className="p-4 text-center">
                                  <span className="text-[10px] font-extrabold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full tracking-wider">
                                    {course.term === "GUZ" ? "GÜZ" : course.term === "BAHAR" ? "BAHAR" : "YAZ"}
                                  </span>
                                </td>

                                {/* Status */}
                                <td className="p-4 text-center">
                                  <button
                                    onClick={() => handleToggleCourseStatus(course.id)}
                                    className={`px-3 py-1.5 text-[10px] font-extrabold rounded-full transition-all active:scale-95 shadow-sm cursor-pointer border ${
                                      course.isActive
                                        ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                                        : "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100"
                                    }`}
                                  >
                                    {course.isActive ? "AKTİF" : "PASİF"}
                                  </button>
                                </td>

                                {/* Actions */}
                                <td className="p-4 text-right pr-6 space-x-1.5">
                                  <button
                                    onClick={() => router.push(`/courses/${course.id}/view`)}
                                    className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                                    title="Ders Gösterim Sayfası"
                                  >
                                    <Eye size={14} />
                                    <span className="text-[10px] font-bold">Görüntüle</span>
                                  </button>

                                  <button
                                    onClick={() => openCourseStudentsModal(course)}
                                    className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                                    title="Kayıtlı Öğrenciler"
                                  >
                                    <Users size={14} />
                                    <span className="text-[10px] font-bold">Öğrenciler</span>
                                  </button>
                                  
                                  <button
                                    onClick={() => {
                                      setEditingCourseId(course.id);
                                      setCourseName(course.name);
                                      setCourseCode(course.code);
                                      setCredit(course.credit?.toString() || "");
                                      setEcts(course.ects?.toString() || "");
                                      setCourseFacultyId(courseDept?.facultyId?.toString() || "");
                                      setCourseDeptId(course.departmentId?.toString() || "");
                                      setCourseInstructorId(course.instructorId?.toString() || "");
                                      setTerm(course.term);
                                      setCourseIsActive(course.isActive);
                                      setActiveTab("course");
                                    }}
                                    className="p-2 bg-purple-50 text-[#7C3AED] hover:bg-purple-100 rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                                    title="Düzenle"
                                  >
                                    <Edit2 size={14} />
                                    <span className="text-[10px] font-bold">Düzenle</span>
                                  </button>

                                  <button
                                    onClick={() => router.push(`/courses/${course.id}`)}
                                    className="p-2 bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all inline-flex items-center gap-1 cursor-pointer shadow-sm"
                                    title="Ek Modüller & Program"
                                  >
                                    <SlidersHorizontal size={14} />
                                    <span className="text-[10px] font-bold">LMS Ayarları</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COURSE CREATE & EDIT FORM */}
            {activeTab === "course" && (
              <form onSubmit={handleSubmit} className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-sm space-y-6 max-w-4xl mx-auto">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-purple-50 text-[#7C3AED] rounded-2xl">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">
                      {editingCourseId ? "Ders Tanımlamasını Düzenle" : "Sisteme Yeni Ders Tanımla"}
                    </h2>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Akademik ders müfredat girdilerini yapılandırın</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* School Selection */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <School size={14} className="text-[#7C3AED]" />
                      <span>Okul Seçimi *</span>
                    </label>
                    <select
                      required
                      value={courseFacultyId}
                      onChange={(e) => {
                        setCourseFacultyId(e.target.value);
                        setCourseDeptId("");
                        setCourseInstructorId("");
                      }}
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 bg-slate-50 cursor-pointer focus:bg-white focus:ring-2 focus:ring-purple-100 transition-all"
                    >
                      <option value="">Seçiniz...</option>
                      {faculties.filter(f => f.isActive).map((f) => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Department Selection */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <GraduationCap size={14} className="text-[#7C3AED]" />
                      <span>Bölüm Seçimi *</span>
                    </label>
                    <select
                      required
                      disabled={!courseFacultyId}
                      value={courseDeptId}
                      onChange={(e) => setCourseDeptId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 bg-slate-50 cursor-pointer disabled:opacity-50 focus:bg-white focus:ring-2 focus:ring-purple-100 transition-all"
                    >
                      <option value="">{courseFacultyId ? "Seçiniz..." : "Önce Okul Seçin"}</option>
                      {courseFilteredDepts.filter(d => d.isActive).map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Instructor Selection */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Users size={14} className="text-[#7C3AED]" />
                      <span>Eğitmen (Öğretim Görevlisi)</span>
                    </label>
                    <select
                      disabled={!courseFacultyId}
                      value={courseInstructorId}
                      onChange={(e) => setCourseInstructorId(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 bg-slate-50 cursor-pointer disabled:opacity-50 focus:bg-white focus:ring-2 focus:ring-purple-100 transition-all"
                    >
                      <option value="">Atanmamış (Eğitmensiz Ders)</option>
                      {courseFilteredInstructors.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.title ? `${i.title} ` : ""}{i.firstName} {i.lastName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Course Active Status */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ders Aktiflik Durumu *</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCourseIsActive(true)}
                        className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          courseIsActive 
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm" 
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Aktif
                      </button>
                      <button
                        type="button"
                        onClick={() => setCourseIsActive(false)}
                        className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                          !courseIsActive 
                            ? "bg-rose-50 border-rose-300 text-rose-700 shadow-sm" 
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Pasif
                      </button>
                    </div>
                  </div>

                  {/* Course Name */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700">Ders Adı *</label>
                    <input
                      type="text"
                      required
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      placeholder="Örn: Yapay Zeka Geliştirme Teknolojileri"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-purple-100 focus:border-[#7C3AED] transition-all"
                    />
                  </div>

                  {/* Course Code */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ders Kodu *</label>
                    <input
                      type="text"
                      required
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      placeholder="Örn: YZM404"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-mono font-bold text-[#7C3AED] placeholder-slate-400 focus:ring-2 focus:ring-purple-100 focus:border-[#7C3AED] transition-all"
                    />
                  </div>

                  {/* Term Selector */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Akademik Dönem *</label>
                    <div className="flex gap-2">
                      {["GUZ", "BAHAR", "YAZ"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTerm(t)}
                          className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                            term === t 
                              ? "bg-[#7C3AED] text-white border-[#7C3AED] shadow-md shadow-purple-500/10" 
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {t === "GUZ" ? "Güz" : t === "BAHAR" ? "Bahar" : "Yaz"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Credit */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Ulusal Kredi</label>
                    <input
                      type="number"
                      step="0.5"
                      value={credit}
                      onChange={(e) => setCredit(e.target.value)}
                      placeholder="Örn: 3"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>

                  {/* ECTS */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">AKTS (ECTS)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={ects}
                      onChange={(e) => setEcts(e.target.value)}
                      placeholder="Örn: 5"
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 focus:ring-2 focus:ring-purple-100 transition-all"
                    />
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourseId(null);
                      setCourseName("");
                      setCourseCode("");
                      setCredit("");
                      setEcts("");
                      setCourseFacultyId("");
                      setCourseDeptId("");
                      setCourseInstructorId("");
                      setTerm("GUZ");
                      setCourseIsActive(true);
                      setActiveTab("list");
                    }}
                    className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all cursor-pointer text-xs"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2 cursor-pointer text-xs"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Kaydediliyor...</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle size={14} />
                        <span>{editingCourseId ? "Değişiklikleri Kaydet" : "Dersi Kaydet"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}



          </div>
        )}
      </div>

      {/* STUDENT ENROLLMENTS MODAL */}
      {selectedCourseForStudents && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 animate-fade-in bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col md:max-h-[85vh] animate-scale-up border-slate-200/50">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-extrabold text-[#7C3AED] bg-purple-100 border border-purple-200 px-2 py-0.5 rounded-md">
                    {selectedCourseForStudents.code}
                  </span>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">DERS KAYIT LİSTESİ</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mt-1">{selectedCourseForStudents.name}</h3>
              </div>
              <button
                onClick={() => setSelectedCourseForStudents(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Register manual student */}
              <div className="lg:col-span-1 bg-slate-50/50 border border-slate-100 p-5 rounded-3xl space-y-4 h-fit">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <UserPlus size={16} className="text-[#7C3AED]" />
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Tekil Öğrenci Kaydı</h4>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">Aktif Öğrenci Seçin</label>
                  <select
                    value={selectedStudentForEnroll}
                    onChange={(e) => setSelectedStudentForEnroll(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl p-3 outline-none font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value="">Öğrenci Seçiniz...</option>
                    {eligibleStudents.map((stud) => (
                      <option key={stud.id} value={stud.id}>
                        {stud.studentNo} - {stud.firstName} {stud.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleEnrollStudent}
                  disabled={enrollingStudent || !selectedStudentForEnroll}
                  className="w-full bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white py-3 rounded-xl font-bold shadow-lg shadow-purple-500/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                >
                  {enrollingStudent ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                  <span>Derse Kaydet</span>
                </button>
                
                {eligibleStudents.length === 0 && (
                  <p className="text-[10px] text-slate-400 font-semibold italic text-center">
                    Kaydolabilecek yeni aktif öğrenci bulunmamaktadır.
                  </p>
                )}
              </div>

              {/* Right Column: Registered Students List */}
              <div className="lg:col-span-2 space-y-3 flex flex-col max-h-[400px] lg:max-h-none">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-800">
                    <Users size={16} className="text-emerald-500" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wider">Kayıtlı Öğrenciler ({enrolledStudents.length})</h4>
                  </div>
                </div>

                {loadingEnrolledStudents ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-2 flex-1">
                    <RefreshCw size={24} className="text-[#7C3AED] animate-spin" />
                    <span className="text-[10px] text-slate-400 font-bold">Öğrenciler getiriliyor...</span>
                  </div>
                ) : enrolledStudents.length === 0 ? (
                  <div className="py-12 border border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center text-slate-400 p-6 flex-1 bg-white">
                    <Users size={32} className="mb-2 text-slate-300" />
                    <p className="text-xs font-bold">Derse Kayıtlı Öğrenci Bulunmamaktadır</p>
                    <p className="text-[10px] font-semibold mt-1">Sol paneli kullanarak ilk öğrenci kaydını gerçekleştirebilirsiniz.</p>
                  </div>
                ) : (
                  <div className="overflow-y-auto divide-y divide-slate-100 flex-1 max-h-[350px] lg:max-h-[50vh] pr-2">
                    {enrolledStudents.map((enroll) => {
                      const dateStr = enroll.enrolledAt 
                        ? new Date(enroll.enrolledAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })
                        : "Bilinmiyor";
                      
                      return (
                        <div key={enroll.id} className="py-3 flex items-center justify-between group hover:bg-slate-50/50 px-2 rounded-xl transition-all">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 font-extrabold flex items-center justify-center text-xs">
                              {enroll.student?.firstName?.[0] || "?"}{enroll.student?.lastName?.[0] || ""}
                            </div>
                            <div>
                              <div className="font-bold text-slate-800 text-xs">{enroll.student?.firstName} {enroll.student?.lastName}</div>
                              <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                No: {enroll.student?.studentNo} | Kayıt: {dateStr}
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleUnenrollStudent(enroll.studentId)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                            title="Kaydı İptal Et"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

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
          <div className="flex-1">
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
