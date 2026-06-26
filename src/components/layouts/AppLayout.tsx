import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Menu, LogOut, Home, Calendar, FileText,
  Stethoscope, Settings, BarChart3, Building2, Users,
  ClipboardList, Clock, User,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import AppFooter from '@/components/layouts/AppFooter';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  mobileIcon?: React.ReactNode;
}

const patientNav: NavItem[] = [
  { label: '首页', path: '/patient', icon: <Home className="w-4 h-4" />, mobileIcon: <Home className="w-5 h-5" /> },
  { label: '找医生', path: '/patient/doctors', icon: <Stethoscope className="w-4 h-4" />, mobileIcon: <Stethoscope className="w-5 h-5" /> },
  { label: '我的预约', path: '/patient/appointments', icon: <Calendar className="w-4 h-4" />, mobileIcon: <Calendar className="w-5 h-5" /> },
  { label: '就诊记录', path: '/patient/records', icon: <FileText className="w-4 h-4" /> },
  { label: '个人中心', path: '/patient/profile', icon: <User className="w-4 h-4" />, mobileIcon: <User className="w-5 h-5" /> },
];

const patientMobileBottomNav = patientNav.filter(n =>
  ['/patient', '/patient/doctors', '/patient/appointments', '/patient/profile'].includes(n.path)
);

const doctorNav: NavItem[] = [
  { label: '排班管理', path: '/doctor/schedules', icon: <Clock className="w-4 h-4" />, mobileIcon: <Clock className="w-5 h-5" /> },
  { label: '预约列表', path: '/doctor/appointments', icon: <ClipboardList className="w-4 h-4" />, mobileIcon: <ClipboardList className="w-5 h-5" /> },
  { label: '就诊记录', path: '/doctor/records', icon: <FileText className="w-4 h-4" />, mobileIcon: <FileText className="w-5 h-5" /> },
  { label: '个人信息', path: '/doctor/profile', icon: <User className="w-4 h-4" />, mobileIcon: <User className="w-5 h-5" /> },
];

const adminNav: NavItem[] = [
  { label: '用户管理', path: '/admin/users', icon: <Users className="w-4 h-4" /> },
  { label: '科室管理', path: '/admin/departments', icon: <Building2 className="w-4 h-4" /> },
  { label: '医生管理', path: '/admin/doctors', icon: <Stethoscope className="w-4 h-4" /> },
  { label: '预约统计', path: '/admin/statistics', icon: <BarChart3 className="w-4 h-4" /> },
  { label: '系统设置', path: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
];

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = role === 'patient' ? patientNav : role === 'doctor' ? doctorNav : adminNav;
  const mobileBottomItems = role === 'patient' ? patientMobileBottomNav : role === 'doctor' ? doctorNav : null;
  const roleLabel = role === 'patient' ? '患者' : role === 'doctor' ? '医生' : '管理员';

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== '/patient' && location.pathname.startsWith(path));

  const handleSignOut = async () => {
    await signOut();
    toast.success('已安全退出');
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#1A1A1A]">
      {/* Logo */}
      <div className="px-6 py-7 border-b border-white/10">
        <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-sans mb-1">医疗预约系统</p>
        <p className="font-serif text-lg text-white leading-tight">{roleLabel}工作台</p>
      </div>

      {/* 导航 */}
      <nav className="flex-1 px-4 py-6 space-y-px">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-3 text-sm font-sans transition-colors duration-300 min-h-[44px] border-l-2',
              isActive(item.path)
                ? 'border-[#D4AF37] text-white bg-white/5'
                : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      {/* 用户信息 */}
      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 border border-white/30 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-sans">
              {profile?.full_name?.charAt(0) ?? '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-sans truncate">{profile?.full_name ?? '用户'}</p>
            <p className="text-white/40 text-[10px] uppercase tracking-[0.15em]">{roleLabel}</p>
          </div>
          <button onClick={handleSignOut} className="shrink-0 text-white/30 hover:text-[#D4AF37] transition-colors duration-300 p-1">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F9F8F6]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 shrink-0">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className={cn(
        'flex-1 min-w-0 overflow-x-hidden flex flex-col',
        mobileBottomItems && 'pb-16 lg:pb-0'
      )}>
        {/* Top Header */}
        <header className="h-14 border-b border-[#1A1A1A]/10 bg-[#F9F8F6] flex items-center px-4 gap-3 shrink-0 sticky top-0 z-40">
          {/* Mobile hamburger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button className="lg:hidden shrink-0 text-[#1A1A1A] hover:text-[#D4AF37] transition-colors p-1">
                <Menu className="w-5 h-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-56 bg-[#1A1A1A] border-r-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>

          <div className="flex items-center gap-2 flex-1 min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-[#6C6863] font-sans truncate">
              {navItems.find(n => isActive(n.path))?.label ?? '在线预约'}
            </p>
          </div>

          {/* User info */}
          <button
            onClick={handleSignOut}
            className="shrink-0 flex items-center gap-2 text-[#6C6863] hover:text-[#D4AF37] transition-colors duration-300"
          >
            <span className="hidden md:inline text-xs font-sans">{profile?.full_name ?? '用户'}</span>
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 page-enter">
          {children}
        </main>

        {/* 页脚 — 仅患者端显示 */}
        {role === 'patient' && <AppFooter />}
      </div>

      {/* Mobile Bottom Navigation */}
      {mobileBottomItems && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#F9F8F6] border-t border-[#1A1A1A]/10 flex items-stretch h-16">
          {mobileBottomItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex-1 flex flex-col items-center justify-center gap-1 transition-colors duration-300 min-h-[48px]',
                  active ? 'text-[#1A1A1A]' : 'text-[#6C6863] hover:text-[#1A1A1A]'
                )}
              >
                {active && <span className="absolute top-0 w-6 h-px bg-[#D4AF37]" />}
                {item.mobileIcon ?? item.icon}
                <span className="text-[9px] uppercase tracking-[0.15em] font-sans leading-none">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default AppLayout;
