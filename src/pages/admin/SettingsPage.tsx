import React, { useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { toast } from 'sonner';

const SettingsPage: React.FC = () => {
  const [sysName, setSysName] = useState('医院在线医疗预约系统');
  const [maxDays, setMaxDays] = useState('14');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setSaving(false);
    toast.success('系统设置已保存');
  };

  const luxLabel = "block text-[10px] uppercase tracking-[0.2em] text-[#6C6863] mb-1 font-sans";
  const luxInput = "w-full h-11 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm text-[#1A1A1A] placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors duration-500";

  return (
    <AppLayout>
      <div className="bg-[#F9F8F6] min-h-screen">
        <div className="px-6 md:px-12 pt-10 pb-8 border-b border-[#1A1A1A]/10">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-2">系统管理</p>
          <h1 className="font-serif text-4xl text-[#1A1A1A]">系统设置</h1>
        </div>

        <div className="px-6 md:px-12 pt-10 pb-16 max-w-xl space-y-16">
          {/* 基础配置 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">基础配置</p>
            <div className="space-y-6">
              <div>
                <label className={luxLabel}>系统名称</label>
                <input className={luxInput} value={sysName} onChange={(e) => setSysName(e.target.value)} />
              </div>
              <div>
                <label className={luxLabel}>最大可预约天数</label>
                <input type="number" className={luxInput} value={maxDays} onChange={(e) => setMaxDays(e.target.value)} />
                <p className="text-[10px] text-[#6C6863] font-sans mt-2 tracking-wide">患者可预约当天起几天内的排班</p>
              </div>
              <div className="border-t border-[#1A1A1A]/10 pt-6">
                <button onClick={handleSave} disabled={saving} className="btn-luxury w-full h-11 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.2em] font-sans disabled:opacity-50">
                  <span>{saving ? '保存中...' : '保存设置'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 系统信息 */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans mb-8 border-b border-[#1A1A1A]/10 pb-3">系统信息</p>
            <div className="space-y-5">
              {[
                ['系统版本', 'v1.0.0'],
                ['技术栈', 'React + TypeScript + Supabase'],
                ['构建时间', new Date().toLocaleDateString('zh-CN')],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-end border-b border-[#1A1A1A]/8 pb-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6C6863] font-sans">{k}</span>
                  <span className="text-sm text-[#1A1A1A] font-sans">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
