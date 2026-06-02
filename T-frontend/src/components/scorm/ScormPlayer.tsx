"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  X, 
  Maximize2, 
  Minimize2, 
  RefreshCw,
  FilePlay
} from "lucide-react";

interface ScormPlayerProps {
  launchUrl: string;
  packageName: string;
  packageDescription?: string;
  totalItems?: number;
  onClose: () => void;
  onProgressUpdate?: (progress: number) => void;
}

export default function ScormPlayer({ 
  launchUrl, 
  packageName, 
  packageDescription, 
  totalItems,
  onClose,
  onProgressUpdate
}: ScormPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Her paket için benzersiz bir depo anahtarı (localStorage key) oluşturuyoruz
  const storageKey = `t-lms-scorm-${launchUrl}`;
  const cmiDataRef = useRef<Record<string, string>>({});

  // callback ref deseni ile React stale closure (eski veri kapanımı) hatasını önlüyoruz
  const onProgressUpdateRef = useRef(onProgressUpdate);
  useEffect(() => {
    onProgressUpdateRef.current = onProgressUpdate;
  }, [onProgressUpdate]);

  // Oynatıcı açıldığında body scrollunu kilitle ve localStorage verilerini yükle
  useEffect(() => {
    document.body.style.overflow = "hidden";

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(storageKey);
      cmiDataRef.current = saved ? JSON.parse(saved) : {};
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [storageKey]);

  // Kalıcı durumu kaydetme ve ilerleme oranını HASSAS/DİNAMİK hesaplama fonksiyonu
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSaveProgress = () => {
    if (typeof window === "undefined") return;

    const data = cmiDataRef.current;
    
    // SCORM cmi.core.lesson_status veya cmi.completion_status değerlerini analiz etme
    const status = data["cmi.core.lesson_status"] || data["cmi.completion_status"];
    
    // Önceki kaydedilmiş ilerlemeyi al
    let progress = parseInt(data["_internal_progress"] || "0", 10);

    if (status === "completed" || status === "passed") {
      progress = 100;
    } else {
      let currentCalc = 0;
      
      const progressMeasure = data["cmi.progress_measure"];
      if (progressMeasure !== undefined && !isNaN(parseFloat(progressMeasure))) {
        currentCalc = Math.round(parseFloat(progressMeasure) * 100);
      } 
      else if (data["cmi.core.score.raw"] || data["cmi.score.raw"]) {
        const score = parseFloat(data["cmi.core.score.raw"] || data["cmi.score.raw"]);
        const maxScore = parseFloat(data["cmi.core.score.max"] || data["cmi.score.max"] || "100");
        if (!isNaN(score) && !isNaN(maxScore) && maxScore > 0) {
           currentCalc = Math.round((score / maxScore) * 100);
        }
      } 
      else {
        const location = data["cmi.core.lesson_location"] || data["cmi.location"];
        if (location) {
          // Ziyaret edilen benzersiz konumları takip et
          let visited = data["_visited_locations_"] ? JSON.parse(data["_visited_locations_"]) : [];
          if (!visited.includes(location)) {
            visited.push(location);
            data["_visited_locations_"] = JSON.stringify(visited);
          }
          
          const total = totalItems && totalItems > 0 ? totalItems : 15; // varsayılan slayt sayısı
          currentCalc = Math.min(95, Math.round((visited.length / total) * 100));
          
          // Fallback: location içinde sayı varsa
          const matches = location.match(/\d+/g);
          if (matches && matches.length > 0) {
            const currentSlide = parseInt(matches[matches.length - 1], 10);
            const digitCalc = Math.min(95, Math.round((currentSlide / total) * 100));
            currentCalc = Math.max(currentCalc, digitCalc);
          }
        } else {
          // Konum yoksa ama SCORM verisi varsa en az 10% ver
          const suspendData = data["cmi.core.suspend_data"] || data["cmi.suspend_data"];
          if (suspendData || Object.keys(data).length > 2) {
            currentCalc = 10;
          }
        }
      }
      
      if (!isNaN(currentCalc)) {
        progress = Math.max(progress, currentCalc);
      }
    }

    progress = Math.min(100, Math.max(0, progress));
    data["_internal_progress"] = progress.toString();
    
    localStorage.setItem(storageKey, JSON.stringify(data));

    // Debounce: Çoklu LMSSetValue çağrılarının backend'i (ve UI'ı) yormasını engelle (500ms)
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }
    
    updateTimeoutRef.current = setTimeout(() => {
      if (onProgressUpdateRef.current) {
        onProgressUpdateRef.current(progress);
      }
    }, 500);
  };

  // SCORM API Mock Entegrasyonu ("unable to acquire LMS API" ve kalınan yeri unutma sorununun tam çözümü)
  useEffect(() => {
    // SCORM 1.2 API Tanımlaması
    const scormAPI = {
      LMSInitialize: () => {
        return "true";
      },
      LMSFinish: () => {
        handleSaveProgress();
        return "true";
      },
      LMSGetValue: (element: string) => {
        const val = cmiDataRef.current[element];
        // SCORM standart varsayılan durumları için fallback'ler
        if (val === undefined) {
          if (element === "cmi.core.lesson_status") return "incomplete";
          if (element === "cmi.core.entry") return "ab-initio";
          if (element === "cmi.core.lesson_mode") return "normal";
        }
        return val || "";
      },
      LMSSetValue: (element: string, value: string) => {
        cmiDataRef.current[element] = value;
        // Her veri yazıldığında otomatik kaydet (tarayıcı kapanma riskine karşı)
        handleSaveProgress();
        return "true";
      },
      LMSCommit: () => {
        handleSaveProgress();
        return "true";
      },
      LMSGetLastError: () => "0",
      LMSGetErrorString: () => "No error",
      LMSGetDiagnostic: () => "No error",
    };

    // SCORM 2004 API Tanımlaması
    const scorm2004API = {
      Initialize: () => {
        return "true";
      },
      Terminate: () => {
        handleSaveProgress();
        return "true";
      },
      GetValue: (element: string) => {
        const val = cmiDataRef.current[element];
        if (val === undefined) {
          if (element === "cmi.completion_status") return "incomplete";
          if (element === "cmi.success_status") return "unknown";
          if (element === "cmi.mode") return "normal";
          if (element === "cmi.entry") return "ab-initio";
        }
        return val || "";
      },
      SetValue: (element: string, value: string) => {
        cmiDataRef.current[element] = value;
        handleSaveProgress();
        return "true";
      },
      Commit: () => {
        handleSaveProgress();
        return "true";
      },
      GetLastError: () => "0",
      GetErrorString: () => "No error",
      GetDiagnostic: () => "No error",
    };

    // Global window nesnesine bağlıyoruz
    (window as any).API = scormAPI;
    (window as any).API_1484_11 = scorm2004API;

    return () => {
      delete (window as any).API;
      delete (window as any).API_1484_11;
    };
  }, [storageKey, totalItems]);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Dinamik olarak tam ekran çıkışını algılama
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[99999] bg-slate-900 flex flex-col w-screen h-screen select-none font-body"
    >
      {/* TOP CONTROLS BAR */}
      <div className="bg-slate-950 px-6 py-4 flex items-center justify-between border-b border-slate-800 text-white z-10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-[#a78bfa] rounded-xl shrink-0">
            <FilePlay size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-100 truncate">{packageName}</h2>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer active:scale-95"
            title={isFullscreen ? "Tam Ekrandan Çık" : "Tam Ekran Yap"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 bg-rose-950 border border-rose-900 hover:bg-rose-900 hover:border-rose-800 text-rose-300 rounded-xl transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 px-3"
            title="Oynatıcıyı Kapat"
          >
            <X size={16} />
            <span className="text-[10px] font-bold">Kapat</span>
          </button>
        </div>
      </div>

      {/* IFRAME CONTAINER ZONE */}
      <div className="flex-1 w-full bg-slate-950 relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 z-20 bg-slate-900 flex flex-col items-center justify-center gap-4 text-slate-400">
            <RefreshCw size={36} className="text-[#a78bfa] animate-spin" />
            <div className="text-center space-y-1">
              <p className="text-xs font-bold text-slate-200">Etkileşimli İçerik Yükleniyor...</p>
              <p className="text-[10px] text-slate-500 font-semibold">SCORM paketi başlatılıyor, lütfen bekleyin.</p>
            </div>
          </div>
        )}

        <iframe
          src={launchUrl}
          title={packageName}
          onLoad={handleIframeLoad}
          className="w-full h-full border-none bg-white relative z-10"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
