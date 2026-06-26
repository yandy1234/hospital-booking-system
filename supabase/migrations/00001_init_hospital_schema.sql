
-- =============================================
-- 医院在线医疗预约系统 数据库Schema
-- =============================================

-- 1. 用户角色枚举
CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'admin');

-- 2. 医生审核状态枚举
CREATE TYPE doctor_status AS ENUM ('pending', 'approved', 'rejected');

-- 3. 预约状态枚举
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');

-- 4. 性别枚举
CREATE TYPE gender_type AS ENUM ('male', 'female');

-- =============================================
-- 科室表
-- =============================================
CREATE TABLE departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================
-- 用户档案表（患者和医生的基础信息）
-- =============================================
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'patient',
  full_name text NOT NULL,
  gender gender_type,
  phone text,
  id_card text,
  age integer,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================
-- 医生扩展信息表
-- =============================================
CREATE TABLE doctors (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  department_id uuid NOT NULL REFERENCES departments(id),
  title text NOT NULL DEFAULT '主治医师',
  specialty text,
  bio text,
  status doctor_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================
-- 医生排班表
-- =============================================
CREATE TABLE schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  schedule_date date NOT NULL,
  time_slot text NOT NULL, -- e.g., '08:00-08:30', '08:30-09:00'
  max_capacity integer NOT NULL DEFAULT 1,
  booked_count integer NOT NULL DEFAULT 0,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(doctor_id, schedule_date, time_slot)
);

-- =============================================
-- 预约表
-- =============================================
CREATE TABLE appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES profiles(id),
  doctor_id uuid NOT NULL REFERENCES doctors(id),
  schedule_id uuid NOT NULL REFERENCES schedules(id),
  appointment_date date NOT NULL,
  time_slot text NOT NULL,
  status appointment_status NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================
-- 就诊记录表
-- =============================================
CREATE TABLE medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments(id),
  patient_id uuid NOT NULL REFERENCES profiles(id),
  doctor_id uuid NOT NULL REFERENCES doctors(id),
  visit_date date NOT NULL DEFAULT CURRENT_DATE,
  diagnosis text,
  prescription text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================
-- 触发器：更新 updated_at
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_departments_updated_at BEFORE UPDATE ON departments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_doctors_updated_at BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_medical_records_updated_at BEFORE UPDATE ON medical_records FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- 触发器：预约时自动增加排班已预约数量
-- =============================================
CREATE OR REPLACE FUNCTION handle_appointment_booking()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE schedules SET booked_count = booked_count + 1 WHERE id = NEW.schedule_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.status != 'cancelled' AND NEW.status = 'cancelled' THEN
    UPDATE schedules SET booked_count = GREATEST(0, booked_count - 1) WHERE id = NEW.schedule_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_appointment_booking
AFTER INSERT OR UPDATE ON appointments
FOR EACH ROW EXECUTE FUNCTION handle_appointment_booking();

-- =============================================
-- SECURITY DEFINER 辅助函数
-- =============================================

-- 获取当前用户角色
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

-- 获取当前用户是否为管理员
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$;

-- 获取当前用户是否为医生
CREATE OR REPLACE FUNCTION is_doctor()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'doctor');
$$;

-- =============================================
-- 启用 RLS
-- =============================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS 策略：departments
-- =============================================
-- 所有人可读
CREATE POLICY "departments_select_all" ON departments FOR SELECT USING (true);
-- 仅管理员可增删改
CREATE POLICY "departments_insert_admin" ON departments FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "departments_update_admin" ON departments FOR UPDATE USING (is_admin());
CREATE POLICY "departments_delete_admin" ON departments FOR DELETE USING (is_admin());

-- =============================================
-- RLS 策略：profiles
-- =============================================
-- 本人可读自己；管理员可读所有
CREATE POLICY "profiles_select_own_or_admin" ON profiles FOR SELECT USING (
  auth.uid() = id OR is_admin()
);
-- 医生信息需要对外展示（简化：允许已认证用户读取医生profile）
CREATE POLICY "profiles_select_doctor_public" ON profiles FOR SELECT USING (
  role = 'doctor'
);
-- 本人可插入自己的档案
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
-- 本人可更新自己；管理员可更新所有
CREATE POLICY "profiles_update_own_or_admin" ON profiles FOR UPDATE USING (
  auth.uid() = id OR is_admin()
);
-- 仅管理员可删除
CREATE POLICY "profiles_delete_admin" ON profiles FOR DELETE USING (is_admin());

