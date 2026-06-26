import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { appointment_id } = await req.json();
    if (!appointment_id) {
      return new Response(JSON.stringify({ error: 'appointment_id 必填' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // 获取预约详情 + 医生is_ai标记 + 排班容量
    const { data: appt, error: apptErr } = await supabase
      .from('appointments')
      .select(`
        id, status, schedule_id, appointment_date, time_slot,
        doctor:doctors(id, is_ai, title),
        schedule:schedules(id, max_capacity, booked_count, is_available)
      `)
      .eq('id', appointment_id)
      .single();

    if (apptErr || !appt) {
      return new Response(JSON.stringify({ error: '预约不存在' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 只处理AI医生
    const doctor = appt.doctor as { id: string; is_ai: boolean; title: string };
    if (!doctor?.is_ai) {
      return new Response(JSON.stringify({ reviewed: false, reason: '非AI医生，跳过自动审核' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 已经审核过则跳过
    if (appt.status !== 'pending') {
      return new Response(JSON.stringify({ reviewed: false, reason: '预约已处理' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const schedule = appt.schedule as { id: string; max_capacity: number; booked_count: number; is_available: boolean };

    // AI决策逻辑：
    // 1. 排班不可用 → 拒绝
    // 2. 预约数已满 → 拒绝
    // 3. 名额充足（剩余>30%）→ 直接确认
    // 4. 名额紧张（剩余≤30%但>0）→ 70%概率确认（模拟医生繁忙评估）
    let newStatus: string;
    let aiMessage: string;

    if (!schedule?.is_available) {
      newStatus = 'cancelled';
      aiMessage = `抱歉，${doctor.title}当日该时段已停诊，系统已自动取消您的预约。`;
    } else if (schedule.booked_count >= schedule.max_capacity) {
      newStatus = 'cancelled';
      aiMessage = `抱歉，${doctor.title}该时段号源已满，系统已自动取消您的预约，请选择其他时段。`;
    } else {
      const remaining = schedule.max_capacity - schedule.booked_count;
      const fillRate = schedule.booked_count / schedule.max_capacity;
      if (fillRate <= 0.7 || Math.random() > 0.15) {
        // 充裕或随机通过（85%概率通过）
        newStatus = 'confirmed';
        aiMessage = `您的预约已由AI系统自动确认！${doctor.title}将在 ${appt.appointment_date} ${appt.time_slot} 为您接诊，当前剩余${remaining}个号源，请按时就诊。`;
      } else {
        newStatus = 'cancelled';
        aiMessage = `抱歉，${doctor.title}经AI排期评估，当前时段接诊压力较大，已自动取消本次预约，建议选择号源更充裕的时段。`;
      }
    }

    // 更新预约状态
    const { error: updateErr } = await supabase
      .from('appointments')
      .update({ status: newStatus })
      .eq('id', appointment_id);

    if (updateErr) throw updateErr;

    // 若确认，增加booked_count
    if (newStatus === 'confirmed' && schedule?.id) {
      await supabase
        .from('schedules')
        .update({ booked_count: schedule.booked_count + 1 })
        .eq('id', schedule.id);
    }

    return new Response(JSON.stringify({
      reviewed: true,
      status: newStatus,
      message: aiMessage,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('ai-auto-review error:', err);
    return new Response(JSON.stringify({ error: '服务器内部错误' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
