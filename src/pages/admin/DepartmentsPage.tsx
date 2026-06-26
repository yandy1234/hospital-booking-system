import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '@/services/api';
import type { Department } from '@/types';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ mode: 'add' | 'edit'; data?: Department } | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  const load = async () => {
    setLoading(true);
    try { setDepartments(await getDepartments()); }
    catch { toast.error('加载科室失败'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ name: '', description: '' }); setDialog({ mode: 'add' }); };
  const openEdit = (d: Department) => { setForm({ name: d.name, description: d.description ?? '' }); setDialog({ mode: 'edit', data: d }); };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('科室名称不能为空'); return; }
    setSaving(true);
    try {
      if (dialog?.mode === 'add') { await createDepartment({ name: form.name, description: form.description || undefined }); toast.success('科室添加成功'); }
      else if (dialog?.data) { await updateDepartment(dialog.data.id, { name: form.name, description: form.description || undefined }); toast.success('科室更新成功'); }
      setDialog(null); load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      toast.error(msg.includes('unique') || msg.includes('duplicate') ? '科室名称已存在' : '保存失败');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await deleteDepartment(deleteTarget.id); toast.success('科室已删除'); setDeleteTarget(null); load(); }
    catch { toast.error('删除失败，该科室下可能存在医生'); }
  };

  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">系统管理</p>
          <div className="flex items-end justify-between">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">科室管理</h1>
            <button onClick={openAdd} className="btn-luxury h-9 px-5 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans flex items-center gap-1.5">
              <Plus className="w-3 h-3" /><span>添加科室</span>
            </button>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-6 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />)}
            </div>
          ) : (
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full min-w-max">
                <thead>
                  <tr className="border-b border-[#1A1A1A]/10">
                    {['#','科室名称','科室介绍','创建时间',''].map((h, i) => (
                      <th key={i} className="whitespace-nowrap text-left text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans pb-3 pr-10">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d, idx) => (
                    <tr key={d.id} className="group border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] transition-colors duration-500">
                      <td className="py-4 pr-10 text-[10px] text-[#6C6863] font-sans tabular-nums whitespace-nowrap">{String(idx + 1).padStart(2, '0')}</td>
                      <td className="py-4 pr-10 whitespace-nowrap font-serif text-base text-[#1A1A1A]">{d.name}</td>
                      <td className="py-4 pr-10 max-w-xs"><p className="text-sm text-[#6C6863] font-sans line-clamp-1">{d.description ?? '—'}</p></td>
                      <td className="py-4 pr-10 whitespace-nowrap text-[10px] text-[#6C6863] font-sans tabular-nums">{new Date(d.created_at).toLocaleDateString('zh-CN')}</td>
                      <td className="py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <button onClick={() => openEdit(d)} className="text-[#6C6863] hover:text-[#D4AF37] transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setDeleteTarget(d)} className="text-[#6C6863] hover:text-[#1A1A1A] transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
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

      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md bg-[#F9F8F6] border-[#1A1A1A]">
          <DialogHeader><DialogTitle className="font-serif text-2xl text-[#1A1A1A]">{dialog?.mode === 'add' ? '添加科室' : '编辑科室'}</DialogTitle></DialogHeader>
          <div className="space-y-5">
            <div>
              <label className={luxLabel}>科室名称 <span className="text-red-500">*</span></label>
              <input className="w-full h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors"
                value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="请输入科室名称" />
            </div>
            <div>
              <label className={luxLabel}>科室介绍</label>
              <textarea rows={3} className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] resize-none transition-colors font-sans py-2"
                value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="请输入科室介绍" />
            </div>
          </div>
          <DialogFooter className="gap-3 pt-2">
            <button onClick={() => setDialog(null)} className="flex-1 h-10 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans"><span>取消</span></button>
            <button onClick={handleSave} disabled={saving} className="flex-1 h-10 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{saving ? '保存中...' : '确认保存'}</span></button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-[#1A1A1A]">确认删除科室</AlertDialogTitle>
            <AlertDialogDescription className="text-[#6C6863] font-sans text-sm">确定删除科室「{deleteTarget?.name}」吗？若该科室下有医生则无法删除。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#1A1A1A] text-[#1A1A1A] bg-transparent hover:bg-[#EBE5DE] text-[10px] uppercase tracking-[0.1em]">取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-[#1A1A1A] text-[#F9F8F6] hover:bg-[#333] text-[10px] uppercase tracking-[0.1em]">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default DepartmentsPage;
