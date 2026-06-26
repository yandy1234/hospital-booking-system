
-- =============================================
-- 注册触发器：新用户自动同步到profiles表
-- =============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_role user_role;
  v_full_name text;
  v_phone text;
  v_id_card text;
  v_gender gender_type;
  v_age integer;
BEGIN
  -- 从元数据中读取注册时传入的自定义字段
  v_role := COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'patient');
  v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '用户');
  v_phone := NEW.raw_user_meta_data->>'phone';
  v_id_card := NEW.raw_user_meta_data->>'id_card';
  v_age := (NEW.raw_user_meta_data->>'age')::integer;
  IF NEW.raw_user_meta_data->>'gender' IS NOT NULL THEN
    v_gender := (NEW.raw_user_meta_data->>'gender')::gender_type;
  END IF;

  INSERT INTO public.profiles (id, role, full_name, phone, id_card, gender, age)
  VALUES (
    NEW.id,
    v_role,
    v_full_name,
    v_phone,
    v_id_card,
    v_gender,
    v_age
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
