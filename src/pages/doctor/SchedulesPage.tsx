import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { getSchedulesByDoctor, createSchedule, deleteSchedule, updateSchedule } from '@/services/api';
import type { Schedule } from '@/types';
import { TIME_SLOTS } from '@/types';

const SchedulesPage: React.FC = () => {
  const { profile } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [addDialog, setAddDialog] = useState(false);
  const [addForm, setAddForm] = useState({ date: '', time_slot: '' });
  const [adding, setAdding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);

  const getWeekDates = (offset: number) => {
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1) + offset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const weekDates = getWeekDates(weekOffset);
  const startDate = weekDates[0].toISOString().slice(0, 10);
  const endDate = weekDates[6].toISOString().slice(0, 10);
  const DAY_NAMES = ['一', '二', '三', '四', '五', '六', '日'];
  const today = new Date().toISOString().slice(0, 10);

  const load = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try { setSchedules(await getSchedulesByDoctor(profile.id, startDate, endDate)); }
    catch { toast.error('加载排班失败'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [profile?.id, startDate, endDate]);

  const handleAdd = async () => {
    if (!addForm.date || !addForm.time_slot) { toast.error('请选择日期和时间段'); return; }
    if (!profile?.id) return;
    setAdding(true);
    try {
      await createSchedule({ doctor_id: profile.id, schedule_date: addForm.date, time_slot: addForm.time_slot });
      toast.success('排班添加成功'); setAddDialog(false); setAddForm({ date: '', time_slot: '' }); load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      toast.error(msg.includes('unique') || msg.includes('duplicate') ? '该时间段排班已存在' : '添加排班失败');
    } finally { setAdding(false); }
  };

  const handleToggleAvailable = async (sch: Schedule) => {
    try {
      await updateSchedule(sch.id, { is_available: !sch.is_available });
      toast.success(sch.is_available ? '已标记为不可预约' : '已标记为可预约'); load();
    } catch { toast.error('操作失败'); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await deleteSchedule(deleteTarget.id); toast.success('排班已删除'); setDeleteTarget(null); load(); }
    catch { toast.error('删除失败，该时间段可能已有预约'); }
  };

  const scheduleMap: Record<string, Schedule[]> = {};
  schedules.forEach(s => {
    if (!scheduleMap[s.schedule_date]) scheduleMap[s.schedule_date] = [];
    scheduleMap[s.schedule_date].push(s);
  });

  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        {/* 页头 */}
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">出诊管理</p>
          <div className="flex items-end justify-between">
            <h1 className="font-serif text-4xl text-[#1A1A1A]">排班管理</h1>
            <button onClick={() => setAddDialog(true)}
              className="btn-luxury h-9 px-5 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans flex items-center gap-1.5">
              <Plus className="w-3 h-3" /><span>添加排班</span>
            </button>
          </div>
        </div>

        <div className="px-6 md:px-12 pt-6 pb-16">
          {/* 周导航 */}
          <div className="flex items-center justify-between mb-8 border-b border-[#1A1A1A]/10 pb-4">
            <button
              onClick={() => setWeekOffset(o => o - 1)} disabled={weekOffset <= 0}
              className="text-[#6C6863] hover:text-[#1A1A1A] disabled:opacity-30 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#1A1A1A] font-sans tabular-nums">
              {weekDates[0].getMonth() + 1}/{weekDates[0].getDate()} — {weekDates[6].getMonth() + 1}/{weekDates[6].getDate()}
            </p>
            <button
              onClick={() => setWeekOffset(o => o + 1)} disabled={weekOffset >= 3}
              className="text-[#6C6863] hover:text-[#1A1A1A] disabled:opacity-30 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* 排班列表 */}
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-20 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />)}
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {weekDates.map((d, i) => {
                const dateStr = d.toISOString().slice(0, 10);
                const isPast = dateStr < today;
                const isToday = dateStr === today;
                const daySchedules = scheduleMap[dateStr] ?? [];

                return (
                  <div key={dateStr}
                    className={`border-b border-[#1A1A1A]/10 py-5 flex gap-6 items-start ${isPast ? 'opacity-40' : ''}`}>
                    {/* 日期列 */}
                    <div className="w-14 shrink-0 text-center">
                      <p className={`font-serif text-2xl leading-none ${isToday ? 'text-[#D4AF37]' : 'text-[#1A1A1A]'}`}>{d.getDate()}</p>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans mt-1">周{DAY_NAMES[i]}</p>
                      {isToday && <div className="w-4 h-px bg-[#D4AF37] mx-auto mt-2" />}
                    </div>

                    {/* 时间段 */}
                    <div className="flex-1 min-w-0">
                      {daySchedules.length === 0 ? (
                        <p className="text-[10px] text-[#6C6863]/60 font-sans uppercase tracking-[0.15em] pt-2">暂无排班</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {daySchedules.map((sch) => (
                            <div key={sch.id}
                              className={`flex items-center gap-2 px-3 py-2 border text-xs font-sans transition-colors duration-300 ${
                                sch.is_available
                                  ? 'border-[#D4AF37]/50 bg-[#D4AF37]/5 text-[#1A1A1A]'
                                  : 'border-[#1A1A1A]/15 bg-[#EBE5DE]/40 text-[#6C6863]'
                              }`}>
                              <span className="tracking-wide">{sch.time_slot}</span>
                              <span className="text-[10px] font-sans">{sch.booked_count}/{sch.max_capacity}</span>
                              {!isPast && (
                                <>
                                  <button
                                    onClick={() => handleToggleAvailable(sch)}
                                    title={sch.is_available ? '标记不可预约' : '标记可预约'}
                                    className={`w-2.5 h-2.5 rounded-full border transition-colors ${sch.is_available ? 'bg-[#D4AF37] border-[#D4AF37]' : 'bg-transparent border-[#6C6863]'}`}
                                  />
                                  {sch.booked_count === 0 && (
                                    <button onClick={() => setDeleteTarget(sch)} className="text-[#6C6863] hover:text-[#1A1A1A] transition-colors ml-0.5">
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 添加排班弹窗 */}
      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-sm bg-[#F9F8F6] border-[#1A1A1A]">
          <DialogHeader><DialogTitle className="font-serif text-2xl text-[#1A1A1A]">添加排班</DialogTitle></DialogHeader>
          <div className="space-y-5">
            <div>
              <label className={luxLabel}>就诊日期</label>
              <Select value={addForm.date} onValueChange={(v) => setAddForm(f => ({ ...f, date: v }))}>
                <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]"><SelectValue placeholder="请选择日期" /></SelectTrigger>
                <SelectContent>{availableDates.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className={luxLabel}>时间段</label>
              <Select value={addForm.time_slot} onValueChange={(v) => setAddForm(f => ({ ...f, time_slot: v }))}>
                <SelectTrigger className="h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]"><SelectValue placeholder="请选择时间段" /></SelectTrigger>
                <SelectContent>{TIME_SLOTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-3 pt-2">
            <button onClick={() => setAddDialog(false)} className="flex-1 h-10 border border-[#1A1A1A] text-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] font-sans"><span>取消</span></button>
            <button onClick={handleAdd} disabled={adding} className="flex-1 h-10 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50"><span>{adding ? '添加中...' : '确认添加'}</span></button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg bg-[#F9F8F6] border-[#1A1A1A]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-[#1A1A1A]">确认删除排班</AlertDialogTitle>
            <AlertDialogDescription className="text-[#6C6863] font-sans text-sm">
              确定删除 {deleteTarget?.schedule_date} {deleteTarget?.time_slot} 的排班吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#1A1A1A] text-[#1A1A1A] bg-transparent hover:bg-[#EBE5DE] text-[10px] uppercase tracking-[0.1em]">取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-[#1A1A1A] text-[#F9F8F6] hover:bg-[#333] text-[10px] uppercase tracking-[0.1em]">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default SchedulesPage;
