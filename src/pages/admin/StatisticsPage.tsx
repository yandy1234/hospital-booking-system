import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAppointmentStats, getAllAppointments } from '@/services/api';
import type { Appointment } from '@/types';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Calendar, CheckCircle, Clock, XCircle, Activity } from 'lucide-react';

const COLORS = {
  pending: 'hsl(var(--warning))',
  confirmed: 'hsl(var(--info))',
  completed: 'hsl(var(--success))',
  cancelled: 'hsl(var(--muted-foreground))',
};

const StatisticsPage: React.FC = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 });
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('7');

  useEffect(() => {
    Promise.all([getAppointmentStats(), getAllAppointments()])
      .then(([s, a]) => { setStats(s); setAppointments(a); })
      .catch(() => toast.error('加载统计数据失败'))
      .finally(() => setLoading(false));
  }, []);

  const getChartData = () => {
    const days = parseInt(range);
    const result: { date: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const count = appointments.filter(a => a.appointment_date === dateStr).length;
      result.push({ date: `${d.getMonth() + 1}/${d.getDate()}`, count });
    }
    return result;
  };
  const chartData = getChartData();

  const deptStats = appointments.reduce<Record<string, number>>((acc, a) => {
    const deptName = (a.doctor as Appointment['doctor'])?.department?.name ?? '未知';
    acc[deptName] = (acc[deptName] ?? 0) + 1;
    return acc;
  }, {});
  const deptChartData = Object.entries(deptStats).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count }));

  const statCards = [
    { label: '总预约数', value: stats.total, icon: <Calendar className="w-4 h-4" /> },
    { label: '待确认', value: stats.pending, icon: <Clock className="w-4 h-4" /> },
    { label: '已确认', value: stats.confirmed, icon: <CheckCircle className="w-4 h-4" /> },
    { label: '已就诊', value: stats.completed, icon: <Activity className="w-4 h-4" /> },
    { label: '已取消', value: stats.cancelled, icon: <XCircle className="w-4 h-4" /> },
  ];

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">系统概览</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">预约统计</h1>
        </div>

        <div className="px-6 md:px-12 pt-8 pb-16 space-y-10">
          {/* 统计卡片 */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-0 border border-[#1A1A1A]/10">
            {statCards.map((card, i) => (
              <div key={card.label} className={`p-6 flex flex-col gap-3 ${i < 4 ? 'border-r border-[#1A1A1A]/10' : ''}`}>
                <div className="text-[#6C6863]">{card.icon}</div>
                <p className="font-serif text-3xl text-[#1A1A1A] leading-none">
                  {loading ? <span className="block w-10 h-8 bg-[#EBE5DE] animate-pulse" /> : card.value}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{card.label}</p>
              </div>
            ))}
          </div>

          {/* 图表区 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-[#1A1A1A]/10 p-6">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863] font-sans mb-1">趋势分析</p>
                  <p className="font-serif text-xl text-[#1A1A1A]">预约趋势</p>
                </div>
                <Select value={range} onValueChange={setRange}>
                  <SelectTrigger className="w-24 h-8 bg-transparent border-0 border-b border-[#1A1A1A] text-xs tracking-[0.1em] focus:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">近7天</SelectItem>
                    <SelectItem value="14">近14天</SelectItem>
                    <SelectItem value="30">近30天</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6C6863', fontFamily: 'Inter' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#6C6863', fontFamily: 'Inter' }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#1A1A1A', border: 'none', color: '#F9F8F6', fontFamily: 'Inter', fontSize: 12 }} />
                    <Bar dataKey="count" name="预约数" fill="#D4AF37" radius={[0, 0, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="border border-[#1A1A1A]/10 p-6">
              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863] font-sans mb-1">科室分布</p>
                <p className="font-serif text-xl text-[#1A1A1A]">科室预约分布</p>
              </div>
              <div className="w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={deptChartData} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#6C6863', fontFamily: 'Inter' }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6C6863', fontFamily: 'Inter' }} width={60} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#1A1A1A', border: 'none', color: '#F9F8F6', fontFamily: 'Inter', fontSize: 12 }} />
                    <Bar dataKey="count" name="预约数" radius={[0, 0, 0, 0]}>
                      {deptChartData.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? '#D4AF37' : '#1A1A1A'} opacity={1 - i * 0.08} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default StatisticsPage;
