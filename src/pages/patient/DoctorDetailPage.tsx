import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getDoctorById, getSchedulesByDoctor, createAppointment } from '@/services/api';
import { supabase } from '@/db/supabase';
import type { DoctorWithProfile, Schedule } from '@/types';
import { GENDER_MAP } from '@/types';
import { cn } from '@/lib/utils';

const DoctorDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const [doctor, setDoctor] = useState<DoctorWithProfile | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateOffset, setDateOffset] = useState(0);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [notes, setNotes] = useState('');
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const [aiResult, setAiResult] = useState<{ status: string; message: string } | null>(null);

  const getDates = (offset: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + offset * 7 + i);
      return d;
    });

  const weekDates = getDates(dateOffset);
  const startDate = weekDates[0].toISOString().slice(0, 10);
  const endDate = weekDates[6].toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  useEffect(() => {
    if (!id) return;
    getDoctorById(id)
      .then(setDoctor)
      .catch(() => { toast.error('医生不存在'); navigate('/patient/doctors'); });
  }, [id, navigate]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getSchedulesByDoctor(id, startDate, endDate)
      .then(setSchedules)
      .catch(() => toast.error('加载排班失败'))
      .finally(() => setLoading(false));
  }, [id, startDate, endDate]);

  const allSlots = [
    '08:00-08:30', '08:30-09:00', '09:00-09:30', '09:30-10:00',
    '10:00-10:30', '10:30-11:00', '11:00-11:30', '11:30-12:00',
    '14:00-14:30', '14:30-15:00', '15:00-15:30', '15:30-16:00',
    '16:00-16:30', '16:30-17:00',
  ];

  const getScheduleForSlot = (date: string, slot: string) =>
    schedules.find(s => s.schedule_date === date && s.time_slot === slot);

  const handleBook = async () => {
    if (!selectedSchedule || !profile?.id || !doctor) return;
    setBooking(true);
    try {
      const appt = await createAppointment({
        patient_id: profile.id,
        doctor_id: doctor.id,
        schedule_id: selectedSchedule.id,
        appointment_date: selectedSchedule.schedule_date,
        time_slot: selectedSchedule.time_slot,
        notes: notes || undefined,
      });

      // 如果是AI医生，调用Edge Function自动审核
      if (doctor.is_ai && appt?.id) {
        const { data: reviewData } = await supabase.functions.invoke('ai-auto-review', {
          body: { appointment_id: appt.id },
          method: 'POST',
        });
        if (reviewData?.reviewed) {
          setAiResult({ status: reviewData.status, message: reviewData.message });
        } else {
          setBooked(true);
        }
      } else {
        setBooked(true);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('duplicate') || msg.includes('unique')) {
        toast.error('您已预约该时间段');
      } else {
        toast.error('挂号失败，请重试');
      }
    } finally {
      setBooking(false);
    }
  };

  const handleBookSuccess = () => {
    setSelectedSchedule(null);
    setNotes('');
    setBooked(false);
    getSchedulesByDoctor(id!, startDate, endDate).then(setSchedules);
    navigate('/patient/appointments');
  };

  if (!doctor) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-40">
          <div className="w-5 h-5 border border-[#1A1A1A] border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">

        {/* 医生信息区 */}
        <div className="px-6 md:px-12 pt-10 pb-10 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-6" />
          <div className="flex gap-6 items-start">
            <div className="w-16 h-16 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0">
              <span className="font-serif text-2xl text-[#1A1A1A]">
                {doctor.profile?.full_name?.charAt(0) ?? '医'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-3 flex-wrap mb-1">
                <h1 className="font-serif text-3xl text-[#1A1A1A]">{doctor.profile?.full_name}</h1>
                {doctor.profile?.gender && (
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">
                    {GENDER_MAP[doctor.profile.gender]}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{doctor.title}</span>
                <span className="text-[#6C6863]/30">|</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] font-sans">{doctor.department?.name}</span>
              </div>
              {doctor.specialty && (
                <p className="text-sm text-[#1A1A1A] leading-relaxed mb-2 font-sans">
                  <span className="text-[#6C6863]">擅长  </span>{doctor.specialty}
                </p>
              )}
              {doctor.bio && (
                <p className="text-sm text-[#6C6863] leading-relaxed font-sans max-w-prose">{doctor.bio}</p>
              )}
            </div>
          </div>
        </div>

        {/* 排班预约区 */}
        <div className="px-6 md:px-12 pt-10 pb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-1">在线挂号</p>
              <h2 className="font-serif text-2xl text-[#1A1A1A]">选择就诊时段</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDateOffset(o => o - 1)} disabled={dateOffset <= 0}
                className="w-8 h-8 border border-[#1A1A1A]/20 flex items-center justify-center text-[#6C6863] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans tabular-nums whitespace-nowrap">
                {weekDates[0].getMonth() + 1}/{weekDates[0].getDate()} — {weekDates[6].getMonth() + 1}/{weekDates[6].getDate()}
              </span>
              <button
                onClick={() => setDateOffset(o => o + 1)} disabled={dateOffset >= 1}
                className="w-8 h-8 border border-[#1A1A1A]/20 flex items-center justify-center text-[#6C6863] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-px bg-[#1A1A1A]/10">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 bg-[#F9F8F6] animate-pulse" />)}
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {weekDates.map((d, dayIdx) => {
                const dateStr = d.toISOString().slice(0, 10);
                const isPast = dateStr < today;
                const isToday = dateStr === today;
                const daySchedules = allSlots
                  .map(slot => ({ slot, sch: getScheduleForSlot(dateStr, slot) }))
                  .filter(({ sch }) => sch && sch.is_available);
                if (daySchedules.length === 0 && !isToday) return null;

                return (
                  <div key={dateStr} className={cn('border-b border-[#1A1A1A]/10 py-5', isPast && 'opacity-40')}>
                    <div className="flex items-center gap-4 mb-3">
                      <div className={cn(
                        'text-center shrink-0',
                        isToday ? 'text-[#D4AF37]' : 'text-[#1A1A1A]'
                      )}>
                        <p className="font-serif text-2xl leading-none">{d.getDate()}</p>
                        <p className="text-[9px] uppercase tracking-[0.15em] font-sans mt-0.5">{DAY_NAMES[dayIdx]}</p>
                      </div>
                      <div className="flex-1 flex flex-wrap gap-2">
                        {daySchedules.length === 0 ? (
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">暂无号源</span>
                        ) : daySchedules.map(({ slot, sch }) => {
                          if (!sch) return null;
                          const isFull = sch.booked_count >= sch.max_capacity;
                          const canBook = !isFull && !isPast;
                          return (
                            <button
                              key={slot}
                              disabled={!canBook}
                              onClick={() => canBook && setSelectedSchedule(sch)}
                              className={cn(
                                'h-10 px-3 border text-[10px] font-sans tracking-[0.1em] transition-all duration-300 min-w-[80px]',
                                isFull
                                  ? 'border-[#1A1A1A]/10 text-[#6C6863]/40 cursor-not-allowed'
                                  : 'border-[#1A1A1A]/30 text-[#1A1A1A] hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer'
                              )}
                            >
                              <span className="block">{slot.split('-')[0]}</span>
                              <span className={cn('block text-[9px]', isFull ? 'text-[#6C6863]/30' : 'text-[#6C6863]')}>
                                {isFull ? '已满' : `余${sch.max_capacity - sch.booked_count}号`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
              {weekDates.every(d => {
                const ds = d.toISOString().slice(0, 10);
                return allSlots.every(slot => { const s = getScheduleForSlot(ds, slot); return !s || !s.is_available; });
              }) && (
                <div className="text-center py-16">
                  <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">本周暂无排班</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 预约确认弹窗 */}
      <Dialog open={!!selectedSchedule} onOpenChange={(o) => { if (!o && !booked && !aiResult) setSelectedSchedule(null); }}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#1A1A1A]">
              {aiResult ? (aiResult.status === 'confirmed' ? 'AI 已确认预约' : 'AI 已取消预约') : booked ? '挂号成功' : '确认挂号信息'}
            </DialogTitle>
          </DialogHeader>

          {/* AI审核结果页 */}
          {aiResult ? (
            <div className="py-4 space-y-5">
              <div className={`flex items-start gap-4 p-4 border ${aiResult.status === 'confirmed' ? 'border-[#D4AF37]/50 bg-[#D4AF37]/5' : 'border-[#1A1A1A]/20 bg-[#EBE5DE]/40'}`}>
                <div className={`w-8 h-8 flex items-center justify-center shrink-0 mt-0.5 ${aiResult.status === 'confirmed' ? 'text-[#D4AF37]' : 'text-[#6C6863]'}`}>
                  {aiResult.status === 'confirmed'
                    ? <CheckCircle className="w-5 h-5" />
                    : <span className="font-serif text-xl leading-none">×</span>}
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] font-sans mb-2"
                    style={{ color: aiResult.status === 'confirmed' ? '#D4AF37' : '#6C6863' }}>
                    AI 智能审核结果
                  </p>
                  <p className="text-sm text-[#1A1A1A] font-sans leading-relaxed">{aiResult.message}</p>
                </div>
              </div>
              {aiResult.status === 'confirmed' && (
                <div className="border-t border-[#1A1A1A]/10 pt-4 space-y-3">
                  {[
                    { label: '医生', value: doctor.profile?.full_name },
                    { label: '就诊时间', value: `${selectedSchedule?.schedule_date} ${selectedSchedule?.time_slot}` },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{row.label}</span>
                      <span className="text-sm text-[#1A1A1A] font-sans">{row.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : booked ? (
            /* 普通挂号成功页（非AI医生） */
            <div className="text-center py-6">
              <div className="w-12 h-12 border border-[#D4AF37] flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <p className="font-serif text-xl text-[#1A1A1A] mb-1">挂号成功</p>
              <p className="text-sm text-[#6C6863] font-sans">请按时就诊，如需取消请提前操作</p>
              <div className="border-t border-[#1A1A1A]/10 mt-6 pt-4 space-y-3 text-left">
                {[
                  { label: '医生', value: doctor.profile?.full_name },
                  { label: '就诊时间', value: `${selectedSchedule?.schedule_date} ${selectedSchedule?.time_slot}` },
                ].map(row => (
                  <div key={row.label} className="flex justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{row.label}</span>
                    <span className="text-sm text-[#1A1A1A] font-sans">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : selectedSchedule && (
            /* 填写信息页 */
            <div className="space-y-6">
              <div className="border-t border-[#1A1A1A]/10 pt-4 space-y-3">
                {[
                  { label: '医生', value: `${doctor.profile?.full_name} · ${doctor.title}` },
                  { label: '科室', value: doctor.department?.name },
                  { label: '就诊日期', value: selectedSchedule.schedule_date },
                  { label: '就诊时段', value: selectedSchedule.time_slot },
                ].map(row => (
                  <div key={row.label} className="flex justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{row.label}</span>
                    <span className="text-sm text-[#1A1A1A] font-sans">{row.value}</span>
                  </div>
                ))}
              </div>
              {doctor.is_ai && (
                <div className="flex items-center gap-2 px-3 py-2 bg-[#D4AF37]/8 border border-[#D4AF37]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0" />
                  <p className="text-xs text-[#6C6863] font-sans">此医生由 AI 系统管理，提交后将自动审核预约</p>
                </div>
              )}
              <div>
                <label className={luxLabel}>就诊备注（选填）</label>
                <textarea
                  className="w-full h-20 bg-transparent border-b border-[#1A1A1A] text-sm text-[#1A1A1A] placeholder:text-[#6C6863] placeholder:font-serif placeholder:italic focus:outline-none focus:border-[#D4AF37] resize-none transition-colors duration-500 font-sans px-0 py-2"
                  placeholder="请简述您的症状或就诊目的..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-3 pt-2">
            {(booked || aiResult) ? (
              <button
                onClick={handleBookSuccess}
                className="btn-luxury w-full h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[11px] uppercase tracking-[0.2em] font-sans"
              >
                <span>查看我的预约</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => setSelectedSchedule(null)}
                  className="btn-secondary-luxury flex-1 h-11 border border-[#1A1A1A] text-[#1A1A1A] text-[11px] uppercase tracking-[0.2em] font-sans"
                >
                  <span>取消</span>
                </button>
                <button
                  onClick={handleBook} disabled={booking}
                  className="btn-luxury flex-1 h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[11px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"
                >
                  <span>{booking ? 'AI审核中...' : '确认挂号'}</span>
                </button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default DoctorDetailPage;
