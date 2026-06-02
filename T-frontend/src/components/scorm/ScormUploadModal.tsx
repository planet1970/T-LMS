"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  Upload, 
  Search, 
  RefreshCw, 
  FileArchive, 
  Check, 
  AlertCircle,
  FolderOpen
} from "lucide-react";

interface ScormUploadModalProps {
  courseId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPackage: any) => void;
  existingPackages: any[];
}

export default function ScormUploadModal({ 
  courseId, 
  isOpen, 
  onClose, 
  onSuccess,
  existingPackages 
}: ScormUploadModalProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "library">("upload");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  
  // Upload states
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Library states
  const [library, setLibrary] = useState<any[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLibraryPkg, setSelectedLibraryPkg] = useState<any | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName("");
      setDescription("");
      setFile(null);
      setErrorMsg("");
      setSelectedLibraryPkg(null);
      if (activeTab === "library") {
        fetchLibrary();
      }
    }
  }, [isOpen, activeTab]);

  const fetchLibrary = async () => {
    setLoadingLibrary(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/scorm/library");
      if (res.ok) {
        const data = await res.json();
        // Aynı dersteki paketleri ve mevcut eklenmiş olan paketleri filtrele
        const filtered = data.filter((pkg: any) => 
          pkg.courseId !== courseId && 
          !existingPackages.some((ep) => ep.id === pkg.id)
        );
        setLibrary(filtered);
      } else {
        setErrorMsg("Kütüphane listesi yüklenemedi.");
      }
    } catch (err) {
      setErrorMsg("Kütüphane yüklenirken bağlantı hatası oluştu.");
    } finally {
      setLoadingLibrary(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".zip")) {
      setErrorMsg("Yalnızca .zip formatındaki SCORM paketleri yüklenebilir.");
      setFile(null);
      return;
    }

    // 50MB
    if (selectedFile.size > 50 * 1024 * 1024) {
      setErrorMsg("Dosya boyutu 50MB limitini aşamaz.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setErrorMsg("");
    if (!name) {
      setName(selectedFile.name.replace(/\.zip$/i, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (activeTab === "upload") {
      if (!file) {
        setErrorMsg("Lütfen yüklenecek ZIP dosyasını seçin.");
        return;
      }

      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("name", name);
      formData.append("description", description);
      formData.append("file", file);

      try {
        const res = await fetch("/api/scorm/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.success) {
          onSuccess(data.package);
          onClose();
        } else {
          setErrorMsg(data.message || "Yükleme sırasında bir hata oluştu.");
        }
      } catch (err) {
        setErrorMsg("Sunucuyla bağlantı kurulamadı.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Library import
      if (!selectedLibraryPkg) {
        setErrorMsg("Lütfen kütüphaneden aktarılacak bir paket seçin.");
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await fetch("/api/scorm/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            targetCourseId: courseId,
            sourceCourseId: selectedLibraryPkg.courseId,
            packageId: selectedLibraryPkg.id,
            name: name || selectedLibraryPkg.name,
            description: description || selectedLibraryPkg.description,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          onSuccess(data.package);
          onClose();
        } else {
          setErrorMsg(data.message || "Kütüphaneden içe aktarma başarısız oldu.");
        }
      } catch (err) {
        setErrorMsg("Bağlantı hatası oluştu.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!isOpen) return null;

  // Filter library list by search query
  const filteredLibrary = library.filter((pkg) => 
    pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pkg.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-50 text-[#7C3AED] rounded-xl">
              <FileArchive size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">SCORM Paket İçeriği Ekle</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Ders için etkileşimli paket tanımlayın</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-xl transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* TAB SELECTOR */}
        <div className="flex border-b border-slate-100 bg-slate-50/20 p-2 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === "upload" 
                ? "bg-white text-[#7C3AED] shadow-sm border border-slate-100" 
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            Doğrudan ZIP Yükle
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("library")}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === "library" 
                ? "bg-white text-[#7C3AED] shadow-sm border border-slate-100" 
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            Kütüphaneden Seç
          </button>
        </div>

        {/* CONTENT */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl flex items-start gap-2.5 text-xs font-semibold animate-shake">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Name & Description fields (common) */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Paket Adı</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={activeTab === "upload" ? "ZIP adından otomatik türetilir" : "Kütüphane adından türetilir"}
                className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-semibold transition-all text-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Paket Açıklaması</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Öğrenciler için paketin içeriğini anlatan kısa bir açıklama girin..."
                className="w-full text-xs border border-slate-200 hover:border-slate-300 focus:border-[#7C3AED] rounded-xl px-3.5 py-2.5 outline-none font-semibold transition-all text-slate-800 leading-relaxed"
              />
            </div>
          </div>

          {/* TAB 1: UPLOAD ZONE */}
          {activeTab === "upload" && (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">SCORM ZIP Dosyası</label>
              <div className="border-2 border-dashed border-slate-200 hover:border-[#7C3AED]/30 hover:bg-purple-50/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all relative">
                <label className="cursor-pointer flex flex-col items-center gap-2.5 w-full h-full justify-center">
                  <div className="p-3.5 bg-purple-50 text-[#7C3AED] rounded-2xl">
                    <Upload size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">ZIP Paketi Seçin veya Sürükleyin</p>
                    <p className="text-[9px] text-slate-400 font-semibold mt-0.5">SCORM 2004 / 1.2 Paket Standartı (Maks: 50MB)</p>
                  </div>
                  <input
                    type="file"
                    accept=".zip"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {file && (
                <div className="flex items-center justify-between p-3.5 bg-purple-50/20 border border-purple-100/50 rounded-2xl">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 bg-purple-100 text-[#7C3AED] rounded-xl">
                      <FileArchive size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate max-w-md">{file.name}</p>
                      <p className="text-[9px] text-slate-400 font-semibold mt-0.5">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setFile(null); setName(""); }}
                    className="p-1 hover:bg-purple-100 text-slate-400 hover:text-slate-600 rounded-lg transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIBRARY SELECTOR */}
          {activeTab === "library" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search size={13} />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="SCORM paketlerinde ara..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 outline-none font-semibold text-slate-700 placeholder-slate-400 focus:bg-white transition-all"
                  />
                </div>
                <button
                  type="button"
                  onClick={fetchLibrary}
                  disabled={loadingLibrary}
                  className="p-2 hover:bg-slate-100 text-slate-500 rounded-xl transition-all cursor-pointer"
                  title="Kütüphaneyi Yenile"
                >
                  <RefreshCw size={14} className={loadingLibrary ? "animate-spin" : ""} />
                </button>
              </div>

              <div className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/30 max-h-48 overflow-y-auto custom-scrollbar">
                {loadingLibrary ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-2">
                    <RefreshCw size={20} className="text-[#7C3AED] animate-spin" />
                    <p className="text-[10px] font-bold text-slate-400">Ortak kütüphane taranıyor...</p>
                  </div>
                ) : filteredLibrary.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-bold text-xs italic">
                    İçerik bulunamadı veya tüm kütüphane içerikleri bu derse zaten eklenmiş.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredLibrary.map((pkg) => {
                      const isSelected = selectedLibraryPkg?.id === pkg.id;
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => {
                            setSelectedLibraryPkg(pkg);
                            if (!name) setName(pkg.name);
                            if (!description) setDescription(pkg.description);
                          }}
                          className={`p-3.5 flex items-center justify-between gap-4 cursor-pointer transition-all select-none ${
                            isSelected 
                              ? "bg-purple-50/50 hover:bg-purple-50 text-[#7C3AED]" 
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className={`p-2 rounded-lg ${isSelected ? "bg-purple-100" : "bg-slate-100"} mt-0.5`}>
                              <FolderOpen size={14} />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold truncate">{pkg.name}</h4>
                              <p className="text-[10px] text-slate-400 truncate mt-0.5">{pkg.description || "Açıklama girilmemiş"}</p>
                              <span className="text-[8px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200/50 px-1.5 py-0.5 rounded-full font-mono mt-1 inline-block">
                                ZIP: {pkg.zipName}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <div className="p-1 bg-[#7C3AED] text-white rounded-full">
                              <Check size={12} strokeWidth={3} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-all cursor-pointer text-xs"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || (activeTab === "upload" ? !file : !selectedLibraryPkg)}
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-purple-300 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
          >
            {isSubmitting ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                <span>Ekleniyor...</span>
              </>
            ) : (
              <>
                <Check size={13} strokeWidth={2.5} />
                <span>Paketi Ekle</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
