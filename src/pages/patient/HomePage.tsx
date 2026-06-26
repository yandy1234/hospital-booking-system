import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import { Search, ArrowRight } from 'lucide-react';
import { getDepartments, getDoctors } from '@/services/api';
import type { Department, DoctorWithProfile } from '@/types';
import { toast } from 'sonner';

const PatientHomePage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<DoctorWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    Promise.all([getDepartments(), getDoctors()])
      .then(([depts, docs]) => { setDepartments(depts); setDoctors(docs.slice(0, 6)); })
      .catch(() => toast.error('加载数据失败'))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(searchText.trim()
      ? `/patient/doctors?q=${encodeURIComponent(searchText.trim())}`
      : '/patient/doctors');
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-[#F9F8F6]">

        {/* ── 英雄区 ── */}
        <section className="border-b border-[#1A1A1A]/10 px-6 md:px-12 pt-12 pb-14 md:pt-20 md:pb-20 relative">
          <div className="w-8 h-px bg-[#D4AF37] mb-6" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-4">
            你好，{profile?.full_name ?? '朋友'}
          </p>
          <h1 className="font-serif text-4xl md:text-6xl text-[#1A1A1A] leading-[1.05] mb-6 text-balance">
            专业医疗，<br />
            <span className="italic text-[#D4AF37]">触手可及</span>
          </h1>
          <p className="text-[#6C6863] text-base leading-relaxed max-w-md mb-8 font-sans">
            足不出户轻松选医生、约时间，省去排队烦恼，让就医更从容。
          </p>

          {/* 搜索框 */}
          <form onSubmit={handleSearch} className="flex gap-0 max-w-lg border border-[#1A1A1A]">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6C6863]" />
              <input
                className="w-full h-12 pl-11 pr-4 bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none"
                placeholder="搜索医生、科室、专长..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn-luxury h-12 px-6 bg-[#1A1A1A] text-[#F9F8F6] text-xs uppercase tracking-[0.2em] font-sans shrink-0"
            >
              <span>搜索</span>
            </button>
          </form>
        </section>

        {/* ── 科室导诊 ── */}
        <section className="px-6 md:px-12 pt-12 pb-12 border-b border-[#1A1A1A]/10">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">专科门诊</p>
              <h2 className="font-serif text-3xl text-[#1A1A1A]">科室导诊</h2>
            </div>
            <Link
              to="/patient/doctors"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#6C6863] hover:text-[#D4AF37] transition-colors duration-500 font-sans"
            >
              全部科室 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-px bg-[#1A1A1A]/10">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-20 bg-[#F9F8F6] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-px bg-[#1A1A1A]/10">
              {departments.slice(0, 12).map((dept) => (
                <Link key={dept.id} to={`/patient/doctors?dept=${dept.id}`}>
                  <div className="flex flex-col items-center justify-center gap-2 p-4 bg-[#F9F8F6] hover:bg-[#EBE5DE] transition-colors duration-500 min-h-[80px] group">
                    <p className="text-sm font-sans text-[#1A1A1A] text-center leading-tight group-hover:text-[#D4AF37] transition-colors duration-300">
                      {dept.name}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* ── 患者好评专家 ── */}
        <section className="px-6 md:px-12 pt-12 pb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">精选推荐</p>
              <h2 className="font-serif text-3xl text-[#1A1A1A]">患者好评专家</h2>
            </div>
            <Link
              to="/patient/doctors"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#6C6863] hover:text-[#D4AF37] transition-colors duration-500 font-sans"
            >
              查看更多 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-px bg-[#1A1A1A]/10">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-[#F9F8F6] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {doctors.map((doctor, idx) => (
                <Link key={doctor.id} to={`/patient/doctors/${doctor.id}`}>
                  <div className="group flex items-center gap-6 py-6 border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] px-2 transition-colors duration-500">
                    {/* 序号 */}
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans w-8 shrink-0 text-right">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {/* 头像占位 */}
                    <div className="w-12 h-12 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0 group-hover:border-[#D4AF37] transition-colors duration-500">
                      <span className="font-serif text-xl text-[#1A1A1A]">
                        {doctor.profile?.full_name?.charAt(0) ?? '医'}
                      </span>
                    </div>
                    {/* 信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-3 flex-wrap">
                        <p className="font-serif text-lg text-[#1A1A1A] group-hover:text-[#D4AF37] transition-colors duration-300">
                          {doctor.profile?.full_name}
                        </p>
                        <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">
                          {doctor.title}
                        </span>
                        <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">
                          {doctor.department?.name}
                        </span>
                      </div>
                      {doctor.specialty && (
                        <p className="text-xs text-[#6C6863] mt-1 font-sans line-clamp-1">
                          {doctor.specialty}
                        </p>
                      )}
                    </div>
                    {/* CTA */}
                    <div className="shrink-0">
                      <span className="btn-luxury inline-flex h-9 items-center px-5 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans">
                        <span>立即预约</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
};

export default PatientHomePage;
