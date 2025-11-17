import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppMessage, formatWhatsAppMessage, formatDateWithDayOfWeek } from '@/lib/whatsapp';
import { createClient } from '@/lib/supabase/server';
import { TABLES } from '@/lib/supabase/tables';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Recupera le impostazioni WhatsApp
    const { data: settings } = await supabase
      .from(TABLES.WHATSAPP_SETTINGS)
      .select('*')
      .single();

    if (!settings?.reminder_enabled) {
      return NextResponse.json({ 
        success: false, 
        message: 'WhatsApp reminders are disabled' 
      });
    }

    // Calcola la data/ora per i reminder (es: appuntamenti tra 24 ore)
    const reminderTime = new Date();
    reminderTime.setHours(reminderTime.getHours() + settings.reminder_hours_before);

    const targetDate = reminderTime.toISOString().split('T')[0];
    const targetTime = reminderTime.toTimeString().split(' ')[0].substring(0, 5);

    // Trova gli appuntamenti che necessitano reminder
    const { data: appointments } = await supabase
      .from(TABLES.APPOINTMENTS)
      .select('*')
      .eq('appointment_date', targetDate)
      .eq('status', 'confirmed')
      .gte('appointment_time', targetTime);

    if (!appointments || appointments.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'No appointments require reminders',
        sent: 0
      });
    }

    let sentCount = 0;
    let errors = 0;

    // Invia reminder per ogni appuntamento
    for (const appointment of appointments) {
      try {
        // Recupera profilo, servizio e operatore
        const [profileRes, serviceRes, operatorRes] = await Promise.all([
          supabase.from(TABLES.PROFILES).select('*').eq('id', appointment.user_id).single(),
          supabase.from(TABLES.SERVICES).select('*').eq('id', appointment.service_id).single(),
          supabase.from(TABLES.OPERATORS).select('*').eq('id', appointment.operator_id).single(),
        ]);

        const profile = profileRes.data;
        const service = serviceRes.data;
        const operator = operatorRes.data;

        if (!profile?.phone) {
          console.error(`[WhatsApp Reminder] No phone for user ${appointment.user_id}`);
          errors++;
          continue;
        }

        // Formatta il messaggio
        const message = formatWhatsAppMessage(settings.reminder_message, {
          name: profile.full_name || 'Cliente',
          date: formatDateWithDayOfWeek(appointment.appointment_date),
          time: appointment.appointment_time,
          service: service?.name || 'Servizio',
          operator: operator?.name || 'Operatore',
        });

        // Invia il messaggio WhatsApp
        const result = await sendWhatsAppMessage({
          to: profile.phone,
          body: message,
        });

        if (result.success) {
          sentCount++;
        } else {
          errors++;
        }

      } catch (error) {
        console.error('[WhatsApp Reminder] Error processing appointment:', error);
        errors++;
      }
    }

    return NextResponse.json({ 
      success: true,
      message: `Sent ${sentCount} reminders, ${errors} errors`,
      sent: sentCount,
      errors
    });

  } catch (error) {
    console.error('[WhatsApp Reminders] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
