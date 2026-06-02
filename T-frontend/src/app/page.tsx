import DashboardLayout from "@/components/DashboardLayout";
import {
  Users,
  GraduationCap,
  BookOpen,
  CreditCard,
  TrendingUp,
  MoreVertical,
  PlayCircle,
  Bell
} from "lucide-react";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* 1. Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Özet Paneli</h1>
            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
              <span className="text-[#7C3AED]">Ana Sayfa</span> <span>/</span> <span>Dashboard</span>
            </p>
          </div>
          <button className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 py-2.5 rounded-lg font-medium shadow-lg shadow-purple-500/20 transition-all active:scale-95 flex items-center gap-2">
            Rapor Oluştur
          </button>
        </div>

        {/* 2. Top Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Toplam Öğrenci" value="4,250" trend="+12%" isPositive color="blue" icon={<Users />} />
          <StatCard title="Yeni Kayıtlar" value="125" trend="+5%" isPositive color="purple" icon={<GraduationCap />} />
          <StatCard title="Aktif Dersler" value="84" trend="-2%" isPositive={false} color="orange" icon={<BookOpen />} />
          <StatCard title="Aylık Gelir" value="₺124,500" trend="+18%" isPositive color="mint" icon={<CreditCard />} />
        </div>

        {/* 3. Main Split Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* LEFT COL - Charts & Courses */}
          <div className="xl:col-span-2 space-y-8">
            
            {/* University Survey Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">Üniversite Aktivite Anketi</h2>
                <select className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-md px-3 py-1.5 outline-none">
                  <option>Aylık</option>
                  <option>Haftalık</option>
                </select>
              </div>
              
              <div className="h-[300px] w-full flex items-end justify-between px-4 pb-4 border-b border-l border-slate-100 relative">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                  {[1,2,3,4,5].map(i => <div key={i} className="w-full h-px bg-slate-300"></div>)}
                </div>
                {[40, 70, 45, 90, 65, 80, 50, 95].map((h, i) => (
                  <div key={i} className="flex gap-1.5 w-full justify-center items-end group relative z-10">
                    <div className="w-3 sm:w-6 bg-[#7C3AED] rounded-t-sm hover:opacity-80 transition-opacity" style={{ height: `${h}%` }}></div>
                    <div className="w-3 sm:w-6 bg-[#7C3AED]/60 rounded-t-sm hover:opacity-80 transition-opacity" style={{ height: `${h * 0.7}%` }}></div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#7C3AED]"></div><span className="text-sm text-slate-500">Kayıtlı</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#7C3AED]/60"></div><span className="text-sm text-slate-500">Mezun</span></div>
              </div>
            </div>

            {/* Course Progress Cards */}
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4">Popüler Dersler</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LearnPlusCourseCard 
                  image="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&q=80"
                  title="Makine Öğrenmesine Giriş"
                  category="Yapay Zeka"
                  progress={75}
                />
                <LearnPlusCourseCard 
                  image="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&q=80"
                  title="İleri Seviye Web Programlama"
                  category="Yazılım Mühendisliği"
                  progress={40}
                />
              </div>
            </div>

            {/* Student List Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-800">Son Kayıt Olan Öğrenciler</h2>
                <button className="text-sm text-[#7C3AED] font-medium hover:underline">Tümünü Gör</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                      <th className="p-4 font-semibold">Öğrenci Adı</th>
                      <th className="p-4 font-semibold">Bölüm</th>
                      <th className="p-4 font-semibold">Kayıt Tarihi</th>
                      <th className="p-4 font-semibold">Durum</th>
                      <th className="p-4 font-semibold text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    <TableRow name="Canan Demir" dept="Bilgisayar Müh." date="12 Mayıs 2026" status="Aktif" statusColor="bg-emerald-100 text-emerald-700" />
                    <TableRow name="Berk Yılmaz" dept="İşletme" date="11 Mayıs 2026" status="Beklemede" statusColor="bg-orange-100 text-orange-700" />
                    <TableRow name="Elif Kaya" dept="Mimarlık" date="09 Mayıs 2026" status="Aktif" statusColor="bg-emerald-100 text-emerald-700" />
                    <TableRow name="Murat Şahin" dept="Tıp Fakültesi" date="05 Mayıs 2026" status="İptal" statusColor="bg-red-100 text-red-700" />
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* RIGHT COL - Notifications, Mini Profile */}
          <div className="space-y-8">
            
            {/* Profile Widget */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center">
              <div className="relative inline-block mt-2 mb-4">
                <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Prof" alt="Profile" className="w-24 h-24 rounded-full mx-auto bg-slate-100 border-4 border-white shadow-lg" />
                <span className="absolute bottom-1 right-1 w-5 h-5 bg-[#10B981] border-2 border-white rounded-full"></span>
              </div>
              <h3 className="text-xl font-bold text-slate-800">Prof. Dr. Ahmet Y.</h3>
              <p className="text-slate-500 text-sm mb-6">Bilgisayar Mühendisliği Bölüm Başkanı</p>
              
              <div className="flex justify-center gap-4 text-center border-t border-slate-100 pt-6">
                <div>
                  <p className="text-xl font-bold text-slate-800">14</p>
                  <p className="text-xs text-slate-500">Dersler</p>
                </div>
                <div className="w-px bg-slate-200"></div>
                <div>
                  <p className="text-xl font-bold text-slate-800">320</p>
                  <p className="text-xs text-slate-500">Öğrenciler</p>
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">Son Bildirimler</h2>
              </div>
              <div className="p-0">
                <NotificationItem 
                  avatar="https://api.dicebear.com/7.x/notionists/svg?seed=Ali" 
                  title="Ali Veli ödevini teslim etti." 
                  time="5 dk önce" 
                  unread 
                />
                <NotificationItem 
                  avatar="https://api.dicebear.com/7.x/notionists/svg?seed=Veli" 
                  title="Sistem yedeği başarıyla alındı." 
                  time="1 saat önce" 
                />
                <NotificationItem 
                  avatar="https://api.dicebear.com/7.x/notionists/svg?seed=Ayse" 
                  title="Yeni bir mesajınız var." 
                  time="Dün, 14:30" 
                />
              </div>
              <div className="p-4 border-t border-slate-100 text-center">
                <button className="text-sm font-medium text-[#7C3AED] hover:text-[#6D28D9]">Tüm Bildirimler</button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

// Sub-components
function StatCard({ title, value, trend, isPositive, color, icon }: any) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
    mint: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:shadow-md hover:border-[#7C3AED]/30 transition-all">
      <div>
        <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className={`text-xs font-semibold mt-2 flex items-center gap-1 ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
          <TrendingUp size={14} className={isPositive ? '' : 'rotate-180'} />
          {trend} Son 30 gün
        </p>
      </div>
      <div className={`p-4 rounded-full ${colorMap[color]} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
    </div>
  );
}

function LearnPlusCourseCard({ image, title, category, progress }: any) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group hover:shadow-md transition-all">
      <div className="relative h-40 overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded text-xs font-bold text-[#7C3AED]">
          {category}
        </div>
        <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-transparent transition-colors"></div>
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-slate-800 mb-4 line-clamp-2">{title}</h3>
        <div className="mt-auto">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-2">
            <span>İlerleme</span>
            <span className="text-[#7C3AED]">{progress}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-4">
            <div className="bg-[#7C3AED] h-2 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
          <button className="w-full py-2.5 border border-[#7C3AED] text-[#7C3AED] font-bold rounded-lg hover:bg-[#7C3AED] hover:text-white transition-colors flex items-center justify-center gap-2">
            <PlayCircle size={18} /> Derse Devam Et
          </button>
        </div>
      </div>
    </div>
  );
}

