import { supabase } from '@/db/supabase';
import type {
  Department, Profile, Doctor, DoctorWithProfile,
  Schedule, Appointment, MedicalRecord,
  AppointmentStatus, DoctorStatus,
} from '@/types';

// =============================================
// 科室
// =============================================
export const getDepartments = async (): Promise<Department[]> => {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
};

export const createDepartment = async (payload: { name: string; description?: string }) => {
  const { data, error } = await supabase.from('departments').insert(payload).select().single();
  if (error) throw error;
  return data;
};

export const updateDepartment = async (id: string, payload: { name?: string; description?: string }) => {
  const { data, error } = await supabase.from('departments').update(payload).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteDepartment = async (id: string) => {
  const { error } = await supabase.from('departments').delete().eq('id', id);
  if (error) throw error;
};

// =============================================
// 医生
// =============================================
export const getDoctors = async (filters?: { department_id?: string; status?: DoctorStatus }): Promise<DoctorWithProfile[]> => {
  let query = supabase
    .from('doctors')
    .select(`*, profile:profiles(*), department:departments(*)`)
    .eq('status', filters?.status ?? 'approved');
  if (filters?.department_id) {
    query = query.eq('department_id', filters.department_id);
  }
  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DoctorWithProfile[];
};

export const getAllDoctors = async (): Promise<DoctorWithProfile[]> => {
  const { data, error } = await supabase
    .from('doctors')
    .select(`*, profile:profiles(*), department:departments(*)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DoctorWithProfile[];
};

export const getDoctorById = async (id: string): Promise<DoctorWithProfile> => {
  const { data, error } = await supabase
    .from('doctors')
    .select(`*, profile:profiles(*), department:departments(*)`)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as DoctorWithProfile;
};

export const updateDoctorStatus = async (id: string, status: DoctorStatus) => {
  const { error } = await supabase.from('doctors').update({ status }).eq('id', id);
  if (error) throw error;
};

export const updateDoctorInfo = async (id: string, payload: { title?: string; specialty?: string; bio?: string; department_id?: string }) => {
  const { error } = await supabase.from('doctors').update(payload).eq('id', id);
  if (error) throw error;
};

// =============================================
// 排班
// =============================================
export const getSchedulesByDoctor = async (doctorId: string, startDate: string, endDate: string): Promise<Schedule[]> => {
  const { data, error } = await supabase
    .from('schedules')
    .select('*')
    .eq('doctor_id', doctorId)
    .gte('schedule_date', startDate)
    .lte('schedule_date', endDate)
    .order('schedule_date')
    .order('time_slot');
  if (error) throw error;
  return data ?? [];
};

export const createSchedule = async (payload: {
  doctor_id: string; schedule_date: string; time_slot: string; max_capacity?: number;
}) => {
  const { data, error } = await supabase.from('schedules').insert(payload).select().single();
  if (error) throw error;
  return data;
};

export const updateSchedule = async (id: string, payload: { is_available?: boolean; max_capacity?: number }) => {
  const { error } = await supabase.from('schedules').update(payload).eq('id', id);
  if (error) throw error;
};

export const deleteSchedule = async (id: string) => {
  const { error } = await supabase.from('schedules').delete().eq('id', id);
  if (error) throw error;
};

// =============================================
// 预约
// =============================================
export const createAppointment = async (payload: {
  patient_id: string; doctor_id: string; schedule_id: string;
  appointment_date: string; time_slot: string; notes?: string;
}) => {
  const { data, error } = await supabase.from('appointments').insert(payload).select().single();
  if (error) throw error;
  return data;
};

export const getMyAppointments = async (patientId: string): Promise<Appointment[]> => {
  const { data, error } = await supabase
    .from('appointments')
    .select(`*, doctor:doctors(*, profile:profiles(*), department:departments(*))`)
    .eq('patient_id', patientId)
    .order('appointment_date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Appointment[];
};

export const getDoctorAppointments = async (doctorId: string): Promise<Appointment[]> => {
  const { data, error } = await supabase
    .from('appointments')
    .select(`*, patient:profiles!appointments_patient_id_fkey(*)`)
    .eq('doctor_id', doctorId)
    .order('appointment_date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Appointment[];
};

export const getAllAppointments = async (): Promise<Appointment[]> => {
  const { data, error } = await supabase
    .from('appointments')
    .select(`*, patient:profiles!appointments_patient_id_fkey(*), doctor:doctors(*, profile:profiles(*), department:departments(*))`)
    .order('appointment_date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Appointment[];
};

export const updateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
  if (error) throw error;
};

// =============================================
// 就诊记录
// =============================================
export const createMedicalRecord = async (payload: {
  appointment_id?: string; patient_id: string; doctor_id: string;
  visit_date: string; diagnosis?: string; prescription?: string; notes?: string;
}) => {
  const { data, error } = await supabase.from('medical_records').insert(payload).select().single();
  if (error) throw error;
  return data;
};

export const getMyMedicalRecords = async (patientId: string): Promise<MedicalRecord[]> => {
  const { data, error } = await supabase
    .from('medical_records')
    .select(`*, doctor:doctors(*, profile:profiles(*), department:departments(*))`)
    .eq('patient_id', patientId)
    .order('visit_date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as MedicalRecord[];
};

export const getDoctorMedicalRecords = async (doctorId: string): Promise<MedicalRecord[]> => {
  const { data, error } = await supabase
    .from('medical_records')
    .select(`*, patient:profiles!medical_records_patient_id_fkey(*)`)
    .eq('doctor_id', doctorId)
    .order('visit_date', { ascending: false });
  if (error) throw error;
  return (data ?? []) as MedicalRecord[];
};

// =============================================
// 个人资料
// =============================================
export const updateProfile = async (id: string, payload: Partial<Profile>) => {
  const { error } = await supabase.from('profiles').update(payload).eq('id', id);
  if (error) throw error;
};

export const getAllProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
};

export const deleteProfile = async (id: string) => {
  const { error } = await supabase.auth.admin?.deleteUser(id);
  if (error) throw error;
};

// =============================================
// 统计数据
// =============================================
export const getAppointmentStats = async () => {
  const { data: all } = await supabase.from('appointments').select('status, appointment_date');
  const total = all?.length ?? 0;
  const pending = all?.filter(a => a.status === 'pending').length ?? 0;
  const confirmed = all?.filter(a => a.status === 'confirmed').length ?? 0;
  const completed = all?.filter(a => a.status === 'completed').length ?? 0;
  const cancelled = all?.filter(a => a.status === 'cancelled').length ?? 0;
  return { total, pending, confirmed, completed, cancelled };
};
