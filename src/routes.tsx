import React from 'react';
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import ProtectedRoute from '@/components/common/ProtectedRoute';

// 公开页面
import LoginPage from '@/pages/LoginPage';

// 患者端
import PatientHomePage from '@/pages/patient/HomePage';
import DoctorListPage from '@/pages/patient/DoctorListPage';
import DoctorDetailPage from '@/pages/patient/DoctorDetailPage';
import PatientAppointmentsPage from '@/pages/patient/AppointmentsPage';
import PatientRecordsPage from '@/pages/patient/RecordsPage';
import PatientProfilePage from '@/pages/patient/ProfilePage';

// 医生端
import DoctorSchedulesPage from '@/pages/doctor/SchedulesPage';
import DoctorAppointmentsPage from '@/pages/doctor/AppointmentsPage';
import DoctorRecordsPage from '@/pages/doctor/RecordsPage';
import DoctorProfilePage from '@/pages/doctor/ProfilePage';

// 管理员端
import AdminUsersPage from '@/pages/admin/UsersPage';
import AdminDepartmentsPage from '@/pages/admin/DepartmentsPage';
import AdminDoctorsPage from '@/pages/admin/DoctorsPage';
import AdminStatisticsPage from '@/pages/admin/StatisticsPage';
import AdminSettingsPage from '@/pages/admin/SettingsPage';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  // 根路由重定向到登录页
  { name: '首页', path: '/', element: <Navigate to="/login" replace />, public: true },
  { name: '登录/注册', path: '/login', element: <LoginPage />, public: true },

  // 患者端
  { name: '患者首页', path: '/patient', element: <ProtectedRoute requiredRole="patient"><PatientHomePage /></ProtectedRoute> },
  { name: '医生列表', path: '/patient/doctors', element: <ProtectedRoute requiredRole="patient"><DoctorListPage /></ProtectedRoute> },
  { name: '医生详情', path: '/patient/doctors/:id', element: <ProtectedRoute requiredRole="patient"><DoctorDetailPage /></ProtectedRoute> },
  { name: '我的预约', path: '/patient/appointments', element: <ProtectedRoute requiredRole="patient"><PatientAppointmentsPage /></ProtectedRoute> },
  { name: '就诊记录', path: '/patient/records', element: <ProtectedRoute requiredRole="patient"><PatientRecordsPage /></ProtectedRoute> },
  { name: '个人中心', path: '/patient/profile', element: <ProtectedRoute requiredRole="patient"><PatientProfilePage /></ProtectedRoute> },

  // 医生端
  { name: '排班管理', path: '/doctor/schedules', element: <ProtectedRoute requiredRole="doctor"><DoctorSchedulesPage /></ProtectedRoute> },
  { name: '预约列表', path: '/doctor/appointments', element: <ProtectedRoute requiredRole="doctor"><DoctorAppointmentsPage /></ProtectedRoute> },
  { name: '就诊记录', path: '/doctor/records', element: <ProtectedRoute requiredRole="doctor"><DoctorRecordsPage /></ProtectedRoute> },
  { name: '个人信息', path: '/doctor/profile', element: <ProtectedRoute requiredRole="doctor"><DoctorProfilePage /></ProtectedRoute> },

  // 管理员端
  { name: '用户管理', path: '/admin/users', element: <ProtectedRoute requiredRole="admin"><AdminUsersPage /></ProtectedRoute> },
  { name: '科室管理', path: '/admin/departments', element: <ProtectedRoute requiredRole="admin"><AdminDepartmentsPage /></ProtectedRoute> },
  { name: '医生管理', path: '/admin/doctors', element: <ProtectedRoute requiredRole="admin"><AdminDoctorsPage /></ProtectedRoute> },
  { name: '预约统计', path: '/admin/statistics', element: <ProtectedRoute requiredRole="admin"><AdminStatisticsPage /></ProtectedRoute> },
  { name: '系统设置', path: '/admin/settings', element: <ProtectedRoute requiredRole="admin"><AdminSettingsPage /></ProtectedRoute> },
];
