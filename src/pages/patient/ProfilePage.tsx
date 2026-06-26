import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateProfile } from '@/services/api';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import type { GenderType } from '@/types';

const PatientProfilePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    gender: profile?.gender ?? '',
    age: profile?.age?.toString() ?? '',
    phone: profile?.phone ?? '',
    id_card: profile?.id_card ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [pwdForm, setPwdForm] = useState({ newPwd: '', confirmPwd: '' });
  const [changingPwd, setChangingPwd] = useState(false);

  const handleSave = async () => {
    if (!profile?.id) return;
    setSaving(true);
    try {
      await updateProfile(profile.id, {
        full_name: form.full_name,
        gender: (form.gender as GenderType) || undefined,
        age: form.age ? parseInt(form.age) : undefined,
        phone: form.phone || undefined,
        id_card: form.id_card || undefined,
      });
      await refreshProfile();
      toast.success('个人信息已更新');
    } catch { toast.error('更新失败，请重试'); }
    finally { setSaving(false); }
  };

  const handleChangePwd = async () => {
    if (!pwdForm.newPwd || !pwdForm.confirmPwd) { toast.error('请填写完整密码信息'); return; }
    if (pwdForm.newPwd.length < 6) { toast.error('密码长度不能少于6位'); return; }
    if (pwdForm.newPwd !== pwdForm.confirmPwd) { toast.error('两次输入的密码不一致'); return; }
    setChangingPwd(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pwdForm.newPwd });
      if (error) throw error;
      toast.success('密码修改成功');
      setPwdForm({ newPwd: '', confirmPwd: '' });
    } catch { toast.error('密码修改失败，请重试'); }
    finally { setChangingPwd(false); }
  };

  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";
  const luxInput = "w-full h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors duration-500";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">账户设置</p>
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0">
              <span className="font-serif text-2xl text-[#1A1A1A]">{profile?.full_name?.charAt(0) ?? '?'}</span>
            </div>
            <div>
              <h1 className="font-serif text-3xl text-[#1A1A1A] leading-tight">{profile?.full_name ?? '—'}</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans mt-1">患者账号</p>
            </div>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-10 pb-16 max-w-xl space-y-16">
          {/* 基本信息 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">基本信息</p>
            <div className="space-y-6">
              <div>
                <label className={luxLabel}>姓名</label>
                <input className={luxInput} value={form.full_name}
                  onChange={(e) => setForm(f => ({ ...f, full_name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={luxLabel}>性别</label>
                  <Select value={form.gender} onValueChange={(v) => setForm(f => ({ ...f, gender: v }))}>
                    <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]">
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">男</SelectItem>
                      <SelectItem value="female">女</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className={luxLabel}>年龄</label>
                  <input className={luxInput} type="number" placeholder="—"
                    value={form.age} onChange={(e) => setForm(f => ({ ...f, age: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className={luxLabel}>手机号</label>
                <input className={luxInput} placeholder="请输入手机号"
                  value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div>
                <label className={luxLabel}>身份证号</label>
                <input className={luxInput} placeholder="请输入身份证号"
                  value={form.id_card} onChange={(e) => setForm(f => ({ ...f, id_card: e.target.value }))} />
              </div>
              <button
                onClick={handleSave} disabled={saving}
                className="btn-luxury w-full h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"
              >
                <span>{saving ? '保存中...' : '保存更改'}</span>
              </button>
            </div>
          </div>

          {/* 修改密码 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">账号安全</p>
            <div className="space-y-6">
              <div>
                <label className={luxLabel}>新密码</label>
                <input className={luxInput} type="password" placeholder="至少6位"
                  value={pwdForm.newPwd} onChange={(e) => setPwdForm(f => ({ ...f, newPwd: e.target.value }))} />
              </div>
              <div>
                <label className={luxLabel}>确认新密码</label>
                <input className={luxInput} type="password" placeholder="再次输入"
                  value={pwdForm.confirmPwd} onChange={(e) => setPwdForm(f => ({ ...f, confirmPwd: e.target.value }))} />
              </div>
              <button
                onClick={handleChangePwd} disabled={changingPwd}
                className="btn-secondary-luxury w-full h-11 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"
              >
                <span>{changingPwd ? '修改中...' : '修改密码'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default PatientProfilePage;
