import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/db/supabase';
import { updateProfile, getDepartments, updateDoctorInfo } from '@/services/api';
import type { Department } from '@/types';
import { toast } from 'sonner';

const DoctorProfilePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctorInfo, setDoctorInfo] = useState({ title: '', department_id: '', specialty: '', bio: '' });
  const [form, setForm] = useState({ full_name: '', gender: '' });
  const [saving, setSaving] = useState(false);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [pwdForm, setPwdForm] = useState({ newPwd: '', confirmPwd: '' });
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    getDepartments().then(setDepartments);
    setForm({ full_name: profile?.full_name ?? '', gender: profile?.gender ?? '' });
  }, [profile]);

  useEffect(() => {
    if (!profile?.id) return;
    supabase.from('doctors').select('*, department:departments(*)').eq('id', profile.id).single()
      .then(({ data }) => {
        if (data) setDoctorInfo({ title: data.title ?? '', department_id: data.department_id ?? '', specialty: data.specialty ?? '', bio: data.bio ?? '' });
      });
  }, [profile?.id]);

  const handleSaveProfile = async () => {
    if (!profile?.id) return; setSaving(true);
    try { await updateProfile(profile.id, { full_name: form.full_name, gender: (form.gender as 'male'|'female')||undefined }); await refreshProfile(); toast.success('基本信息已更新'); }
    catch { toast.error('更新失败'); } finally { setSaving(false); }
  };
  const handleSaveDoctorInfo = async () => {
    if (!profile?.id) return; setSavingDoctor(true);
    try { await updateDoctorInfo(profile.id, { title: doctorInfo.title, department_id: doctorInfo.department_id||undefined, specialty: doctorInfo.specialty, bio: doctorInfo.bio }); toast.success('医生信息已更新'); }
    catch { toast.error('更新失败'); } finally { setSavingDoctor(false); }
  };
  const handleChangePwd = async () => {
    if (!pwdForm.newPwd || pwdForm.newPwd.length < 6) { toast.error('密码至少6位'); return; }
    if (pwdForm.newPwd !== pwdForm.confirmPwd) { toast.error('两次密码不一致'); return; }
    setChangingPwd(true);
    try { const { error } = await supabase.auth.updateUser({ password: pwdForm.newPwd }); if (error) throw error; toast.success('密码修改成功'); setPwdForm({ newPwd: '', confirmPwd: '' }); }
    catch { toast.error('修改失败'); } finally { setChangingPwd(false); }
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
              <span className="font-serif text-2xl text-[#1A1A1A]">{profile?.full_name?.charAt(0) ?? '医'}</span>
            </div>
            <div>
              <h1 className="font-serif text-3xl text-[#1A1A1A] leading-tight">{profile?.full_name ?? '—'}</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans mt-1">医生账号</p>
            </div>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-10 pb-16 max-w-xl space-y-16">
          {/* 基本信息 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">基本信息</p>
            <div className="space-y-6">
              <div><label className={luxLabel}>姓名</label><input className={luxInput} value={form.full_name} onChange={(e) => setForm(f => ({...f, full_name: e.target.value}))} /></div>
              <div>
                <label className={luxLabel}>性别</label>
                <Select value={form.gender} onValueChange={(v) => setForm(f => ({...f, gender: v}))}>
                  <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]"><SelectValue placeholder="请选择" /></SelectTrigger>
                  <SelectContent><SelectItem value="male">男</SelectItem><SelectItem value="female">女</SelectItem></SelectContent>
                </Select>
              </div>
              <button onClick={handleSaveProfile} disabled={saving} className="btn-luxury w-full h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{saving ? '保存中...' : '保存基本信息'}</span></button>
            </div>
          </div>

          {/* 执业信息 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">执业信息</p>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={luxLabel}>职称</label>
                  <Select value={doctorInfo.title} onValueChange={(v) => setDoctorInfo(d => ({...d, title: v}))}>
                    <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0"><SelectValue placeholder="选择职称" /></SelectTrigger>
                    <SelectContent>{['住院医师','主治医师','副主任医师','主任医师','教授'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className={luxLabel}>所在科室</label>
                  <Select value={doctorInfo.department_id} onValueChange={(v) => setDoctorInfo(d => ({...d, department_id: v}))}>
                    <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0"><SelectValue placeholder="选择科室" /></SelectTrigger>
                    <SelectContent>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><label className={luxLabel}>擅长领域</label><input className={luxInput} placeholder="如：高血压、心脏病" value={doctorInfo.specialty} onChange={(e) => setDoctorInfo(d => ({...d, specialty: e.target.value}))} /></div>
              <div>
                <label className={luxLabel}>个人简介</label>
                <textarea rows={3} placeholder="请介绍您的执业经历..."
                  className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:italic focus:outline-none focus:border-[#D4AF37] resize-none transition-colors duration-500 font-sans py-2"
                  value={doctorInfo.bio} onChange={(e) => setDoctorInfo(d => ({...d, bio: e.target.value}))} />
              </div>
              <button onClick={handleSaveDoctorInfo} disabled={savingDoctor} className="btn-luxury w-full h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{savingDoctor ? '保存中...' : '保存执业信息'}</span></button>
            </div>
          </div>

          {/* 账号安全 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">账号安全</p>
            <div className="space-y-6">
              <div><label className={luxLabel}>新密码</label><input className={luxInput} type="password" placeholder="至少6位" value={pwdForm.newPwd} onChange={(e) => setPwdForm(f => ({...f, newPwd: e.target.value}))} /></div>
              <div><label className={luxLabel}>确认新密码</label><input className={luxInput} type="password" placeholder="再次输入" value={pwdForm.confirmPwd} onChange={(e) => setPwdForm(f => ({...f, confirmPwd: e.target.value}))} /></div>
              <button onClick={handleChangePwd} disabled={changingPwd} className="btn-secondary-luxury w-full h-11 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{changingPwd ? '修改中...' : '修改密码'}</span></button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DoctorProfilePage;
