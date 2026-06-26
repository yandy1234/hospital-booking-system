import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { getDepartments } from '@/services/api';
import type { Department } from '@/types';

/* 将用户名（含中文）转为安全的 email 前缀 */
function usernameToEmail(username: string): string {
  return encodeURIComponent(username).replace(/%/g, '_') + '@miaoda.com';
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [tab, setTab] = useState<'login' | 'register'>('login');

  // 登录表单
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // 注册表单
  const [regRole, setRegRole] = useState<'patient' | 'doctor'>('patient');
  const [regForm, setRegForm] = useState({
    username: '', password: '', confirmPassword: '',
    full_name: '', gender: '', age: '',
    phone: '', id_card: '',
    title: '', department_id: '', specialty: '', bio: '',
  });
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [deptsLoaded, setDeptsLoaded] = useState(false);

  const loadDepartments = async () => {
    if (deptsLoaded) return;
    try {
      const data = await getDepartments();
      setDepartments(data);
      setDeptsLoaded(true);
    } catch {
      toast.error('加载科室列表失败');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.username || !loginForm.password) {
      toast.error('请填写用户名和密码');
      return;
    }
    setLoginLoading(true);
    try {
      const email = usernameToEmail(loginForm.username);
      const { error } = await supabase.auth.signInWithPassword({ email, password: loginForm.password });
      if (error) { toast.error('用户名或密码错误，请重试'); return; }
      await refreshProfile();
      toast.success('登录成功');
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (prof?.role === 'patient') navigate('/patient');
        else if (prof?.role === 'doctor') navigate('/doctor/schedules');
        else if (prof?.role === 'admin') navigate('/admin/users');
        else navigate('/patient');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.username || !regForm.password || !regForm.full_name) {
      toast.error('请填写必填项'); return;
    }
    if (regForm.password.length < 6) {
      toast.error('密码长度不能少于6位'); return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      toast.error('两次输入的密码不一致'); return;
    }
    if (!agreed) {
      toast.error('请先阅读并同意用户协议和隐私政策'); return;
    }
    if (regRole === 'doctor' && !regForm.department_id) {
      toast.error('请选择所在科室'); return;
    }
    setRegLoading(true);
    try {
      const email = usernameToEmail(regForm.username);
      const metadata: Record<string, unknown> = {
        role: regRole,
        full_name: regForm.full_name,
        gender: regForm.gender || undefined,
        age: regForm.age ? parseInt(regForm.age) : undefined,
        phone: regForm.phone || undefined,
        id_card: regForm.id_card || undefined,
      };
      const { data, error } = await supabase.auth.signUp({ email, password: regForm.password, options: { data: metadata } });
      if (error) {
        toast.error(error.message.includes('already registered') ? '该用户名已被注册，请更换' : error.message);
        return;
      }
      if (regRole === 'doctor' && data.user) {
        await supabase.from('doctors').insert({
          id: data.user.id,
          department_id: regForm.department_id,
          title: regForm.title || '主治医师',
          specialty: regForm.specialty || null,
          bio: regForm.bio || null,
          status: 'pending',
        });
        toast.success('注册成功！医生账号正在审核中，请等待管理员审核后登录');
        await supabase.auth.signOut();
      } else {
        toast.success('注册成功，已自动登录');
        await refreshProfile();
        navigate('/patient');
      }
    } finally {
      setRegLoading(false);
    }
  };

  /* ── Luxury underline input ── */
  const luxInput = "w-full h-12 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm text-[#1A1A1A] placeholder:font-serif placeholder:italic placeholder:text-[#6C6863] focus:outline-none focus:border-[#D4AF37] transition-colors duration-500";
  const luxLabel = "block text-[10px] uppercase tracking-[0.25em] text-[#6C6863] mb-1 font-sans";

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex relative overflow-hidden">

      {/* 装饰竖线 */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 bottom-0 w-px bg-[#1A1A1A]/10" style={{ left: '25%' }} />
        <div className="absolute top-0 bottom-0 w-px bg-[#1A1A1A]/10" style={{ left: '50%' }} />
        <div className="absolute top-0 bottom-0 w-px bg-[#1A1A1A]/10" style={{ left: '75%' }} />
      </div>

      {/* 左侧品牌区 */}
      <div className="hidden lg:flex flex-col justify-end w-1/2 bg-[#1A1A1A] px-16 pb-20 pt-16 relative overflow-hidden">
        {/* 装饰横线 */}
        <div className="absolute top-16 left-16 w-12 h-px bg-[#D4AF37]" />
        <p className="text-[10px] uppercase tracking-[0.3em] text-[#F9F8F6]/50 mb-8 font-sans">
          医疗预约系统 &nbsp;/&nbsp; Since 2024
        </p>
        <h1 className="font-serif text-6xl text-[#F9F8F6] leading-[1.05] mb-8 text-balance">
          在家预约，<br />
          <span className="italic text-[#D4AF37]">从容</span>就医
        </h1>
        <p className="text-[#F9F8F6]/60 text-base leading-relaxed max-w-xs font-sans">
          足不出户轻松选医生、约时间，省去排队烦恼，让就医更从容。
        </p>
        <div className="mt-16 border-t border-[#F9F8F6]/10 pt-8 grid grid-cols-3 gap-8">
          {[
            { num: '12+', label: '专业科室' },
            { num: '50+', label: '资深医生' },
            { num: '万+', label: '服务患者' },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-serif text-3xl text-[#F9F8F6]">{s.num}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#F9F8F6]/40 mt-1 font-sans">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 右侧表单区 */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-16 lg:px-20 py-16 relative z-10">

        {/* Mobile 品牌 */}
        <div className="lg:hidden mb-12">
          <div className="w-8 h-px bg-[#D4AF37] mb-4" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#6C6863] font-sans">医疗预约系统</p>
        </div>

        {/* Tab 切换 */}
        <div className="mb-10 flex gap-8 border-b border-[#1A1A1A]/10">
          {(['login', 'register'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`pb-4 text-xs uppercase tracking-[0.25em] font-sans transition-colors duration-300 relative ${
                tab === t ? 'text-[#1A1A1A]' : 'text-[#6C6863] hover:text-[#1A1A1A]'
              }`}
            >
              {t === 'login' ? '登  录' : '注  册'}
              {tab === t && <span className="absolute bottom-0 left-0 right-0 h-px bg-[#D4AF37]" />}
            </button>
          ))}
        </div>

        <div className="max-w-sm w-full">
          {tab === 'login' ? (
            /* ── 登录 ── */
            <form onSubmit={handleLogin} className="space-y-8">
              <div>
                <h2 className="font-serif text-4xl text-[#1A1A1A] leading-tight mb-1">欢迎回来</h2>
                <p className="text-[#6C6863] text-sm font-sans">使用您的账号登录</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className={luxLabel}>用户名</label>
                  <input
                    className={luxInput}
                    placeholder="请输入用户名（支持中文）"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm(f => ({ ...f, username: e.target.value }))}
                  />
                </div>
                <div>
                  <label className={luxLabel}>密码</label>
                  <div className="relative">
                    <input
                      className={luxInput + ' pr-8'}
                      type={showLoginPwd ? 'text' : 'password'}
                      placeholder="请输入密码"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm(f => ({ ...f, password: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-[#6C6863] hover:text-[#1A1A1A] transition-colors"
                      onClick={() => setShowLoginPwd(!showLoginPwd)}
                    >
                      {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="btn-luxury w-full h-12 bg-[#1A1A1A] text-[#F9F8F6] text-xs uppercase tracking-[0.2em] font-sans disabled:opacity-50"
              >
                <span>{loginLoading ? '登录中...' : '立即登录'}</span>
              </button>
            </form>
          ) : (
            /* ── 注册 ── */
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <h2 className="font-serif text-4xl text-[#1A1A1A] leading-tight mb-1">创建账号</h2>
                <p className="text-[#6C6863] text-sm font-sans">选择您的角色完成注册</p>
              </div>

              {/* 角色选择 */}
              <div className="flex gap-4">
                {(['patient', 'doctor'] as const).map((r) => (
                  <button
                    key={r} type="button"
                    onClick={() => { setRegRole(r); if (r === 'doctor') loadDepartments(); }}
                    className={`flex-1 h-10 text-xs uppercase tracking-[0.2em] font-sans border transition-all duration-300 ${
                      regRole === r
                        ? 'bg-[#1A1A1A] text-[#F9F8F6] border-[#1A1A1A]'
                        : 'bg-transparent text-[#6C6863] border-[#1A1A1A]/30 hover:border-[#1A1A1A]'
                    }`}
                  >{r === 'patient' ? '患  者' : '医  生'}</button>
                ))}
              </div>

              {/* 用户名 */}
              <div>
                <label className={luxLabel}>用户名 <span className="text-[#6C6863]">*</span></label>
                <input className={luxInput} placeholder="支持中文、字母、数字"
                  value={regForm.username}
                  onChange={(e) => setRegForm(f => ({ ...f, username: e.target.value }))} />
              </div>

              {/* 姓名 */}
              <div>
                <label className={luxLabel}>真实姓名 <span className="text-[#6C6863]">*</span></label>
                <input className={luxInput} placeholder="请输入真实姓名"
                  value={regForm.full_name}
                  onChange={(e) => setRegForm(f => ({ ...f, full_name: e.target.value }))} />
              </div>

              {/* 性别 + 年龄/职称 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={luxLabel}>性别</label>
                  <Select value={regForm.gender} onValueChange={(v) => setRegForm(f => ({ ...f, gender: v }))}>
                    <SelectTrigger className="h-12 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]">
                      <SelectValue placeholder="选择性别" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">男</SelectItem>
                      <SelectItem value="female">女</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {regRole === 'patient' ? (
                  <div>
                    <label className={luxLabel}>年龄</label>
                    <input className={luxInput} type="number" placeholder="年龄"
                      value={regForm.age}
                      onChange={(e) => setRegForm(f => ({ ...f, age: e.target.value }))} />
                  </div>
                ) : (
                  <div>
                    <label className={luxLabel}>职称</label>
                    <Select value={regForm.title} onValueChange={(v) => setRegForm(f => ({ ...f, title: v }))}>
                      <SelectTrigger className="h-12 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]">
                        <SelectValue placeholder="职称" />
                      </SelectTrigger>
                      <SelectContent>
                        {['住院医师','主治医师','副主任医师','主任医师','教授'].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {regRole === 'patient' && (
                <>
                  <div>
                    <label className={luxLabel}>手机号</label>
                    <input className={luxInput} placeholder="请输入手机号"
                      value={regForm.phone} onChange={(e) => setRegForm(f => ({ ...f, phone: e.target.value }))} />
                  </div>
                  <div>
                    <label className={luxLabel}>身份证号</label>
                    <input className={luxInput} placeholder="请输入身份证号"
                      value={regForm.id_card} onChange={(e) => setRegForm(f => ({ ...f, id_card: e.target.value }))} />
                  </div>
                </>
              )}

              {regRole === 'doctor' && (
                <>
                  <div>
                    <label className={luxLabel}>所在科室 <span className="text-[#6C6863]">*</span></label>
                    <Select value={regForm.department_id} onValueChange={(v) => setRegForm(f => ({ ...f, department_id: v }))}>
                      <SelectTrigger className="h-12 bg-transparent border-0 border-b border-[#1A1A1A] px-0 text-sm focus:ring-0 focus:border-[#D4AF37]">
                        <SelectValue placeholder="请选择科室" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className={luxLabel}>擅长领域</label>
                    <input className={luxInput} placeholder="如：高血压、糖尿病"
                      value={regForm.specialty} onChange={(e) => setRegForm(f => ({ ...f, specialty: e.target.value }))} />
                  </div>
                  <div>
                    <label className={luxLabel}>个人简介</label>
                    <input className={luxInput} placeholder="简要介绍执业经历"
                      value={regForm.bio} onChange={(e) => setRegForm(f => ({ ...f, bio: e.target.value }))} />
                  </div>
                </>
              )}

              {/* 密码 */}
              <div>
                <label className={luxLabel}>密码 <span className="text-[#6C6863]">*</span></label>
                <div className="relative">
                  <input className={luxInput + ' pr-8'}
                    type={showRegPwd ? 'text' : 'password'} placeholder="至少6位"
                    value={regForm.password}
                    onChange={(e) => setRegForm(f => ({ ...f, password: e.target.value }))} />
                  <button type="button"
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#6C6863]"
                    onClick={() => setShowRegPwd(!showRegPwd)}>
                    {showRegPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className={luxLabel}>确认密码 <span className="text-[#6C6863]">*</span></label>
                <input className={luxInput} type="password" placeholder="再次输入密码"
                  value={regForm.confirmPassword}
                  onChange={(e) => setRegForm(f => ({ ...f, confirmPassword: e.target.value }))} />
              </div>

              {/* 协议 */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 shrink-0 accent-[#1A1A1A]" />
                <span className="text-xs text-[#6C6863] leading-relaxed font-sans">
                  我已阅读并同意
                  <span className="text-[#1A1A1A] underline mx-1 cursor-pointer">《用户服务协议》</span>
                  和
                  <span className="text-[#1A1A1A] underline mx-1 cursor-pointer">《隐私政策》</span>
                </span>
              </label>

              <button
                type="submit" disabled={regLoading}
                className="btn-luxury w-full h-12 bg-[#1A1A1A] text-[#F9F8F6] text-xs uppercase tracking-[0.2em] font-sans disabled:opacity-50"
              >
                <span>{regLoading ? '注册中...' : '立即注册'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
