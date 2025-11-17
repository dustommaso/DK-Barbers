import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TABLES } from '@/lib/supabase/tables';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split('T')[0];

    const { data: appointments, error } = await supabase
      .from(TABLES.APPOINTMENTS)
      .select('id, appointment_date, appointment_time, user_id, operator_id, service_id')
      .eq('status', 'confirmed')
      .eq('appointment_date', tomorrowString);

    if (error) throw error;

    if (!appointments || appointments.length === 0) {
      return NextResponse.json({ 
        success: true,
        remindersSent: 0,
        message: 'Nessun appuntamento per domani' 
      });
    }

    // Fetch related data separately
    const userIds = [...new Set(appointments.map(a => a.user_id))];
    const operatorIds = [...new Set(appointments.map(a => a.operator_id))];
    const serviceIds = [...new Set(appointments.map(a => a.service_id))];

    const [profilesResult, operatorsResult, servicesResult] = await Promise.all([
      supabase.from(TABLES.PROFILES).select('id, email, full_name').in('id', userIds),
      supabase.from(TABLES.OPERATORS).select('id, name').in('id', operatorIds),
      supabase.from(TABLES.SERVICES).select('id, name, duration, price').in('id', serviceIds),
    ]);

    const profilesMap = new Map(profilesResult.data?.map(p => [p.id, p]) || []);
    const operatorsMap = new Map(operatorsResult.data?.map(o => [o.id, o]) || []);
    const servicesMap = new Map(servicesResult.data?.map(s => [s.id, s]) || []);

    const enrichedAppointments = appointments.map(apt => ({
      ...apt,
      profile: profilesMap.get(apt.user_id),
      operator: operatorsMap.get(apt.operator_id),
      service: servicesMap.get(apt.service_id),
    }));

    console.log('[v0] Found appointments needing reminders:', enrichedAppointments.length);

    for (const apt of enrichedAppointments) {
      if (apt.profile?.email) {
        console.log('[v0] Sending reminder to:', apt.profile.email);
        
        // TODO: Integrare Resend per l'invio effettivo
        // const resend = new Resend(process.env.RESEND_API_KEY);
        // await resend.emails.send({
        //   from: 'DK Barbers <noreply@dkbarbers.com>',
        //   to: apt.profile.email,
        //   subject: 'Promemoria Appuntamento - DK Barbers',
        //   html: generateReminderEmail(apt)
        // });
      }
    }

    return NextResponse.json({ 
      success: true,
      remindersSent: enrichedAppointments.length,
      message: `${enrichedAppointments.length} promemoria inviati` 
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    return NextResponse.json(
      { success: false, error: 'Errore durante l\'invio dei promemoria' },
      { status: 500 }
    );
  }
}
