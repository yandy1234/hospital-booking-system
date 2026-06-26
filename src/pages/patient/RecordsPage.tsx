import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import AppLayout from '@/components/layouts/AppLayout';
import { getMyMedicalRecords } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { toast } from 'sonner';

const RecordsPage: React.FC = () => {
  const { profile } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    getMyMedicalRecords(profile.id)
      .then(setRecords)
      .catch(() => toast.error('加载就诊记录失败'))
      .finally(() => setLoading(false));
  }, [profile?.id]);

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">就医档案</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">就诊记录</h1>
        </div>

        <div className="px-6 md:px-12 pt-8 pb-16">
          {loading ? (
            <div className="border-t border-[#1A1A1A]/10">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 border-b border-[#1A1A1A]/10 animate-pulse bg-[#EBE5DE]/30" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-3xl text-[#1A1A1A]/20 mb-3">—</p>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">暂无就诊记录</p>
            </div>
          ) : (
            <div className="border-t border-[#1A1A1A]/10">
              {records.map((record, idx) => {
                const doctor = record.doctor as MedicalRecord['doctor'];
                return (
                  <div key={record.id} className="border-b border-[#1A1A1A]/10 py-8">
                    {/* 头部 */}
                    <div className="flex items-start gap-4 mb-6">
                      <span className="text-[10px] text-[#6C6863] font-sans w-8 shrink-0 text-right tabular-nums pt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="w-10 h-10 border border-[#1A1A1A]/20 flex items-center justify-center shrink-0">
                        <span className="font-serif text-base text-[#1A1A1A]">
                          {doctor?.profile?.full_name?.charAt(0) ?? '医'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="font-serif text-lg text-[#1A1A1A]">{doctor?.profile?.full_name ?? '—'}</span>
                          <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor?.title}</span>
                          <span className="text-[10px] uppercase tracking-[0.15em] text-[#6C6863] font-sans">{doctor?.department?.name}</span>
                        </div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans mt-1 tabular-nums">
                          {record.visit_date}
                        </p>
                      </div>
                    </div>
                    {/* 内容 */}
                    <div className="pl-12 space-y-4">
                      {record.diagnosis && (
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-sans mb-2">诊断结果</p>
                          <p className="text-sm text-[#1A1A1A] font-sans leading-relaxed border-l-2 border-[#D4AF37] pl-4">
                            {record.diagnosis}
                          </p>
                        </div>
                      )}
                      {record.prescription && (
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863] font-sans mb-2">处方信息</p>
                          <p className="text-sm text-[#1A1A1A] font-sans leading-relaxed border-l border-[#1A1A1A]/20 pl-4 whitespace-pre-wrap">
                            {record.prescription}
                          </p>
                        </div>
                      )}
                      {record.notes && (
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.25em] text-[#6C6863] font-sans mb-2">备注</p>
                          <p className="text-sm text-[#6C6863] font-sans leading-relaxed italic">
                            "{record.notes}"
                          </p>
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
    </AppLayout>
  );
};

export default RecordsPage;
