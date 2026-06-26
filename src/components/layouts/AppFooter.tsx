import React from 'react';
import { Link } from 'react-router-dom';

const AppFooter: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#1A1A1A] text-white/60 mt-auto">
      {/* 主内容区 */}
      <div className="px-6 md:px-12 pt-12 pb-10 grid grid-cols-1 md:grid-cols-3 gap-10">

        {/* 品牌区 */}
        <div className="md:col-span-1">
          <div className="w-8 h-px bg-[#D4AF37] mb-5" />
          <p className="text-[11px] uppercase tracking-[0.3em] text-white/40 font-sans mb-2">
            医疗预约系统
          </p>
          <h3 className="font-serif text-xl text-white leading-tight mb-4">
            浩源工作室
          </h3>
          <p className="text-sm font-sans text-white/50 leading-relaxed max-w-xs">
            专注医疗数字化服务，致力于为患者提供便捷、高效的在线预约就医体验。
          </p>
        </div>

        {/* 快速链接 */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-white/40 font-sans mb-5">
            快速链接
          </p>
          <ul className="space-y-3">
            {[
              { label: '首页', path: '/patient' },
              { label: '找医生', path: '/patient/doctors' },
              { label: '我的预约', path: '/patient/appointments' },
              { label: '就诊记录', path: '/patient/records' },
              { label: '个人中心', path: '/patient/profile' },
            ].map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className="text-sm font-sans text-white/50 hover:text-[#D4AF37] transition-colors duration-300 flex items-center gap-2 group"
                >
                  <span className="w-3 h-px bg-white/20 group-hover:bg-[#D4AF37] group-hover:w-4 transition-all duration-300 shrink-0" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 联系方式 */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-white/40 font-sans mb-5">
            联系我们
          </p>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center">
                {/* 微信图标 (SVG inline) */}
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#D4AF37]" xmlns="http://www.w3.org/2000/svg">
                  <path d="M8.7 10.3c.5 0 .9-.4.9-.9s-.4-.9-.9-.9-.9.4-.9.9.4.9.9.9zm4.6 0c.5 0 .9-.4.9-.9s-.4-.9-.9-.9-.9.4-.9.9.4.9.9.9zM12 2C6.5 2 2 6 2 11c0 2.7 1.2 5.1 3.2 6.8l-.8 2.9 3.2-1.6c1.3.4 2.6.6 4 .6 5.5 0 10-4 10-9S17.5 2 12 2zm0 16c-1.3 0-2.6-.3-3.8-.7l-.3-.1-2 1 .5-1.9-.2-.2C4.5 14.9 3.4 13.1 3.4 11 3.4 6.8 7.3 3.4 12 3.4s8.6 3.4 8.6 7.6-3.9 7-8.6 7z"/>
                </svg>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-sans mb-0.5">微信</p>
                <p className="text-sm font-sans text-white/70 select-all">yhy737690975</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#D4AF37]" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15H9V8h2v9zm4 0h-2V8h2v9z" />
                </svg>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-sans mb-0.5">关于我们</p>
                <p className="text-sm font-sans text-white/70">浩源工作室</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#D4AF37]" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 1C7 1 3 5 3 10c0 6.6 9 13 9 13s9-6.4 9-13c0-5-4-9-9-9zm0 12.5c-1.9 0-3.5-1.6-3.5-3.5S10.1 6.5 12 6.5s3.5 1.6 3.5 3.5-1.6 3.5-3.5 3.5z"/>
                </svg>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/30 font-sans mb-0.5">服务时间</p>
                <p className="text-sm font-sans text-white/70">周一至周日 08:00 — 18:00</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* 底部版权栏 */}
      <div className="border-t border-white/10 px-6 md:px-12 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-xs font-sans text-white/30 tracking-wide">
          © {year} 浩源工作室 · 医疗预约系统  版权所有
        </p>
        <div className="flex items-center gap-6">
          {['隐私政策', '服务条款', '帮助中心'].map((label) => (
            <span
              key={label}
              className="text-xs font-sans text-white/30 hover:text-white/60 transition-colors duration-300 cursor-pointer"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;
