import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import StatusBadge from '@/components/common/StatusBadge';
import { getMyAppointments, updateAppointmentStatus } from '@/services/api';
import type { Appointment } from '@/types';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const AppointmentsPage: React.FC = () => {
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  const load = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try { setAppointments(await getMyAppointments(profile.id)); }
    catch { toast.error('加载预约记录失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [profile?.id]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await updateAppointmentStatus(cancelTarget.id, 'cancelled');
      toast.success('预约已取消');
      setCancelTarget(null);
      load();
    } catch { toast.error('取消预约失败'); }
  };

  const active = appointments.filter(a => a.status === 'pending' || a.status === 'confirmed');
  const history = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  const AppointmentRow = ({ appt }: { appt: Appointment }) => {
    const doctor = appt.doctor as Appointment['doctor'];
    const canCancel = appt.status === 'pending' || appt.status === 'confirmed';
    return (
      <div className="group flex items-center gap-4 md:gap-6 py-5 border-b border-[#1A1A1A]/10 hover:bg-[#EBE5DE] px-2 transition-colors duration-500">
        <div className="w-10 h-10 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0 group-hover:border-[#D4AF37] transition-colors duration-500">
          <span className="font-serif text-base text-[#1A1A1A]">{doctor?.profile?.full_name?.charAt(0) ?? '医'}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-serif text-base text-[#1A1A1A]">{doctor?.profile?.full_name ?? '—'}</span>
            <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor?.title}</span>
            <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor?.department?.name}</span>
          </div>
          <p className="text-xs text-[#6C6863] mt-1 font-sans tabular-nums">
            {appt.appointment_date} &nbsp;·&nbsp; {appt.time_slot}
          </p>
          {appt.notes && (
            <p className="text-xs text-[#6C6863] mt-1 font-sans line-clamp-1 italic">"{appt.notes}"</p>
          )}
        </div>
        <div className="shrink-0 flex items-center gap-3">
          <StatusBadge status={appt.status} type="appointment" />
          {canCancel && (
            <button
              onClick={() => setCancelTarget(appt)}
              className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] hover:text-[#1A1A1A] font-sans transition-colors duration-300 border-b border-transparent hover:border-[#1A1A1A]"
            >
              取消
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">就医管理</p>
          <div className="flex items-end justify-between">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">我的预约</h1>
            <Link to="/patient/doctors"
              className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#6C6863] hover:text-[#D4AF37] transition-colors font-sans">
              去挂号 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-8 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">还没有预约记录</p>
            </div>
          ) : (
            <div className="space-y-10">
              {active.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37] font-sans mb-4">进行中</p>
                  <div className="border-t border-[#1A1A1A]/10">
                    {active.map(a => <AppointmentRow key={a.id} appt={a} />)}
                  </div>
                </div>
              )}
              {history.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-4">历史记录</p>
                  <div className="border-t border-[#1A1A1A]/10 opacity-60">
                    {history.map(a => <AppointmentRow key={a.id} appt={a} />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={!!cancelTarget} onOpenChange={(o) => !o && setCancelTarget(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-[#1A1A1A]">确认取消预约</AlertDialogTitle>
            <AlertDialogDescription className="text-[#6C6863] font-sans text-sm">
              您确定要取消 {cancelTarget?.appointment_date} {cancelTarget?.time_slot} 的预约吗？取消后不可恢复。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="btn-secondary-luxury flex-1 h-10 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans bg-transparent hover:bg-transparent">
              <span>返回</span>
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancel}
              className="btn-luxury flex-1 h-10 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans hover:bg-[#1A1A1A]"
            >
              <span>确认取消</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default AppointmentsPage;