function TableRow({ name, dept, date, status, statusColor }: any) {
  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
            {name.charAt(0)}
          </div>
          <span className="font-semibold text-slate-700">{name}</span>
        </div>
      </td>
      <td className="p-4 text-slate-600">{dept}</td>
      <td className="p-4 text-slate-500 text-xs">{date}</td>
      <td className="p-4">
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusColor}`}>
          {status}
        </span>
      </td>
      <td className="p-4 text-right">
        <button className="p-1.5 text-slate-400 hover:text-[#7C3AED] hover:bg-purple-50 rounded transition-colors">
          <MoreVertical size={18} />
        </button>
      </td>
    </tr>
  );
}

function NotificationItem({ avatar, title, time, unread = false }: any) {
  return (
    <div className={`flex items-start gap-4 p-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors cursor-pointer ${unread ? 'bg-blue-50/30' : ''}`}>
      <img src={avatar} alt="User" className="w-10 h-10 rounded-full bg-slate-100" />
      <div className="flex-1">
        <p className={`text-sm text-slate-800 ${unread ? 'font-bold' : 'font-medium'}`}>{title}</p>
        <p className="text-xs text-slate-500 mt-1">{time}</p>
      </div>
      {unread && <div className="w-2 h-2 rounded-full bg-[#7C3AED] mt-1.5"></div>}
    </div>
  );
}
