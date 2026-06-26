import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { getAllProfiles } from '@/services/api';
import type { Profile } from '@/types';
import { toast } from 'sonner';
import { Search, Trash2 } from 'lucide-react';
import { supabase } from '@/db/supabase';

const ROLE_MAP: Record<string, { label: string; color: string }> = {
  patient: { label: '患者', color: 'text-[#6C6863] border-[#6C6863]/40' },
  doctor: { label: '医生', color: 'text-[#D4AF37] border-[#D4AF37]/50' },
  admin: { label: '管理员', color: 'text-[#1A1A1A] border-[#1A1A1A]/40' },
};

const UsersPage: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);

  const load = async () => {
    setLoading(true);
    try { setProfiles(await getAllProfiles()); }
    catch { toast.error('加载用户列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      toast.success('用户已删除'); setDeleteTarget(null); load();
    } catch { toast.error('删除失败，该用户可能存在关联数据'); }
  };

  const filtered = profiles.filter(p =>
    p.full_name?.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search)
  );

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">系统管理</p>
          <div className="flex items-end justify-between gap-4">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">用户管理</h1>
            <div className="relative w-56">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6C6863]" />
              <input
                className="w-full bg-transparent border-0 border-b border-[#1A1A1A] pl-5 pr-0 h-9 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors"
                placeholder="搜索用户名/手机号" value={search} onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-6 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">暂无用户数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full max-w-full">
              <table className="w-full min-w-max">
                <thead>
                  <tr className="border-b border-[#1A1A1A]/10">
                    {['#', '姓名', '角色', '性别', '手机号', '注册时间', ''].map((h, i) => (
                      <th key={i} className={`whitespace-nowrap text-left text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans pb-3 ${i === 0 ? 'w-10' : ''} ${i > 3 ? 'pr-4' : 'pr-8'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, idx) => {
                    const role = ROLE_MAP[p.role] ?? { label: p.role, color: 'text-[#6C6863] border-[#6C6863]/40' };
                    return (
                      <tr key={p.id} className="group border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] transition-colors duration-500">
                        <td className="py-4 pr-8 text-[10px] text-[#6C6863] font-sans tabular-nums whitespace-nowrap">{String(idx + 1).padStart(2, '0')}</td>
                        <td className="py-4 pr-8 whitespace-nowrap font-serif text-base text-[#1A1A1A]">{p.full_name ?? '—'}</td>
                        <td className="py-4 pr-8 whitespace-nowrap">
                          <span className={`text-[10px] uppercase tracking-[0.1em] font-sans border px-2 py-0.5 ${role.color}`}>{role.label}</span>
                        </td>
                        <td className="py-4 pr-8 whitespace-nowrap text-sm text-[#6C6863] font-sans">{p.gender === 'male' ? '男' : p.gender === 'female' ? '女' : '—'}</td>
                        <td className="py-4 pr-8 whitespace-nowrap text-sm text-[#6C6863] font-sans tabular-nums">{p.phone ?? '—'}</td>
                        <td className="py-4 pr-4 whitespace-nowrap text-[10px] text-[#6C6863] font-sans tabular-nums">{new Date(p.created_at).toLocaleDateString('zh-CN')}</td>
                        <td className="py-4 whitespace-nowrap">
                          {p.role !== 'admin' && (
                            <button onClick={() => setDeleteTarget(p)} className="text-[#6C6863] hover:text-[#1A1A1A] transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-[#1A1A1A]">确认删除用户</AlertDialogTitle>
            <AlertDialogDescription className="text-[#6C6863] text-sm font-sans">确定删除用户「{deleteTarget?.full_name}」吗？此操作不可恢复。</AlertDialogDescription>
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

export default UsersPage;
