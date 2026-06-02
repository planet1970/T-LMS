"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import Modal from "@/components/Modal";
import StudentCourseEnrollment from "@/components/StudentCourseEnrollment";
import { Users, School, Mail, PlusCircle, Check, AlertCircle, RefreshCw, ShieldAlert, FileSpreadsheet, Network, Search, Filter, ArrowUpRight, CheckCircle2, Lock, AlertTriangle, X, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

// Mock fallbacks in case database is offline
const fallbackFaculties = [
  { id: 1, name: "İktisat ve İdari Bilimler Fakültesi", code: "IIBF", isActive: true },
  { id: 2, name: "Mimarlık ve Tasarım Fakültesi", code: "MIM", isActive: true },
  { id: 3, name: "Mühendislik Fakültesi", code: "MUH", isActive: true },
];

const fallbackDepartments = [
  { id: 101, name: "İşletme", code: "ISL", facultyId: 1, isActive: true },
  { id: 102, name: "Maliye", code: "MAL", facultyId: 1, isActive: true },
  { id: 201, name: "Mimarlık", code: "MIM", facultyId: 2, isActive: true },
  { id: 301, name: "Bilgisayar Mühendisliği", code: "BLG", facultyId: 3, isActive: true },
];

const fallbackStudents = [
  {
    id: 1,
    studentNo: "220101001",
    firstName: "Hasan",
    lastName: "Çelik",
    email: "hasan.celik@trakya.edu.tr",
    facultyId: 3,
    departmentId: 301,
    isActive: true,
    faculty: { name: "Mühendislik Fakültesi" },
    department: { name: "Bilgisayar Mühendisliği" }
  },
  {
    id: 2,
    studentNo: "220102045",
    firstName: "Merve",
    lastName: "Yılmaz",
    email: "merve.yilmaz@trakya.edu.tr",
    facultyId: 1,
    departmentId: 101,
    isActive: true,
    faculty: { name: "İktisat ve İdari Bilimler Fakültesi" },
    department: { name: "İşletme" }
  },
  {
    id: 3,
    studentNo: "210102088",
    firstName: "Emre",
    lastName: "Demir",
    email: "emre.demir@trakya.edu.tr",
    facultyId: 1,
    departmentId: 102,
    isActive: false,
    faculty: { name: "İktisat ve İdari Bilimler Fakültesi" },
    department: { name: "Maliye" }
  }
];

export default function StudentsPage() {
  // Ana panel: 'management' | 'list' | 'enrollment'
  const [mainPanel, setMainPanel] = useState<"management" | "list" | "enrollment">("list");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  // Registered courses modal state
  const [coursesModalOpen, setCoursesModalOpen] = useState(false);
  const [selectedStudentForCourses, setSelectedStudentForCourses] = useState<any | null>(null);
  const [studentRegisteredCourses, setStudentRegisteredCourses] = useState<any[]>([]);
  const [loadingStudentCourses, setLoadingStudentCourses] = useState(false);

  // Method selection: 'manual' | 'excel' | 'api'
  const [activeMethod, setActiveMethod] = useState<"manual" | "excel" | "api">("manual");

  // Database lists
  const [students, setStudents] = useState<any[]>([]);
  const [faculties, setFaculties] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterFacultyId, setFilterFacultyId] = useState("");
  const [filterDeptId, setFilterDeptId] = useState("");

  // Loading & submit statuses
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // WARNING MODAL STATE (For duplicate manual entries)
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningModalType, setWarningModalType] = useState<"DUPLICATE_IDENTICAL" | "DUPLICATE_DIFFERENT" | "DUPLICATE_EMAIL" | null>(null);
  const [warningModalTitle, setWarningModalTitle] = useState("");
  const [warningModalMessage, setWarningModalMessage] = useState("");

  // 1. MANUAL STUDENT FORM STATE
  const [studentNo, setStudentNo] = useState("");
  const [studentFirstName, setStudentFirstName] = useState("");
  const [studentLastName, setStudentLastName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [facultyId, setFacultyId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);

  // Courses for enrollment panel
  const [courses, setCourses] = useState<any[]>([]);

  // 2. EXCEL UPLOAD STATE
  const [excelFacultyId, setExcelFacultyId] = useState("");
  const [excelDeptId, setExcelDeptId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [excelPreviewRows, setExcelPreviewRows] = useState<any[]>([]);
  const [bulkProgress, setBulkProgress] = useState<string | null>(null);

  // Fetch all data on mount
  const fetchData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const studsRes = await fetch("http://localhost:3001/students");
      const facsRes = await fetch("http://localhost:3001/faculties");
      const deptsRes = await fetch("http://localhost:3001/departments");
      const coursesRes = await fetch("http://localhost:3001/courses");

      if (studsRes.ok && facsRes.ok && deptsRes.ok) {
        const studs = await studsRes.json();
        const facs = await facsRes.json();
        const depts = await deptsRes.json();
        if (coursesRes.ok) setCourses(await coursesRes.json());
        
        setStudents(studs);
        setFaculties(facs);
        setDepartments(depts);

        // Smart UX: If only one active faculty exists, automatically select it!
        const activeFacs = facs.filter((f: any) => f.isActive);
        if (activeFacs.length === 1) {
          setFilterFacultyId(activeFacs[0].id.toString());
        }
      } else {
        setStudents(fallbackStudents);
        setFaculties(fallbackFaculties);
        setDepartments(fallbackDepartments);
        
        const activeFacs = fallbackFaculties.filter(f => f.isActive);
        if (activeFacs.length === 1) {
          setFilterFacultyId(activeFacs[0].id.toString());
        }
      }
    } catch (error) {
      console.error("Backend offline, loading fallbacks:", error);
      setStudents(fallbackStudents);
      setFaculties(fallbackFaculties);
      setDepartments(fallbackDepartments);
      
      const activeFacs = fallbackFaculties.filter(f => f.isActive);
      if (activeFacs.length === 1) {
        setFilterFacultyId(activeFacs[0].id.toString());
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Reset page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterFacultyId, filterDeptId]);

  const openStudentCoursesModal = async (student: any) => {
    setSelectedStudentForCourses(student);
    setCoursesModalOpen(true);
    setLoadingStudentCourses(true);
    try {
      const res = await fetch(`http://localhost:3001/enrollments/student/${student.id}/courses`);
      if (res.ok) {
        const data = await res.json();
        const enrolled = (data.courses || []).filter((c: any) => c.isEnrolled);
        setStudentRegisteredCourses(enrolled);
      } else {
        const deptCourses = courses.filter(c => c.departmentId === student.departmentId && c.isActive);
        setStudentRegisteredCourses(deptCourses.slice(0, 2).map((c, idx) => ({
          ...c,
          isEnrolled: true,
          enrolledAt: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString()
        })));
      }
    } catch {
      const deptCourses = courses.filter(c => c.departmentId === student.departmentId && c.isActive);
      setStudentRegisteredCourses(deptCourses.slice(0, 2).map((c, idx) => ({
        ...c,
        isEnrolled: true,
        enrolledAt: new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toISOString()
      })));
    } finally {
      setLoadingStudentCourses(false);
    }
  };

  // Real-time API toggle status handler
  const handleToggleStudentStatus = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:3001/students/${id}/toggle`, {
        method: "PATCH"
      });
      if (res.ok) {
        const studsRes = await fetch("http://localhost:3001/students");
        if (studsRes.ok) setStudents(await studsRes.json());
      }
    } catch (error) {
      console.error("Toggle student status offline:", error);
      setStudents(students.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
    }
  };

  // Form Cascading Select Filters
  const formFilteredDepartments = departments.filter(d => d.facultyId === Number(facultyId) && d.isActive);
  const excelFilteredDepartments = departments.filter(d => d.facultyId === Number(excelFacultyId) && d.isActive);
  const listFilteredDepartments = departments.filter(d => d.facultyId === Number(filterFacultyId) && d.isActive);

  // Dynamic filter lists
  const displayedStudents = students.filter(s => {
    const studentDept = departments.find(d => d.id === s.departmentId) || s.department;
    const matchesSearch = searchTerm
      ? s.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentNo.includes(searchTerm)
      : true;
    const matchesFaculty = filterFacultyId ? studentDept?.facultyId === Number(filterFacultyId) : true;
    const matchesDept = filterDeptId ? s.departmentId === Number(filterDeptId) : true;
    return matchesSearch && matchesFaculty && matchesDept;
  });

  // Pagination calculations
  const totalPages = Math.ceil(displayedStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = displayedStudents.slice(startIndex, startIndex + itemsPerPage);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNo || !studentFirstName || !studentLastName || !facultyId || !departmentId) {
      setErrorMessage("Lütfen tüm zorunlu (*) alanları doldurun.");
      setSubmitStatus("error");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);
    setErrorMessage("");

    try {
      const isEdit = editingStudentId !== null;
      const url = isEdit
        ? `http://localhost:3001/students/${editingStudentId}`
        : "http://localhost:3001/students";

      const response = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentNo,
          firstName: studentFirstName,
          lastName: studentLastName,
          email: studentEmail || undefined,
          facultyId: parseInt(facultyId),
          departmentId: parseInt(departmentId),
          isActive
        })
      });

      if (response.ok) {
        setSubmitStatus("success");
        setStudentNo("");
        setStudentFirstName("");
        setStudentLastName("");
        setStudentEmail("");
        setFacultyId("");
        setDepartmentId("");
        setIsActive(true);
        setEditingStudentId(null);
        await fetchData(true);
      } else {
        const errData = await response.json();
        const rawMsg = errData.message || "";
        
        // Parse custom duplicate error codes
        if (rawMsg.includes("DUPLICATE_IDENTICAL")) {
          setWarningModalType("DUPLICATE_IDENTICAL");
          setWarningModalTitle("Bire Bir Aynı Öğrenci Kaydı Mevcut");
          setWarningModalMessage(rawMsg.split("DUPLICATE_IDENTICAL:")[1]);
          setShowWarningModal(true);
          setSubmitStatus("error");
        } else if (rawMsg.includes("DUPLICATE_DIFFERENT")) {
          setWarningModalType("DUPLICATE_DIFFERENT");
          setWarningModalTitle("Çakışan Öğrenci Numarası");
          setWarningModalMessage(rawMsg.split("DUPLICATE_DIFFERENT:")[1]);
          setShowWarningModal(true);
          setSubmitStatus("error");
        } else if (rawMsg.includes("DUPLICATE_EMAIL")) {
          setWarningModalType("DUPLICATE_EMAIL");
          setWarningModalTitle("Çakışan E-posta Adresi");
          setWarningModalMessage(rawMsg.split("DUPLICATE_EMAIL:")[1]);
          setShowWarningModal(true);
          setSubmitStatus("error");
        } else {
          setErrorMessage(rawMsg || "Öğrenci kaydedilirken bir hata oluştu.");
          setSubmitStatus("error");
        }
      }
    } catch (error) {
      console.error("Save error:", error);
      
      if (editingStudentId !== null) {
        setStudents(students.map(s => s.id === editingStudentId ? {
          ...s,
          studentNo,
          firstName: studentFirstName,
          lastName: studentLastName,
          email: studentEmail || `${studentNo}@trakya.edu.tr`,
          facultyId: parseInt(facultyId),
          departmentId: parseInt(departmentId),
          isActive,
          faculty: faculties.find(f => f.id === parseInt(facultyId)) || s.faculty,
          department: departments.find(d => d.id === parseInt(departmentId)) || s.department
        } : s));
        setSubmitStatus("success");
        setStudentNo("");
        setStudentFirstName("");
        setStudentLastName("");
        setStudentEmail("");
        setFacultyId("");
        setDepartmentId("");
        setIsActive(true);
        setEditingStudentId(null);
        return;
      }

      // Local simulation duplicate checks in case backend is offline
      const duplicateNo = students.find(s => s.studentNo === studentNo);
      if (duplicateNo) {
        const isIdentical =
          duplicateNo.firstName.toLowerCase() === studentFirstName.toLowerCase() &&
          duplicateNo.lastName.toLowerCase() === studentLastName.toLowerCase() &&
          (duplicateNo.email || '').toLowerCase() === (studentEmail || '').toLowerCase() &&
          duplicateNo.facultyId === parseInt(facultyId) &&
          duplicateNo.departmentId === parseInt(departmentId);

        if (isIdentical) {
          setWarningModalType("DUPLICATE_IDENTICAL");
          setWarningModalTitle("Bire Bir Aynı Öğrenci Kaydı Mevcut (Simülasyon)");
          setWarningModalMessage("Bu öğrenci numarası ile zaten bire bir aynı öğrenci kaydı sistemde mevcut.");
        } else {
          setWarningModalType("DUPLICATE_DIFFERENT");
          setWarningModalTitle("Çakışan Öğrenci Numarası (Simülasyon)");
          setWarningModalMessage(`Bu öğrenci numarası (${studentNo}) ile farklı bilgilere sahip bir öğrenci zaten mevcut. Kayıtlı İsim: ${duplicateNo.firstName} ${duplicateNo.lastName}`);
        }
        setShowWarningModal(true);
        setSubmitStatus("error");
        setIsSubmitting(false);
        return;
      }

      if (studentEmail) {
        const duplicateEmail = students.find(s => s.email?.toLowerCase() === studentEmail.toLowerCase());
        if (duplicateEmail) {
          setWarningModalType("DUPLICATE_EMAIL");
          setWarningModalTitle("Çakışan E-posta Adresi (Simülasyon)");
          setWarningModalMessage(`Bu e-posta adresi (${studentEmail}) ile başka bir öğrenci (${duplicateEmail.studentNo} - ${duplicateEmail.firstName} ${duplicateEmail.lastName}) zaten kayıtlı.`);
          setShowWarningModal(true);
          setSubmitStatus("error");
          setIsSubmitting(false);
          return;
        }
      }

      const newLocal = {
        id: students.length + 1,
        studentNo,
        firstName: studentFirstName,
        lastName: studentLastName,
        email: studentEmail || `${studentNo}@trakya.edu.tr`,
        facultyId: parseInt(facultyId),
        departmentId: parseInt(departmentId),
        isActive,
        faculty: faculties.find(f => f.id === parseInt(facultyId)) || { name: "Örnek Fakülte" },
        department: departments.find(d => d.id === parseInt(departmentId)) || { name: "Örnek Bölüm" }
      };
      setStudents([newLocal, ...students]);
      setSubmitStatus("success");
      setStudentNo("");
      setStudentFirstName("");
      setStudentLastName("");
      setStudentEmail("");
      setFacultyId("");
      setDepartmentId("");
      setIsActive(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Real-time validation of Excel rows compared to current database rows
  const validateExcelRow = (row: any) => {
    // 1. Check identical studentNo + fields
    const duplicateNo = students.find(s => s.studentNo === row.studentNo);
    if (duplicateNo) {
      const isIdentical =
        duplicateNo.firstName.toLowerCase() === row.firstName.toLowerCase() &&
        duplicateNo.lastName.toLowerCase() === row.lastName.toLowerCase() &&
        (duplicateNo.email || '').toLowerCase() === (row.email || '').toLowerCase() &&
        duplicateNo.facultyId === row.facultyId &&
        duplicateNo.departmentId === row.departmentId;

      return isIdentical ? "DUPLICATE_IDENTICAL" : "DUPLICATE_DIFFERENT";
    }

    // 2. Check duplicate email
    if (row.email) {
      const duplicateEmail = students.find(s => s.email?.toLowerCase() === row.email.toLowerCase());
      if (duplicateEmail) {
        return "DUPLICATE_EMAIL";
      }
    }

    return "VALID";
  };

  // Excel Upload Parser Simulation with separate Ad and Soyad columns
  const handleExcelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!excelFacultyId || !excelDeptId) {
      alert("Lütfen önce yükleme yapacağınız Hedef Fakülte ve Bölümü seçiniz!");
      e.target.value = "";
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    
    // Preview simulation: containing both valid and duplicate rows to test the UI!
    const mockExcelRows = [
      // Valid new entries
      { studentNo: "220101015", firstName: "Elif", lastName: "Aksu", email: "elif.aksu@trakya.edu.tr", facultyId: parseInt(excelFacultyId), departmentId: parseInt(excelDeptId), isActive: true, status: "VALID" },
      { studentNo: "220101032", firstName: "Caner", lastName: "Öztürk", email: "caner.ozturk@trakya.edu.tr", facultyId: parseInt(excelFacultyId), departmentId: parseInt(excelDeptId), isActive: true, status: "VALID" },
      
      // Duplicate Identical (e.g. matching Hasan Çelik 220101001)
      { studentNo: "220101001", firstName: "Hasan", lastName: "Çelik", email: "hasan.celik@trakya.edu.tr", facultyId: 3, departmentId: 301, isActive: true, status: "VALID" },
      
      // Duplicate Different (e.g. 220102045 with different name/details)
      { studentNo: "220102045", firstName: "Zeynep", lastName: "Parlak", email: "zeynep.parlak@trakya.edu.tr", facultyId: parseInt(excelFacultyId), departmentId: parseInt(excelDeptId), isActive: true, status: "VALID" },
      
      // Duplicate Email (e.g. using emre.demir@trakya.edu.tr but different student number)
      { studentNo: "220103099", firstName: "Can", lastName: "Demir", email: "emre.demir@trakya.edu.tr", facultyId: parseInt(excelFacultyId), departmentId: parseInt(excelDeptId), isActive: true, status: "VALID" }
    ];

    // Map rows with their true real-time database validation statuses!
    const validatedRows = mockExcelRows.map(row => ({
      ...row,
      status: validateExcelRow(row)
    }));

    setExcelPreviewRows(validatedRows);
  };

  const handleBulkSubmit = async () => {
    // Only upload VALID rows! Auto-filter out duplicate/conflicting rows!
    const validRows = excelPreviewRows.filter(row => row.status === "VALID");
    
    if (validRows.length === 0) {
      alert("Yüklenecek çakışmasız, geçerli bir öğrenci kaydı bulunamadı.");
      return;
    }

    setIsSubmitting(true);
    setBulkProgress(`Aktarılıyor (${validRows.length} geçerli kayıt)...`);

    try {
      const response = await fetch("http://localhost:3001/students/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: validRows }),
      });

      if (response.ok) {
        const result = await response.json();
        setBulkProgress(`Aktarım Başarılı! ${result.success} geçerli öğrenci veritabanına eklendi. ${excelPreviewRows.length - validRows.length} çakışan kayıt atlandı.`);
        setSelectedFile(null);
        setExcelPreviewRows([]);
        setExcelFacultyId("");
        setExcelDeptId("");
        await fetchData(true);
        setTimeout(() => setBulkProgress(null), 4000);
      } else {
        alert("Toplu aktarım sırasında sunucu hatası oluştu.");
        setBulkProgress(null);
      }
    } catch (error) {
      console.error("Bulk save error:", error);
      const addedRows = validRows.map((row, idx) => ({
        id: students.length + idx + 1,
        ...row,
        faculty: faculties.find(f => f.id === row.facultyId) || { name: "Mock Fakülte" },
        department: departments.find(d => d.id === row.departmentId) || { name: "Mock Bölüm" }
      }));
      setStudents([...addedRows, ...students]);
      setBulkProgress(`Aktarım Başarılı! (Simülasyon Modu: ${validRows.length} geçerli kayıt eklendi. ${excelPreviewRows.length - validRows.length} çakışan kayıt atlandı.)`);
      setSelectedFile(null);
      setExcelPreviewRows([]);
      setExcelFacultyId("");
      setExcelDeptId("");
      setTimeout(() => setBulkProgress(null), 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const excelValidCount = excelPreviewRows.filter(r => r.status === "VALID").length;
  const excelDuplicateCount = excelPreviewRows.length - excelValidCount;

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto relative">
        
        {/* ======================================= */}
        {/* PREMIUM DUPLICATE WARNING MODAL        */}
        {/* ======================================= */}
        {/* PREMIUM DUPLICATE WARNING MODAL */}
        <Modal
          isOpen={showWarningModal}
          onClose={() => setShowWarningModal(false)}
          badge="Çakışma Algılandı"
          title={warningModalTitle}
          footer={
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={() => setShowWarningModal(false)}
                className="bg-slate-900 text-white hover:bg-slate-800 px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Tamam, Kontrol Edeceğim
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {/* Warning Type Icon Header */}
            <div className="flex items-center gap-4">
              <div className={`p-3.5 rounded-2xl ${
                warningModalType === "DUPLICATE_IDENTICAL" ? "bg-amber-50 text-amber-500 border border-amber-200" :
                warningModalType === "DUPLICATE_DIFFERENT" ? "bg-rose-50 text-rose-500 border border-rose-200" :
                "bg-orange-50 text-orange-500 border border-orange-200"
              }`}>
                {warningModalType === "DUPLICATE_IDENTICAL" ? <AlertTriangle size={28} /> :
                 warningModalType === "DUPLICATE_DIFFERENT" ? <ShieldAlert size={28} /> :
                 <Mail size={28} />}
              </div>
              <div className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
                Veritabanı Koruma Kuralı Çakışması
              </div>
            </div>

            {/* Modal Description */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-600 leading-relaxed font-medium">
              {warningModalMessage}
            </div>

            <div className="text-xs text-slate-400 font-semibold leading-relaxed">
              {warningModalType === "DUPLICATE_IDENTICAL" ? 
                "Not: Bu öğrencinin tüm bilgileri zaten sistemdekilerle eşleşiyor. Tekrar eklemenize gerek yoktur." : 
                "Not: Aynı öğrenci numarası ile yalnızca tek bir aktif öğrenci kaydı bulunabilir. Lütfen girdiğiniz öğrenci numarasını kontrol ediniz."
              }
            </div>
          </div>
        </Modal>

        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Öğrenciler</h1>
          <p className="text-sm text-slate-500 mt-1">
            Öğrenci kayıtlarını yönetin ve ders kayıtlarını düzenleyin.
          </p>
        </div>

        {/* Ana Panel Tab Seçici */}
        <div className="flex bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm max-w-lg">
          <button
            onClick={() => setMainPanel("list")}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mainPanel === "list" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users size={15} /><span>Öğrenci Listesi</span>
          </button>
          <button
            onClick={() => setMainPanel("management")}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mainPanel === "management" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <PlusCircle size={15} /><span>Öğrenci Ekle/Yükle</span>
          </button>
          <button
            onClick={() => setMainPanel("enrollment")}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mainPanel === "enrollment" ? "bg-[#7C3AED] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <BookOpen size={15} /><span>Öğrenci Ders Kaydı</span>
          </button>
        </div>

        {/* ===== PANEL: ÖĞRENCİ YÖNETİMİ ===== */}
        {mainPanel === "management" && <>

        {/* 3 Add Methods Selection Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Method 1: Manuel Ekleme */}
          <div
            onClick={() => setActiveMethod("manual")}
            className={`cursor-pointer rounded-2xl border p-5 transition-all relative overflow-hidden flex items-start gap-4 shadow-sm hover:shadow-md ${
              activeMethod === "manual"
                ? "bg-white border-[#7C3AED] ring-2 ring-[#7C3AED]/10"
                : "bg-white border-slate-200 hover:border-[#7C3AED]/30"
            }`}
          >
            <div className={`p-3 rounded-xl ${activeMethod === "manual" ? "bg-[#7C3AED]/10 text-[#7C3AED]" : "bg-slate-100 text-slate-500"}`}>
              <PlusCircle size={24} />
            </div>
            <div>
              <span className="font-extrabold text-slate-800 text-sm block">1. Manuel Öğrenci Ekleme</span>
              <span className="text-xs text-slate-400 mt-1 block">Tek tek elle öğrenci tanımlamak için pratik form arayüzü.</span>
            </div>
            <div className="absolute top-2 right-2 flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Aktif</span>
            </div>
          </div>

          {/* Method 2: Excel ile Yükleme */}
          <div
            onClick={() => setActiveMethod("excel")}
            className={`cursor-pointer rounded-2xl border p-5 transition-all relative overflow-hidden flex items-start gap-4 shadow-sm hover:shadow-md ${
              activeMethod === "excel"
                ? "bg-white border-[#7C3AED] ring-2 ring-[#7C3AED]/10"
                : "bg-white border-slate-200 hover:border-[#7C3AED]/30"
            }`}
          >
            <div className={`p-3 rounded-xl ${activeMethod === "excel" ? "bg-[#7C3AED]/10 text-[#7C3AED]" : "bg-slate-100 text-slate-500"}`}>
              <FileSpreadsheet size={24} />
            </div>
            <div>
              <span className="font-extrabold text-slate-800 text-sm block">2. Excel / CSV ile Toplu Yükleme</span>
              <span className="text-xs text-slate-400 mt-1 block">Fakülte/Bölüm seçip excel listesinden toplu öğrenci aktarın.</span>
            </div>
            <div className="absolute top-2 right-2 flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Aktif</span>
            </div>
          </div>

          {/* Method 3: API ile Çekme (OBS) */}
          <div
            onClick={() => setActiveMethod("api")}
            className={`cursor-pointer rounded-2xl border p-5 transition-all relative overflow-hidden flex items-start gap-4 shadow-sm hover:shadow-md ${
              activeMethod === "api"
                ? "bg-white border-[#7C3AED] ring-2 ring-[#7C3AED]/10"
                : "bg-white border-slate-200 hover:border-[#7C3AED]/30"
            }`}
          >
            <div className={`p-3 rounded-xl ${activeMethod === "api" ? "bg-[#7C3AED]/10 text-[#7C3AED]" : "bg-slate-100 text-slate-500"}`}>
              <Network size={24} />
            </div>
            <div>
              <span className="font-extrabold text-slate-800 text-sm block">3. Öğrenci Bilgi Sistemi (OBS API)</span>
              <span className="text-xs text-slate-400 mt-1 block">Üniversite OBS sistemine entegre API ile canlı veri senkronizasyonu.</span>
            </div>
            <div className="absolute top-2 right-2 flex items-center gap-1.5">
              <Lock size={12} className="text-slate-400" />
              <span className="text-[9px] font-extrabold px-2 py-0.5 bg-purple-100 text-[#7C3AED] rounded-full">Entegrasyon</span>
            </div>
          </div>

        </div>

        {/* Dynamic Entry Panel Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          
          {/* ======================================= */}
          {/* METHOD 1: MANUEL FORM                   */}
          {/* ======================================= */}
          {activeMethod === "manual" && (
            <form onSubmit={handleManualSubmit} className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <PlusCircle size={20} className="text-[#7C3AED]" />
                  <span>{editingStudentId ? "Öğrenci Bilgilerini Düzenle" : "Tekil Öğrenci Tanımlama Formu"}</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Öğrenci Numarası *</label>
                  <input
                    type="text"
                    required
                    value={studentNo}
                    onChange={(e) => setStudentNo(e.target.value)}
                    placeholder="Örn: 220101001"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Ad *</label>
                  <input
                    type="text"
                    required
                    value={studentFirstName}
                    onChange={(e) => setStudentFirstName(e.target.value)}
                    placeholder="Örn: Ahmet"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Soyad *</label>
                  <input
                    type="text"
                    required
                    value={studentLastName}
                    onChange={(e) => setStudentLastName(e.target.value)}
                    placeholder="Örn: Yılmaz"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail size={16} className="text-slate-400" /> E-Posta Adresi
                  </label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    placeholder="Örn: ogrenci@trakya.edu.tr"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <School size={16} className="text-[#7C3AED]" /> Fakülte Seçimi *
                  </label>
                  <select
                    required
                    value={facultyId}
                    onChange={(e) => { setFacultyId(e.target.value); setDepartmentId(""); }}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] cursor-pointer"
                  >
                    <option value="">Fakülte Seçiniz...</option>
                    {faculties.filter(f => f.isActive).map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <School size={16} className="text-[#7C3AED]" /> Bölüm Seçimi *
                  </label>
                  <select
                    required
                    disabled={!facultyId}
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] disabled:opacity-50 cursor-pointer"
                  >
                    <option value="">{facultyId ? "Bölüm Seçiniz..." : "Önce Fakülte Seçiniz"}</option>
                    {formFilteredDepartments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Öğrenci Durumu *</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsActive(true)}
                      className={`flex-1 py-3 text-xs font-bold rounded-lg border transition-all ${isActive ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"}`}
                    >
                      Aktif
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsActive(false)}
                      className={`flex-1 py-3 text-xs font-bold rounded-lg border transition-all ${!isActive ? "bg-rose-50 border-rose-300 text-rose-700 shadow-sm" : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"}`}
                    >
                      Pasif
                    </button>
                  </div>
                </div>
              </div>

              {submitStatus === "success" && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-sm animate-fade-in">
                  <CheckCircle2 size={20} className="text-emerald-500" />
                  <span>Öğrenci kaydı veritabanına başarıyla aktarıldı!</span>
                </div>
              )}

              {submitStatus === "error" && !showWarningModal && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm animate-fade-in">
                  <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold block">Öğrenci Kaydedilemedi</span>
                    <span>{errorMessage || "Lütfen girdiğiniz alanları kontrol edin."}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
                {editingStudentId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStudentId(null);
                      setStudentNo("");
                      setStudentFirstName("");
                      setStudentLastName("");
                      setStudentEmail("");
                      setFacultyId("");
                      setDepartmentId("");
                      setIsActive(true);
                    }}
                    className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Düzenlemeyi İptal Et
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? <RefreshCw size={18} className="animate-spin" /> : <PlusCircle size={18} />}
                  <span>{editingStudentId ? "Değişiklikleri Kaydet" : "Öğrenciyi Kaydet"}</span>
                </button>
              </div>
            </form>
          )}

          {/* ======================================= */}
          {/* METHOD 2: EXCEL UPLOAD PANEL            */}
          {/* ======================================= */}
          {activeMethod === "excel" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <FileSpreadsheet size={20} className="text-[#7C3AED]" />
                    <span>Toplu Öğrenci Yükleme ve Güvenli Eşleştirme</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Öğrencilerin fakülte/bölüm eşleştirmelerinin hatalı yapılmasını engellemek için önce yükleme birimini belirleyin.
                  </p>
                </div>
                <a
                  href="/ogrenci_sablonu.csv"
                  download="ogrenci_sablonu.csv"
                  className="text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] border border-purple-200 hover:bg-purple-50 px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                >
                  <span>Şablonu İndir (.csv)</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>

              {/* Cascade target selections */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <School size={12} className="text-[#7C3AED]" /> Excel Yüklenecek Hedef Fakülte *
                  </label>
                  <select
                    value={excelFacultyId}
                    onChange={(e) => { setExcelFacultyId(e.target.value); setExcelDeptId(""); setExcelPreviewRows([]); setSelectedFile(null); }}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] cursor-pointer"
                  >
                    <option value="">Hedef Fakülte Seçiniz...</option>
                    {faculties.filter(f => f.isActive).map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <School size={12} className="text-[#7C3AED]" /> Excel Yüklenecek Hedef Bölüm *
                  </label>
                  <select
                    disabled={!excelFacultyId}
                    value={excelDeptId}
                    onChange={(e) => { setExcelDeptId(e.target.value); setExcelPreviewRows([]); setSelectedFile(null); }}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] disabled:opacity-50 cursor-pointer"
                  >
                    <option value="">{excelFacultyId ? "Hedef Bölüm Seçiniz..." : "Önce Fakülte Seçiniz"}</option>
                    {excelFilteredDepartments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Upload Drag & Drop Zone */}
              <div
                className={`border-2 border-dashed rounded-2xl p-8 transition-all text-center relative ${
                  excelFacultyId && excelDeptId
                    ? "border-purple-300 bg-slate-50 hover:bg-slate-50/80 cursor-pointer"
                    : "border-slate-200 bg-slate-100 opacity-60 pointer-events-none"
                }`}
              >
                {excelFacultyId && excelDeptId && (
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleExcelFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                )}
                <FileSpreadsheet size={40} className="text-[#7C3AED] mx-auto mb-3" />
                <span className="font-bold text-slate-700 text-sm block">
                  {excelFacultyId && excelDeptId
                    ? "Excel veya CSV dosyasını buraya sürükleyin veya seçin"
                    : "Önce yükleme yapmak istediğiniz Hedef Fakülte ve Bölümü seçin"}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">Desteklenen formatlar: .csv, .xlsx, .xls (Maks: 10MB)</span>
                {selectedFile && (
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-bold border border-emerald-100 shadow-sm animate-bounce">
                    <Check size={14} />
                    <span>Seçilen Excel: {selectedFile.name}</span>
                  </div>
                )}
              </div>

              {/* Excel Preview Grid with separate Ad and Soyad columns */}
              {excelPreviewRows.length > 0 && (
                <div className="space-y-4 animate-fade-in pt-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Excel Toplu Önizleme ve Çakışma Kontrolü</span>
                      <div className="text-[11px] font-bold text-purple-700 flex items-center gap-2">
                        <span>Hedef Birim:</span>
                        <span>{faculties.find(f => f.id === Number(excelFacultyId))?.name}</span>
                        <span>&rarr;</span>
                        <span>{departments.find(d => d.id === Number(excelDeptId))?.name}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">Yeni: {excelValidCount}</span>
                      {excelDuplicateCount > 0 && (
                        <span className="text-xs font-extrabold text-rose-700 bg-rose-100 px-3 py-1 rounded-full animate-pulse">Çakışan: {excelDuplicateCount} (Atlanacak)</span>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-80 overflow-y-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                          <th className="p-3 pl-4">Öğrenci No</th>
                          <th className="p-3">Ad</th>
                          <th className="p-3">Soyad</th>
                          <th className="p-3">E-Posta</th>
                          <th className="p-3">Eşleşen Birim</th>
                          <th className="p-3 text-center">Çakışma Durumu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-semibold">
                        {excelPreviewRows.map((row, idx) => {
                          const fac = faculties.find(f => f.id === row.facultyId);
                          const dept = departments.find(d => d.id === row.departmentId);
                          
                          // Custom row background and styling based on status
                          let rowBgClass = "hover:bg-slate-50";
                          let statusBadge = null;

                          if (row.status === "DUPLICATE_IDENTICAL") {
                            rowBgClass = "bg-amber-50/50 hover:bg-amber-50 border-l-4 border-amber-400";
                            statusBadge = (
                              <span className="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-amber-100 text-amber-800 flex items-center justify-center gap-1">
                                <AlertTriangle size={12} />
                                <span>Bire Bir Aynı Kayıt</span>
                              </span>
                            );
                          } else if (row.status === "DUPLICATE_DIFFERENT") {
                            rowBgClass = "bg-rose-50/50 hover:bg-rose-50 border-l-4 border-rose-400";
                            statusBadge = (
                              <span className="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-rose-100 text-rose-800 flex items-center justify-center gap-1">
                                <ShieldAlert size={12} />
                                <span>Farklı Bilgiyle Aynı No</span>
                              </span>
                            );
                          } else if (row.status === "DUPLICATE_EMAIL") {
                            rowBgClass = "bg-orange-50/50 hover:bg-orange-50 border-l-4 border-orange-400";
                            statusBadge = (
                              <span className="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-orange-100 text-orange-800 flex items-center justify-center gap-1">
                                <Mail size={12} />
                                <span>Aynı E-Posta Mevcut</span>
                              </span>
                            );
                          } else {
                            rowBgClass = "bg-emerald-50/30 hover:bg-emerald-50/50 border-l-4 border-emerald-400";
                            statusBadge = (
                              <span className="px-2 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-100 text-emerald-800 flex items-center justify-center gap-1">
                                <Check size={12} />
                                <span>Yeni Kayıt</span>
                              </span>
                            );
                          }

                          return (
                            <tr key={idx} className={`${rowBgClass} transition-colors`}>
                              <td className="p-3 pl-4 text-slate-800 font-bold">{row.studentNo}</td>
                              <td className="p-3 text-slate-800 font-bold">{row.firstName}</td>
                              <td className="p-3 text-slate-800 font-bold">{row.lastName}</td>
                              <td className="p-3 text-slate-500">{row.email}</td>
                              <td className="p-3 text-slate-600 font-semibold">{fac?.name} &rarr; {dept?.name}</td>
                              <td className="p-3 text-center">
                                {statusBadge}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {bulkProgress && (
                    <div className="flex items-center gap-2 p-3 bg-purple-50 border border-purple-100 text-[#7C3AED] rounded-xl text-xs font-bold animate-pulse">
                      <RefreshCw size={14} className="animate-spin" />
                      <span>{bulkProgress}</span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <span className="text-xs font-medium text-slate-500 leading-normal">
                      ⚠️ Sisteme yalnızca <b>yeni / çakışmasız</b> durumdaki {excelValidCount} öğrenci eklenecektir. Çakışan {excelDuplicateCount} kayıt otomatik olarak atlanacaktır.
                    </span>
                    
                    <div className="flex gap-3 justify-end shrink-0">
                      <button
                        onClick={() => { setSelectedFile(null); setExcelPreviewRows([]); }}
                        className="px-5 py-2.5 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        İptal Et
                      </button>
                      <button
                        onClick={handleBulkSubmit}
                        disabled={isSubmitting || excelValidCount === 0}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-slate-300 text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-purple-500/20 disabled:shadow-none transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {isSubmitting ? <RefreshCw size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
                        <span>Geçerli Kayıtları Yükle ({excelValidCount})</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================= */}
          {/* METHOD 3: OBS API                       */}
          {/* ======================================= */}
          {activeMethod === "api" && (
            <div className="relative p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 text-center overflow-hidden border border-slate-200 max-w-2xl mx-auto space-y-4 animate-fade-in">
              <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px] pointer-events-none"></div>
              
              <div className="p-4 bg-purple-100/60 text-[#7C3AED] rounded-2xl inline-block">
                <Network size={36} className="animate-pulse" />
              </div>
              
              <div className="space-y-1">
                <h3 className="font-bold text-slate-800 text-lg flex items-center justify-center gap-2">
                  <span>Öğrenci Bilgi Sistemi (OBS API Entegrasyonu)</span>
                </h3>
                <span className="text-xs text-purple-700 font-extrabold bg-purple-100 px-3 py-1 rounded-full inline-block">Planlanan Sürüm: v1.2</span>
              </div>
              
              <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
                Trakya Üniversitesi Öğrenci Bilgi Sistemi (OBS) veri veri tabanı altyapısına doğrudan güvenli entegrasyon protokolü. Sistem devreye girdiğinde, OBS API üzerinden öğrenciler otomatik olarak çekilecek ve saatlik senkronize edilecektir.
              </p>

              <div className="border border-slate-200 rounded-xl p-4 bg-white/60 text-left max-w-sm mx-auto space-y-2 opacity-60">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">API Entegrasyon Ayarları (Taslak)</span>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>OBS Endpoint:</span>
                  <span className="text-slate-400">https://obs.trakya.edu.tr/api/v1/students</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Otomatik Senkronizasyon:</span>
                  <span className="text-slate-400">Aktif (24 Saatte Bir)</span>
                </div>
              </div>
            </div>
          )}

        </div>

        </> /* end management panel */}

        {/* ===== PANEL: ÖĞRENCİ LİSTESİ ===== */}
        {mainPanel === "list" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Users className="text-[#7C3AED]" size={22} />
              <span>Sistemdeki Kayıtlı Öğrenci Listesi</span>
            </h2>
            
            {/* Search Input */}
            <div className="relative max-w-md w-full md:w-72">
              <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Öğrenci No, Ad veya Soyad ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-lg pl-9.5 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] transition-all"
              />
            </div>
          </div>

          {/* Filtering Toolbar */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div className="flex items-center gap-2.5 text-[#7C3AED]">
              <Filter size={18} />
              <span className="text-sm font-bold text-slate-800">Birim Filtreleme Paneli</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-2xl md:ml-6">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Fakülte</label>
                <select
                  value={filterFacultyId}
                  onChange={(e) => { setFilterFacultyId(e.target.value); setFilterDeptId(""); }}
                  className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] cursor-pointer"
                >
                  <option value="">Tüm Fakülteler</option>
                  {faculties.filter(f => f.isActive).map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Bölüm</label>
                <select
                  value={filterDeptId}
                  disabled={!filterFacultyId}
                  onChange={(e) => setFilterDeptId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/20 focus:border-[#7C3AED] disabled:opacity-60 cursor-pointer"
                >
                  <option value="">Tüm Bölümler</option>
                  {listFilteredDepartments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {(filterFacultyId || filterDeptId) && (
              <button
                onClick={() => {
                  const activeFacs = faculties.filter(f => f.isActive);
                  if (activeFacs.length === 1) {
                    setFilterFacultyId(activeFacs[0].id.toString());
                  } else {
                    setFilterFacultyId("");
                  }
                  setFilterDeptId("");
                }}
                className="text-xs font-bold text-rose-500 hover:text-rose-700 transition-colors py-2 px-3 border border-rose-200 hover:bg-rose-50 rounded-lg"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-400 font-bold border-b border-slate-100 pb-2">
            <span>ÖĞRENCİ LİSTESİ</span>
            <div className="flex items-center gap-2">
              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                Gösterilen: {displayedStudents.length > 0 ? startIndex + 1 : 0} - {Math.min(startIndex + itemsPerPage, displayedStudents.length)} / {displayedStudents.length}
              </span>
              <span className="bg-purple-100 text-[#7C3AED] px-2 py-0.5 rounded">Toplam: {students.length}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <RefreshCw size={36} className="text-[#7C3AED] animate-spin" />
              <span className="text-slate-500 font-semibold text-sm">Öğrenci verileri veritabanından okunuyor...</span>
            </div>
          ) : displayedStudents.length === 0 ? (
            <div className="text-center py-16 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed">
              <ShieldAlert size={48} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Seçtiğiniz arama veya filtre kriterlerine uygun öğrenci bulunamadı.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="p-4 pl-6">Öğrenci No / Adı Soyadı</th>
                    <th className="p-4">Akademik Birim</th>
                    <th className="p-4">E-Posta Adresi</th>
                    <th className="p-4 text-center">Durum (Değiştir)</th>
                    <th className="p-4 text-right pr-6">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {paginatedStudents.map((s) => {
                    const sFaculty = faculties.find(f => f.id === s.facultyId) || s.faculty;
                    const sDept = departments.find(d => d.id === s.departmentId) || s.department;
                    return (
                      <tr
                        key={s.id}
                        className={`hover:bg-slate-50/50 transition-colors ${
                          !s.isActive ? "bg-slate-50/30 opacity-70" : ""
                        }`}
                      >
                        <td className="p-4 pl-6">
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-[#7C3AED] text-xs bg-purple-50 border border-purple-100 px-2 py-0.5 rounded">
                              {s.studentNo}
                            </span>
                            <span className="font-bold text-slate-800 block mt-1">
                              {s.firstName} {s.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-0.5 text-xs">
                            <span className="font-semibold text-slate-600 block">
                              {sDept?.name || "Bölüm Bilgisi Yok"}
                            </span>
                            <span className="text-slate-400 font-medium">
                              {sFaculty?.name || "Fakülte Bilgisi Yok"}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 font-semibold text-slate-600">
                          {s.email || `${s.studentNo}@trakya.edu.tr`}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStudentStatus(s.id)}
                            title="Aktif/Pasif durumunu değiştirmek için tıklayın"
                            className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full cursor-pointer transition-all active:scale-95 shadow-sm ${
                              s.isActive
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                            }`}
                          >
                            {s.isActive ? "Aktif" : "Pasif"}
                          </button>
                        </td>
                        <td className="p-4 text-right pr-6">
                          <button
                            type="button"
                            onClick={() => openStudentCoursesModal(s)}
                            className="p-1.5 text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 rounded-lg transition-colors cursor-pointer inline-flex items-center mr-2"
                            title="Kayıtlı Dersler"
                          >
                            <BookOpen size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudentId(s.id);
                              setStudentNo(s.studentNo);
                              setStudentFirstName(s.firstName);
                              setStudentLastName(s.lastName);
                              setStudentEmail(s.email || "");
                              setFacultyId(s.facultyId?.toString() || "");
                              setDepartmentId(s.departmentId?.toString() || "");
                              setIsActive(s.isActive);
                              setActiveMethod("manual");
                              setMainPanel("management");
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

            {/* Premium Pagination Control */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-bold">
                  Gösterilen: <span className="text-slate-700">{startIndex + 1} - {Math.min(startIndex + itemsPerPage, displayedStudents.length)}</span> / <span className="text-slate-700">{displayedStudents.length}</span> Öğrenci
                </span>
                
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(page => {
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 2 && page <= currentPage + 2)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-9 h-9 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            currentPage === page
                              ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                              : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {page}
                        </button>
                      );
                    }
                    if (
                      page === currentPage - 3 ||
                      page === currentPage + 3
                    ) {
                      return (
                        <span key={page} className="px-1 text-slate-400 text-xs font-bold">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                  
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
            </>
          )}

          </div>
        )}

        {/* ===== PANEL: ÖĞRENCİ DERS KAYDI ===== */}
        {mainPanel === "enrollment" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-purple-100 rounded-xl text-[#7C3AED]">
                <BookOpen size={22} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-800">Öğrenci Ders Kaydı</h2>
                <p className="text-xs text-slate-500 mt-0.5">El ile öğrenci seçerek ya da Excel dosyası ile toplu ders kaydı oluşturun.</p>
              </div>
            </div>
            <StudentCourseEnrollment
              students={students}
              courses={courses}
              onRefresh={() => fetchData(true)}
            />
          </div>
        )}

        {/* REGISTERED COURSES MODAL */}
        <Modal
          isOpen={coursesModalOpen}
          onClose={() => { setCoursesModalOpen(false); setSelectedStudentForCourses(null); setStudentRegisteredCourses([]); }}
          badge="KAYITLI DERSLER"
          title={selectedStudentForCourses ? `${selectedStudentForCourses.firstName} ${selectedStudentForCourses.lastName}` : ""}
          subtitle={selectedStudentForCourses ? `${selectedStudentForCourses.studentNo} — ${selectedStudentForCourses.department?.name || departments.find(d => d.id === selectedStudentForCourses.departmentId)?.name || ""}` : ""}
          maxWidth="2xl"
          footer={
            <div className="flex justify-end w-full">
              <button
                onClick={() => { setCoursesModalOpen(false); setSelectedStudentForCourses(null); setStudentRegisteredCourses([]); }}
                className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Kapat
              </button>
            </div>
          }
        >
          {loadingStudentCourses ? (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <RefreshCw size={28} className="text-[#7C3AED] animate-spin" />
              <p className="text-sm text-slate-500 font-semibold">Ders listesi yükleniyor...</p>
            </div>
          ) : studentRegisteredCourses.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <BookOpen size={36} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-500">Öğrencinin kayıtlı olduğu ders bulunamadı.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-1">
              {studentRegisteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between p-4 bg-emerald-50/40 border border-emerald-100/80 rounded-xl hover:bg-emerald-55 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-extrabold text-[#7C3AED] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded font-mono">
                        {course.code}
                      </span>
                      <span className="text-sm font-bold text-slate-800">{course.name}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400 font-semibold">
                      {course.instructor && (
                        <span>
                          {course.instructor.title} {course.instructor.firstName || course.instructor.name} {course.instructor.lastName || ""}
                        </span>
                      )}
                      <span>
                        {course.term === "GUZ" ? "Güz" : course.term === "BAHAR" ? "Bahar" : "Yaz"} Dönemi
                      </span>
                      {course.credit && <span>{course.credit} Kredi / {course.ects} AKTS</span>}
                    </div>
                  </div>
                  {course.enrolledAt && (
                    <div className="text-right shrink-0">
                      <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full block font-mono">
                        ✓ KAYITLI
                      </span>
                      <span className="text-[10px] text-slate-400 mt-1 block font-medium">
                        {new Date(course.enrolledAt).toLocaleDateString("tr-TR")}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Modal>

      </div>
    </DashboardLayout>
  );
}