-- =============================================
-- RLS 策略：doctors
-- =============================================
-- 已审核医生对所有人可见
CREATE POLICY "doctors_select_approved_public" ON doctors FOR SELECT USING (
  status = 'approved' OR auth.uid() = id OR is_admin()
);
-- 医生本人可插入自己
CREATE POLICY "doctors_insert_own" ON doctors FOR INSERT WITH CHECK (auth.uid() = id);
-- 医生本人可更新简介；管理员可更新所有
CREATE POLICY "doctors_update_own_or_admin" ON doctors FOR UPDATE USING (
  auth.uid() = id OR is_admin()
);
-- 仅管理员可删除
CREATE POLICY "doctors_delete_admin" ON doctors FOR DELETE USING (is_admin());

-- =============================================
-- RLS 策略：schedules
-- =============================================
-- 所有人可读排班
CREATE POLICY "schedules_select_all" ON schedules FOR SELECT USING (true);
-- 医生本人可管理自己的排班；管理员可管理所有
CREATE POLICY "schedules_insert_doctor" ON schedules FOR INSERT WITH CHECK (
  auth.uid() = doctor_id OR is_admin()
);
CREATE POLICY "schedules_update_doctor" ON schedules FOR UPDATE USING (
  auth.uid() = doctor_id OR is_admin()
);
CREATE POLICY "schedules_delete_doctor" ON schedules FOR DELETE USING (
  auth.uid() = doctor_id OR is_admin()
);

-- =============================================
-- RLS 策略：appointments
-- =============================================
-- 患者可读自己的预约；医生可读自己的预约；管理员可读所有
CREATE POLICY "appointments_select" ON appointments FOR SELECT USING (
  auth.uid() = patient_id OR auth.uid() = doctor_id OR is_admin()
);
-- 已认证患者可创建预约
CREATE POLICY "appointments_insert_patient" ON appointments FOR INSERT WITH CHECK (
  auth.uid() = patient_id
);
-- 患者可取消自己的预约；医生可确认/拒绝自己的预约；管理员可更新所有
CREATE POLICY "appointments_update" ON appointments FOR UPDATE USING (
  auth.uid() = patient_id OR auth.uid() = doctor_id OR is_admin()
);
-- 仅管理员可删除
CREATE POLICY "appointments_delete_admin" ON appointments FOR DELETE USING (is_admin());

-- =============================================
-- RLS 策略：medical_records
-- =============================================
-- 患者可读自己的就诊记录；医生可读自己经手的就诊记录；管理员可读所有
CREATE POLICY "medical_records_select" ON medical_records FOR SELECT USING (
  auth.uid() = patient_id OR auth.uid() = doctor_id OR is_admin()
);
-- 医生可创建就诊记录
CREATE POLICY "medical_records_insert_doctor" ON medical_records FOR INSERT WITH CHECK (
  auth.uid() = doctor_id OR is_admin()
);
-- 医生可更新自己创建的就诊记录；管理员可更新所有
CREATE POLICY "medical_records_update" ON medical_records FOR UPDATE USING (
  auth.uid() = doctor_id OR is_admin()
);
-- 仅管理员可删除
CREATE POLICY "medical_records_delete_admin" ON medical_records FOR DELETE USING (is_admin());

-- =============================================
-- 种子数据：科室
-- =============================================
INSERT INTO departments (name, description) VALUES
  ('内科', '诊治内脏疾病，包括心脏、肺部、消化等系统疾病'),
  ('外科', '通过手术方式治疗各种疾病及外伤'),
  ('妇科', '女性生殖系统疾病的诊断与治疗'),
  ('儿科', '0-14岁儿童疾病的专业诊治'),
  ('骨科', '骨骼、关节、肌肉及软组织的疾病诊治'),
  ('神经科', '神经系统疾病的诊断与治疗'),
  ('皮肤科', '皮肤及附属器官疾病的诊治'),
  ('眼科', '眼部疾病的专业诊断与治疗'),
  ('耳鼻喉科', '耳鼻喉部位疾病的专业诊治'),
  ('口腔科', '口腔、牙齿及颌面疾病的诊治'),
  ('急诊科', '突发紧急疾病及外伤的快速救治'),
  ('中医科', '运用中医理论和方法诊治各类疾病');
