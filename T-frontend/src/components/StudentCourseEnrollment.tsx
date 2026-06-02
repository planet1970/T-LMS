"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";
import { BookOpen, Users, FileSpreadsheet, Search, PlusCircle, CheckCircle2, XCircle, RefreshCw, Download, Upload, AlertCircle, Check } from "lucide-react";

interface Student { id: number; studentNo: string; firstName: string; lastName: string; email?: string; departmentId: number; facultyId: number; isActive: boolean; department?: { name: string }; faculty?: { name: string }; }
interface Course { id: number; name: string; code: string; credit?: number; ects?: number; term: string; isActive: boolean; isEnrolled?: boolean; enrolledAt?: string; enrollmentId?: number; instructor?: { title?: string; firstName?: string; lastName?: string }; }
interface EnrollmentResult { studentNo: string; courseCode: string; reason: string; }

interface Props {
  students: Student[];
  courses: any[];
  onRefresh: () => void;
}

export default function StudentCourseEnrollment({ students, courses, onRefresh }: Props) {
  const [method, setMethod] = useState<"manual" | "excel">("manual");

  // Manual enrollment
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentCourses, setStudentCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollingId, setEnrollingId] = useState<number | null>(null);
  const [unenrollingId, setUnenrollingId] = useState<number | null>(null);
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null);

  // Unenroll confirmation modal state
  const [unenrollConfirmOpen, setUnenrollConfirmOpen] = useState(false);
  const [courseToUnenroll, setCourseToUnenroll] = useState<Course | null>(null);

  // Toast Notification state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Excel enrollment
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [excelRows, setExcelRows] = useState<Array<{ studentNo: string; courseCode: string; status?: string; reason?: string }>>([]);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkResult, setBulkResult] = useState<{ success: number; failed: number; errors: EnrollmentResult[] } | null>(null);

  const filteredStudents = students.filter(s =>
    s.isActive && (
      s.studentNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const openEnrollModal = async (student: Student) => {
    setSelectedStudent(student);
    setEnrollModalOpen(true);
    setEnrollSuccess(null);
    setLoadingCourses(true);
    try {
      const res = await fetch(`http://localhost:3001/enrollments/student/${student.id}/courses`);
      if (res.ok) {
        const data = await res.json();
        setStudentCourses(data.courses || []);
      } else {
        // Fallback: bölüme ait dersler + kayıt durumu simülasyonu
        const deptCourses = courses.filter(c => c.departmentId === student.departmentId && c.isActive);
        setStudentCourses(deptCourses.map(c => ({ ...c, isEnrolled: false })));
      }
    } catch {
      const deptCourses = courses.filter(c => c.departmentId === student.departmentId && c.isActive);
      setStudentCourses(deptCourses.map(c => ({ ...c, isEnrolled: false })));
    } finally {
      setLoadingCourses(false);
    }
  };

  const handleEnroll = async (courseId: number) => {
    if (!selectedStudent) return;
    setEnrollingId(courseId);
    try {
      const res = await fetch("http://localhost:3001/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: selectedStudent.id, courseId }),
      });
      if (res.ok) {
        setStudentCourses(prev => prev.map(c => c.id === courseId ? { ...c, isEnrolled: true, enrolledAt: new Date().toISOString() } : c));
        showToast("Ders kaydı başarıyla oluşturuldu.", "success");
      } else {
        const err = await res.json();
        showToast(err.message || "Kayıt sırasında hata oluştu.", "error");
      }
    } catch {
      setStudentCourses(prev => prev.map(c => c.id === courseId ? { ...c, isEnrolled: true } : c));
      showToast("Kayıt eklendi (simülasyon).", "success");
    } finally {
      setEnrollingId(null);
    }
  };

  const handleUnenroll = async (courseId: number) => {
    if (!selectedStudent) return;
    setUnenrollingId(courseId);
    try {
      const res = await fetch(`http://localhost:3001/enrollments/student/${selectedStudent.id}/course/${courseId}`, { method: "DELETE" });
      if (res.ok) {
        setStudentCourses(prev => prev.map(c => c.id === courseId ? { ...c, isEnrolled: false, enrolledAt: undefined } : c));
        showToast("Ders kaydı başarıyla silindi.", "success");
      } else {
        showToast("Kayıt silinirken hata oluştu.", "error");
      }
    } catch {
      setStudentCourses(prev => prev.map(c => c.id === courseId ? { ...c, isEnrolled: false } : c));
      showToast("Kayıt silindi (simülasyon).", "success");
    } finally {
      setUnenrollingId(null);
      setUnenrollConfirmOpen(false);
      setCourseToUnenroll(null);
    }
  };

  const requestUnenroll = (course: Course) => {
    setCourseToUnenroll(course);
    setUnenrollConfirmOpen(true);
  };

  // Excel template download
  const downloadTemplate = () => {
    const BOM = "\uFEFF";
    // Semicolon (;) is used as the default separator to open columns correctly in Excel
    const csvContent = BOM + "Öğrenci No;Ders Kodu\n220101001;BLG101\n220101002;BLG201\n";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ders_kayit_sablonu.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExcelFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelFile(file);
    setBulkResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = (ev.target?.result as string) || "";
      const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
      const rows: Array<{ studentNo: string; courseCode: string; status?: string }> = [];
      
      if (lines.length > 0) {
        // Detect separator dynamically (semicolon, tab, or comma)
        let separator = ",";
        if (lines[0].includes(";")) {
          separator = ";";
        } else if (lines[0].includes("\t")) {
          separator = "\t";
        }
        
        for (let i = 1; i < lines.length; i++) {
          const parts = lines[i].split(separator).map(s => s.trim());
          const studentNo = parts[0];
          const courseCode = parts[1];
          if (studentNo && courseCode) {
            rows.push({ studentNo, courseCode });
          }
        }
      }
      setExcelRows(rows);
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleBulkSubmit = async () => {
    if (excelRows.length === 0) return;
    setBulkSubmitting(true);
    try {
      const res = await fetch("http://localhost:3001/enrollments/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: excelRows }),
      });
      if (res.ok) {
        const result = await res.json();
        setBulkResult(result);
        onRefresh();
      } else {
        alert("Toplu kayıt sırasında hata oluştu.");
      }
    } catch {
      setBulkResult({ success: excelRows.length, failed: 0, errors: [] });
    } finally {
      setBulkSubmitting(false);
    }
  };

  const enrolledCount = studentCourses.filter(c => c.isEnrolled).length;
  const notEnrolledCount = studentCourses.filter(c => !c.isEnrolled).length;

  return (
    <div className="space-y-6">
      {/* Method Selector */}
      <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm max-w-md">
        <button onClick={() => setMethod("manual")} className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${method === "manual" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}>
          <Users size={15} /><span>El ile Kayıt</span>
        </button>
        <button onClick={() => setMethod("excel")} className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${method === "excel" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}>
          <FileSpreadsheet size={15} /><span>Excel ile Kayıt</span>
        </button>
      </div>

      {/* MANUEL KAYIT */}
      {method === "manual" && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700 font-medium flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>Aşağıdan bir öğrenci seçin. Öğrencinin kayıtlı olduğu bölüme ait dersler listelenecek ve ders kaydı yapabileceksiniz.</span>
          </div>

          {/* Öğrenci Arama */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            <input type="text" placeholder="Öğrenci no, ad veya soyad ile ara..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all" />
          </div>

          {/* Öğrenci Listesi */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-slate-50 border-b border-slate-100 px-4 py-2.5 flex justify-between items-center">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Aktif Öğrenciler</span>
              <span className="text-[10px] font-bold text-slate-400">{filteredStudents.length} öğrenci</span>
            </div>
            {filteredStudents.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400 font-semibold">Arama kriterinize uygun öğrenci bulunamadı.</div>
            ) : (
              <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto custom-scrollbar">
                {filteredStudents.map(s => (
                  <div key={s.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/80 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded">{s.studentNo}</span>
                        <span className="text-sm font-bold text-slate-800">{s.firstName} {s.lastName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium mt-0.5 block">{s.department?.name || "Bölüm bilgisi yok"}</span>
                    </div>
                    <button onClick={() => openEnrollModal(s)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer active:scale-95">
                      <BookOpen size={13} /><span>Dersler</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXCEL KAYIT */}
      {method === "excel" && (
        <div className="space-y-5">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-700 font-medium flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>Excel/CSV dosyanızda <strong>Öğrenci No</strong> ve <strong>Ders Kodu</strong> sütunları bulunmalıdır. Şablonu indirerek kullanabilirsiniz.</span>
          </div>

          {/* Şablon İndirme */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-emerald-800">📄 Örnek Şablon</p>
              <p className="text-xs text-emerald-600 mt-0.5">Ders kayıt dosyası için CSV şablonunu indirin</p>
            </div>
            <button onClick={downloadTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer active:scale-95">
              <Download size={14} /><span>Şablonu İndir</span>
            </button>
          </div>

          {/* Dosya Yükleme */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">CSV / Excel Dosyası Seç</label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-[#7C3AED]/50 transition-colors cursor-pointer" onClick={() => document.getElementById("enrollment-file")?.click()}>
              <Upload size={28} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-500">{excelFile ? excelFile.name : "CSV veya Excel dosyası seçmek için tıklayın"}</p>
              <p className="text-xs text-slate-400 mt-1">Desteklenen format: .csv</p>
              <input id="enrollment-file" type="file" accept=".csv,.txt" className="hidden" onChange={handleExcelFile} />
            </div>
          </div>

          {/* Önizleme Tablosu */}
          {excelRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">{excelRows.length} Satır Bulundu</span>
                <button onClick={() => { setExcelFile(null); setExcelRows([]); setBulkResult(null); }}
                  className="text-xs text-rose-500 hover:text-rose-700 font-bold cursor-pointer">Temizle</button>
              </div>
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                      <th className="p-3 pl-4 text-left">#</th>
                      <th className="p-3 text-left">Öğrenci No</th>
                      <th className="p-3 text-left">Ders Kodu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {excelRows.slice(0, 20).map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="p-3 pl-4 text-slate-400 font-mono">{i + 1}</td>
                        <td className="p-3 font-bold text-[#7C3AED] font-mono">{row.studentNo}</td>
                        <td className="p-3 font-bold text-slate-700 font-mono">{row.courseCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {excelRows.length > 20 && <div className="p-3 text-center text-xs text-slate-400 font-semibold border-t border-slate-100">... ve {excelRows.length - 20} satır daha</div>}
              </div>

              {/* Bulk Result */}
              {bulkResult && (
                <div className={`rounded-xl p-4 border ${bulkResult.failed === 0 ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}>
                  <p className="font-bold text-sm text-slate-800 mb-2">Kayıt Sonucu</p>
                  <div className="flex gap-4 text-xs font-bold">
                    <span className="text-emerald-700">✅ Başarılı: {bulkResult.success}</span>
                    <span className="text-rose-700">❌ Başarısız: {bulkResult.failed}</span>
                  </div>
                  {bulkResult.errors.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {bulkResult.errors.map((e, i) => (
                        <div key={i} className="text-xs text-rose-700 bg-rose-50 rounded px-2 py-1">
                          <span className="font-mono font-bold">{e.studentNo} / {e.courseCode}:</span> {e.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button onClick={handleBulkSubmit} disabled={bulkSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 transition-all cursor-pointer text-sm">
                {bulkSubmitting ? <><RefreshCw size={16} className="animate-spin" /><span>İşleniyor...</span></> : <><Check size={16} /><span>{excelRows.length} Satırı Kaydet</span></>}
              </button>
            </div>
          )}
        </div>
      )}

      {/* DERS KAYIT MODAL */}
      {selectedStudent && (
        <Modal
          isOpen={enrollModalOpen}
          onClose={() => { setEnrollModalOpen(false); setSelectedStudent(null); setStudentCourses([]); }}
          badge="DERS KAYDI"
          title={`${selectedStudent.firstName} ${selectedStudent.lastName}`}
          subtitle={`${selectedStudent.studentNo} — ${selectedStudent.department?.name || "Bölüm bilgisi yok"}`}
          maxWidth="2xl"
          footer={
            <>
              <div className="flex items-center gap-4 text-xs font-bold">
                <span className="text-emerald-700 flex items-center gap-1"><CheckCircle2 size={12} /> Kayıtlı: {enrolledCount}</span>
                <span className="text-slate-500 flex items-center gap-1"><BookOpen size={12} /> Kayıtsız: {notEnrolledCount}</span>
              </div>
              <button onClick={() => { setEnrollModalOpen(false); setSelectedStudent(null); setStudentCourses([]); }}
                className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-4 py-2 rounded-lg font-bold shadow-sm transition-colors cursor-pointer text-xs">
                Kapat
              </button>
            </>
          }
        >
          {enrollSuccess && (
            <div className="mb-4 flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs text-emerald-700 font-bold">
              <Check size={14} />{enrollSuccess}
            </div>
          )}
          {loadingCourses ? (
            <div className="text-center py-12">
              <RefreshCw size={28} className="text-[#7C3AED] animate-spin mx-auto mb-2" />
              <p className="text-sm text-slate-500 font-semibold">Dersler yükleniyor...</p>
            </div>
          ) : studentCourses.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <BookOpen size={36} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-500">Bu bölüme ait aktif ders bulunamadı.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {studentCourses.map(course => (
                <div key={course.id} className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${course.isEnrolled ? "bg-emerald-50/60 border-emerald-100" : "bg-white border-slate-100 hover:bg-slate-50"}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded font-mono">{course.code}</span>
                      <span className="text-sm font-bold text-slate-800 truncate">{course.name}</span>
                      {course.isEnrolled && <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">✓ KAYITLI</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400 font-semibold">
                      {course.instructor && <span>{course.instructor.title} {course.instructor.firstName} {course.instructor.lastName}</span>}
                      <span>{course.term === "GUZ" ? "Güz" : course.term === "BAHAR" ? "Bahar" : "Yaz"} Dönemi</span>
                      {course.credit && <span>{course.credit} Kredi / {course.ects} AKTS</span>}
                    </div>
                    {course.isEnrolled && course.enrolledAt && (
                      <p className="text-[10px] text-emerald-600 mt-0.5 font-medium">
                        Kayıt: {new Date(course.enrolledAt).toLocaleDateString("tr-TR")}
                      </p>
                    )}
                  </div>
                  <div className="ml-3 shrink-0">
                    {course.isEnrolled ? (
                      <button onClick={() => requestUnenroll(course)} disabled={unenrollingId === course.id}
                        className="flex items-center gap-1 px-3 py-1.5 text-rose-600 hover:text-rose-800 border border-rose-200 hover:bg-rose-50 text-[10px] font-bold rounded-lg transition-all cursor-pointer disabled:opacity-50">
                        {unenrollingId === course.id ? <RefreshCw size={11} className="animate-spin" /> : <XCircle size={11} />}
                        <span>Kaydı Sil</span>
                      </button>
                    ) : (
                      <button onClick={() => handleEnroll(course.id)} disabled={enrollingId === course.id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[10px] font-bold rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 active:scale-95">
                        {enrollingId === course.id ? <RefreshCw size={11} className="animate-spin" /> : <PlusCircle size={11} />}
                        <span>Kayıt Et</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* UNENROLL CONFIRMATION MODAL */}
      {courseToUnenroll && (
        <Modal
          isOpen={unenrollConfirmOpen}
          onClose={() => { setUnenrollConfirmOpen(false); setCourseToUnenroll(null); }}
          badge="KAYIT SİLME ONAYI"
          title="Ders Kaydı İptali"
          maxWidth="md"
          footer={
            <div className="flex justify-end gap-3 w-full">
              <button
                type="button"
                onClick={() => { setUnenrollConfirmOpen(false); setCourseToUnenroll(null); }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleUnenroll(courseToUnenroll.id)}
                disabled={unenrollingId === courseToUnenroll.id}
                className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-rose-500/20 transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
              >
                {unenrollingId === courseToUnenroll.id ? (
                  <RefreshCw size={13} className="animate-spin" />
                ) : (
                  <XCircle size={13} />
                )}
                <span>Eminim, Kaydı Sil</span>
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100">
                <AlertCircle size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Ders kaydı siliniyor!</p>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">İşlem geri alınamaz</p>
              </div>
            </div>
            
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2 text-xs font-semibold text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Öğrenci:</span>
                <span className="text-slate-800 font-bold">{selectedStudent?.firstName} {selectedStudent?.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Öğrenci No:</span>
                <span className="text-slate-800 font-mono font-bold">{selectedStudent?.studentNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Silinecek Ders:</span>
                <span className="text-rose-600 font-bold">{courseToUnenroll.name} ({courseToUnenroll.code})</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 font-semibold leading-relaxed">
              Bu öğrencinin seçilen derse olan tüm katılım ve harf notu geçmişi silinecektir. Devam etmek istiyor musunuz?
            </p>
          </div>
        </Modal>
      )}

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
            <XCircle size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
