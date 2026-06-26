// =============================================
// 医院在线医疗预约系统 - 类型定义
// =============================================

export type UserRole = 'patient' | 'doctor' | 'admin';
export type DoctorStatus = 'pending' | 'approved' | 'rejected';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type GenderType = 'male' | 'female';

export interface Department {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  gender: GenderType | null;
  phone: string | null;
  id_card: string | null;
  age: number | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  department_id: string;
  title: string;
  specialty: string | null;
  bio: string | null;
  status: DoctorStatus;
  is_ai: boolean;
  created_at: string;
  updated_at: string;
  // joined from profiles
  profile?: Profile;
  department?: Department;
}

export interface DoctorWithProfile extends Doctor {
  profile: Profile;
  department: Department;
}

export interface Schedule {
  id: string;
  doctor_id: string;
  schedule_date: string;
  time_slot: string;
  max_capacity: number;
  booked_count: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  schedule_id: string;
  appointment_date: string;
  time_slot: string;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // joined
  patient?: Profile;
  doctor?: DoctorWithProfile;
  schedule?: Schedule;
}

export interface MedicalRecord {
  id: string;
  appointment_id: string | null;
  patient_id: string;
  doctor_id: string;
  visit_date: string;
  diagnosis: string | null;
  prescription: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // joined
  patient?: Profile;
  doctor?: DoctorWithProfile;
}

// 状态标签映射
export const APPOINTMENT_STATUS_MAP: Record<AppointmentStatus, { label: string; color: string }> = {
  pending: { label: '待确认', color: 'text-warning border-warning' },
  confirmed: { label: '已确认', color: 'text-info border-info' },
  completed: { label: '已就诊', color: 'text-success border-success' },
  cancelled: { label: '已取消', color: 'text-muted-foreground border-muted-foreground' },
};

export const DOCTOR_STATUS_MAP: Record<DoctorStatus, { label: string; color: string }> = {
  pending: { label: '待审核', color: 'text-warning border-warning' },
  approved: { label: '已通过', color: 'text-success border-success' },
  rejected: { label: '已拒绝', color: 'text-destructive border-destructive' },
};

export const GENDER_MAP: Record<GenderType, string> = {
  male: '男',
  female: '女',
};

export const TIME_SLOTS = [
  '08:00-08:30', '08:30-09:00', '09:00-09:30', '09:30-10:00',
  '10:00-10:30', '10:30-11:00', '11:00-11:30', '11:30-12:00',
  '14:00-14:30', '14:30-15:00', '15:00-15:30', '15:30-16:00',
  '16:00-16:30', '16:30-17:00',
];
