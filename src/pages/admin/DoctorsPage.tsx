import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import StatusBadge from '@/components/common/StatusBadge';
import { getAllDoctors, updateDoctorStatus, updateDoctorInfo, getDepartments } from '@/services/api';
import type { DoctorWithProfile, Department, DoctorStatus } from '@/types';
import { toast } from 'sonner';
import { Search, Pencil, CheckCircle, XCircle } from 'lucide-react';

const DoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorWithProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editDialog, setEditDialog] = useState<DoctorWithProfile | null>(null);
  const [editForm, setEditForm] = useState({ title: '', department_id: '', specialty: '', bio: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [docs, depts] = await Promise.all([getAllDoctors(), getDepartments()]);
      setDoctors(docs); setDepartments(depts);
    } catch { toast.error('加载数据失败'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id: string, status: DoctorStatus) => {
    try {
      await updateDoctorStatus(id, status);
      toast.success(status === 'approved' ? '已通过审核' : '已拒绝申请'); load();
    } catch { toast.error('操作失败'); }
  };

  const openEdit = (d: DoctorWithProfile) => {
    setEditForm({ title: d.title, department_id: d.department_id, specialty: d.specialty ?? '', bio: d.bio ?? '' });
    setEditDialog(d);
  };

  const handleSave = async () => {
    if (!editDialog) return; setSaving(true);
    try { await updateDoctorInfo(editDialog.id, editForm); toast.success('医生信息已更新'); setEditDialog(null); load(); }
    catch { toast.error('保存失败'); } finally { setSaving(false); }
  };

  const filtered = doctors.filter(d => {
    const matchSearch = d.profile?.full_name?.toLowerCase().includes(search.toLowerCase()) ?? true;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusDot: Record<string, string> = { pending: '#D4AF37', approved: '#1A1A1A', rejected: '#6C6863' };
  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">系统管理</p>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">医生管理</h1>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6C6863]" />
                <input className="w-48 bg-transparent border-0 border-b border-[#1A1A1A] pl-5 h-9 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors"
                  placeholder="搜索医生姓名" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28 h-9 bg-transparent border-0 border-b border-[#1A1A1A] text-xs tracking-[0.1em] focus:ring-0"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-6 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">暂无医生数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full min-w-max">
                <thead>
                  <tr className="border-b border-[#1A1A1A]/10">
                    {['#','姓名','职称','科室','擅长领域','状态',''].map((h, i) => (
                      <th key={i} className="whitespace-nowrap text-left text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans pb-3 pr-8">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d, idx) => (
                    <tr key={d.id} className="group border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] transition-colors duration-500">
                      <td className="py-4 pr-8 text-[10px] text-[#6C6863] font-sans tabular-nums whitespace-nowrap">{String(idx + 1).padStart(2, '0')}</td>
                      <td className="py-4 pr-8 whitespace-nowrap font-serif text-base text-[#1A1A1A]">{d.profile?.full_name ?? '—'}</td>
                      <td className="py-4 pr-8 whitespace-nowrap text-sm text-[#6C6863] font-sans">{d.title}</td>
                      <td className="py-4 pr-8 whitespace-nowrap text-sm text-[#6C6863] font-sans">{d.department?.name ?? '—'}</td>
                      <td className="py-4 pr-8 max-w-40"><p className="text-sm text-[#6C6863] font-sans line-clamp-1">{d.specialty ?? '—'}</p></td>
                      <td className="py-4 pr-8 whitespace-nowrap">
                        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] font-sans"
                          style={{ color: statusDot[d.status] }}>
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: statusDot[d.status] }} />
                          {d.status === 'pending' ? '待审核' : d.status === 'approved' ? '已通过' : '已拒绝'}
                        </span>
                      </td>
                      <td className="py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {d.status === 'pending' && (
                            <>
                              <button onClick={() => handleStatusChange(d.id, 'approved')}
                                className="text-[10px] uppercase tracking-[0.1em] text-[#D4AF37] hover:text-[#1A1A1A] font-sans transition-colors border-b border-transparent hover:border-[#1A1A1A]">
                                通过
                              </button>
                              <button onClick={() => handleStatusChange(d.id, 'rejected')}
                                className="text-[10px] uppercase tracking-[0.1em] text-[#6C6863] hover:text-[#1A1A1A] font-sans transition-colors border-b border-transparent hover:border-[#1A1A1A]">
                                拒绝
                              </button>
                            </>
                          )}
                          <button onClick={() => openEdit(d)} className="text-[#6C6863] hover:text-[#D4AF37] transition-colors">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!editDialog} onOpenChange={(o) => !o && setEditDialog(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md bg-[#F9F8F6] border-[#1A1A1A]">
          <DialogHeader><DialogTitle className="font-serif text-2xl text-[#1A1A1A]">编辑医生信息</DialogTitle></DialogHeader>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={luxLabel}>职称</label>
                <Select value={editForm.title} onValueChange={(v) => setEditForm(f => ({ ...f, title: v }))}>
                  <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0"><SelectValue /></SelectTrigger>
                  <SelectContent>{['住院医师','主治医师','副主任医师','主任医师','教授'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className={luxLabel}>科室</label>
                <Select value={editForm.department_id} onValueChange={(v) => setEditForm(f => ({ ...f, department_id: v }))}>
                  <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0"><SelectValue /></SelectTrigger>
                  <SelectContent>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className={luxLabel}>擅长领域</label>
              <input className="w-full h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors"
                value={editForm.specialty} onChange={(e) => setEditForm(f => ({ ...f, specialty: e.target.value }))} />
            </div>
            <div>
              <label className={luxLabel}>个人简介</label>
              <textarea rows={3} className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] resize-none transition-colors font-sans py-2"
                value={editForm.bio} onChange={(e) => setEditForm(f => ({ ...f, bio: e.target.value }))} />
            </div>
          </div>
          <DialogFooter className="gap-3 pt-2">
            <button onClick={() => setEditDialog(null)} className="flex-1 h-10 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans"><span>取消</span></button>
            <button onClick={handleSave} disabled={saving} className="flex-1 h-10 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{saving ? '保存中...' : '确认保存'}</span></button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DoctorsPage;
