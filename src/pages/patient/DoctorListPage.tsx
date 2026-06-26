import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '@/components/layouts/AppLayout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ArrowRight } from 'lucide-react';
import { getDepartments, getDoctors } from '@/services/api';
import type { Department, DoctorWithProfile } from '@/types';
import { toast } from 'sonner';

const TITLES = ['全部职称', '住院医师', '主治医师', '副主任医师', '主任医师', '教授'];

const DoctorListPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<DoctorWithProfile[]>([]);
  const [filtered, setFiltered] = useState<DoctorWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState(searchParams.get('dept') ?? 'all');
  const [titleFilter, setTitleFilter] = useState('全部职称');
  const [searchText, setSearchText] = useState(searchParams.get('q') ?? '');

  useEffect(() => {
    Promise.all([getDepartments(), getDoctors()])
      .then(([d, docs]) => { setDepartments(d); setDoctors(docs); setFiltered(docs); })
      .catch(() => toast.error('加载数据失败'))
      .finally(() => setLoading(false));
  }, []);

  const applyFilters = useCallback(() => {
    let result = [...doctors];
    if (deptFilter !== 'all') result = result.filter(d => d.department_id === deptFilter);
    if (titleFilter !== '全部职称') result = result.filter(d => d.title === titleFilter);
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      result = result.filter(d =>
        d.profile?.full_name?.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q) ||
        d.department?.name?.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [doctors, deptFilter, titleFilter, searchText]);

  useEffect(() => { applyFilters(); }, [applyFilters]);

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">

        {/* 页头 */}
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">专家团队</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A] mb-6">找医生</h1>

          {/* 搜索 + 筛选 */}
          <div className="flex flex-col md:flex-row gap-0 border border-[#1A1A1A]">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6C6863]" />
              <input
                className="w-full h-11 pl-11 pr-4 bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none"
                placeholder="搜索医生姓名、擅长领域..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="border-t md:border-t-0 md:border-l border-[#1A1A1A]">
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="h-11 w-full md:w-36 bg-transparent border-0 focus:ring-0 text-xs uppercase tracking-[0.1em] px-4">
                  <SelectValue placeholder="全部科室" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部科室</SelectItem>
                  {departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-[#1A1A1A]">
              <Select value={titleFilter} onValueChange={setTitleFilter}>
                <SelectTrigger className="h-11 w-full md:w-36 bg-transparent border-0 focus:ring-0 text-xs uppercase tracking-[0.1em] px-4">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TITLES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {filtered.length > 0 && !loading && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mt-3 font-sans">
              共 {filtered.length} 位医生
            </p>
          )}
        </div>

        {/* 列表 */}
        <div className="px-6 md:px-12">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-24 border-b border-[#1A1A1A]/10 bg-[#EBE5DE]/30 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">未找到符合条件的医生</p>
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {filtered.map((doctor, idx) => (
                <Link key={doctor.id} to={`/patient/doctors/${doctor.id}`}>
                  <div className="group flex items-center gap-6 py-6 border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] px-2 transition-colors duration-500">
                    {/* 序号 */}
                    <span className="text-[10px] text-[#6C6863] font-sans w-8 shrink-0 text-right tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {/* 头像 */}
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
                        <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor.title}</span>
                        <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor.department?.name}</span>
                      </div>
                      {doctor.specialty && (
                        <p className="text-xs text-[#6C6863] mt-1 font-sans line-clamp-1">{doctor.specialty}</p>
                      )}
                    </div>
                    {/* CTA */}
                    <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] font-sans">
                        预约 <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default DoctorListPage;
