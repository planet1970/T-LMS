/**
 * FacultyFilterBar
 * Fakülte tabanlı filtreleme çubuğu bileşeni.
 * Dersler, Eğitmenler sayfalarında kullanılır.
 */
interface Faculty {
  id: number;
  name: string;
  code?: string;
  isActive: boolean;
}

interface FacultyFilterBarProps {
  faculties: Faculty[];
  selectedFacultyId: string;
  onChange: (id: string) => void;
  label?: string;
}

export default function FacultyFilterBar({
  faculties,
  selectedFacultyId,
  onChange,
  label = "Fakülteye Göre Filtrele:",
}: FacultyFilterBarProps) {
  const activeFaculties = faculties.filter((f) => f.isActive);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
        {label}
      </span>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => onChange("")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            selectedFacultyId === ""
              ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Tümü
        </button>
        {activeFaculties.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(f.id.toString())}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedFacultyId === f.id.toString()
                ? "bg-[#7C3AED] text-white shadow-md shadow-purple-500/20"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {f.code || f.name}
          </button>
        ))}
      </div>
    </div>
  );
}
