import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StatusBadge from '@/components/common/StatusBadge';
import { getDoctorAppointments, updateAppointmentStatus, createMedicalRecord } from '@/services/api';
import type { Appointment } from '@/types';
import { toast } from 'sonner';
import { FileText } from 'lucide-react';

const DoctorAppointmentsPage: React.FC = () => {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [recordDialog, setRecordDialog] = useState<Appointment | null>(null);
  const [recordForm, setRecordForm] = useState({ diagnosis: '', prescription: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try { setAppointments(await getDoctorAppointments(profile.id)); }
    catch { toast.error('加载预约列表失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [profile?.id]);

  const handleConfirm = async (id: string) => {
    try { await updateAppointmentStatus(id, 'confirmed'); toast.success('预约已确认'); load(); }
    catch { toast.error('操作失败'); }
  };
  const handleReject = async (id: string) => {
    try { await updateAppointmentStatus(id, 'cancelled'); toast.success('预约已拒绝'); load(); }
    catch { toast.error('操作失败'); }
  };

  const handleSubmitRecord = async () => {
    if (!recordDialog || !profile?.id) return;
    if (!recordForm.diagnosis) { toast.error('请填写诊断结果'); return; }
    setSubmitting(true);
    try {
      await createMedicalRecord({
        appointment_id: recordDialog.id, patient_id: recordDialog.patient_id,
        doctor_id: profile.id, visit_date: recordDialog.appointment_date,
        diagnosis: recordForm.diagnosis, prescription: recordForm.prescription || undefined,
        notes: recordForm.notes || undefined,
      });
      await updateAppointmentStatus(recordDialog.id, 'completed');
      toast.success('就诊记录已保存');
      setRecordDialog(null); setRecordForm({ diagnosis: '', prescription: '', notes: '' }); load();
    } catch { toast.error('保存失败'); }
    finally { setSubmitting(false); }
  };

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);
  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">接诊管理</p>
          <div className="flex items-end justify-between gap-4">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">预约列表</h1>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-32 h-9 bg-transparent border-0 border-b border-[#1A1A1A] text-xs uppercase tracking-[0.1em] focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[['all','全部'],['pending','待确认'],['confirmed','已确认'],['completed','已就诊'],['cancelled','已取消']].map(([v,l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-8 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">暂无预约记录</p>
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {filtered.map((appt) => {
                const patient = appt.patient as Appointment['patient'];
                return (
                  <div key={appt.id} className="group flex items-center gap-4 md:gap-6 py-5 border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] px-2 transition-colors duration-500">
                    <div className="w-10 h-10 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0 group-hover:border-[#D4AF37] transition-colors duration-500">
                      <span className="font-serif text-base text-[#1A1A1A]">{patient?.full_name?.charAt(0) ?? '患'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-serif text-base text-[#1A1A1A]">{patient?.full_name ?? '—'}</span>
                        {patient?.gender && <span className="text-[10px] uppercase tracking-[0.1em] text-[#6C6863] font-sans">{patient.gender === 'male' ? '男' : '女'}</span>}
                        {patient?.age && <span className="text-[10px] text-[#6C6863] font-sans">{patient.age}岁</span>}
                      </div>
                      <p className="text-xs text-[#6C6863] mt-1 font-sans tabular-nums">{appt.appointment_date} &nbsp;·&nbsp; {appt.time_slot}</p>
                      {appt.notes && <p className="text-xs text-[#6C6863] mt-0.5 font-sans italic line-clamp-1">"{appt.notes}"</p>}
                    </div>
                    <div className="shrink-0 flex items-center gap-3">
                      <StatusBadge status={appt.status} type="appointment" />
                      {appt.status === 'pending' && (
                        <>
                          <button onClick={() => handleConfirm(appt.id)}
                            className="text-[10px] uppercase tracking-[0.15em] text-[#D4AF37] hover:text-[#1A1A1A] font-sans transition-colors border-b border-transparent hover:border-[#1A1A1A]">
                            确认
                          </button>
                          <button onClick={() => handleReject(appt.id)}
                            className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] hover:text-[#1A1A1A] font-sans transition-colors border-b border-transparent hover:border-[#1A1A1A]">
                            拒绝
                          </button>
                        </>
                      )}
                      {appt.status === 'confirmed' && (
                        <button onClick={() => { setRecordDialog(appt); setRecordForm({ diagnosis: '', prescription: '', notes: '' }); }}
                          className="flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] text-[#D4AF37] hover:text-[#1A1A1A] font-sans transition-colors">
                          <FileText className="w-3 h-3" />录入病历
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!recordDialog} onOpenChange={(o) => !o && setRecordDialog(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#1A1A1A]">录入就诊记录</DialogTitle>
          </DialogHeader>
          {recordDialog && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">患者</span>
                  <span className="text-[#1A1A1A] font-sans">{(recordDialog.patient as Appointment['patient'])?.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">就诊时间</span>
                  <span className="text-[#1A1A1A] font-sans tabular-nums">{recordDialog.appointment_date} {recordDialog.time_slot}</span>
                </div>
              </div>
              <div>
                <label className={luxLabel}>诊断结果 <span className="text-red-500">*</span></label>
                <textarea rows={3} placeholder="请填写诊断结果..."
                  className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:italic focus:outline-none focus:border-[#D4AF37] resize-none transition-colors duration-500 font-sans py-2"
                  value={recordForm.diagnosis} onChange={(e) => setRecordForm(f => ({ ...f, diagnosis: e.target.value }))} />
              </div>
              <div>
                <label className={luxLabel}>处方信息</label>
                <textarea rows={3} placeholder="药品、用法用量等..."
                  className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:italic focus:outline-none focus:border-[#D4AF37] resize-none transition-colors duration-500 font-sans py-2"
                  value={recordForm.prescription} onChange={(e) => setRecordForm(f => ({ ...f, prescription: e.target.value }))} />
              </div>
              <div>
                <label className={luxLabel}>备注</label>
                <textarea rows={2} placeholder="其他备注信息..."
                  className="w-full bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:italic focus:outline-none focus:border-[#D4AF37] resize-none transition-colors duration-500 font-sans py-2"
                  value={recordForm.notes} onChange={(e) => setRecordForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
          )}
          <DialogFooter className="gap-3 pt-2">
            <button onClick={() => setRecordDialog(null)}
              className="btn-secondary-luxury flex-1 h-10 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans">
              <span>取消</span>
            </button>
            <button onClick={handleSubmitRecord} disabled={submitting}
              className="btn-luxury flex-1 h-10 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50">
              <span>{submitting ? '保存中...' : '保存并完成就诊'}</span>
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DoctorAppointmentsPage;
