import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppMessage, formatWhatsAppMessage, formatDateWithDayOfWeek } from '@/lib/whatsapp';
import { createClient } from '@/lib/supabase/server';
import { TABLES } from '@/lib/supabase/tables';

export async function POST(request: NextRequest) {
  try {
    const { appointmentId, manualPhone, manualName } = await request.json();

    console.log('[WhatsApp API] Received request:', { appointmentId, manualPhone, manualName });

    if (!appointmentId) {
      return NextResponse.json(
        { success: false, error: 'appointmentId is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Recupera le impostazioni WhatsApp
    const { data: settings } = await supabase
      .from(TABLES.WHATSAPP_SETTINGS)
      .select('*')
      .single();

    console.log('[WhatsApp API] Settings:', settings);

    if (!settings?.confirmation_enabled) {
      return NextResponse.json({ 
        success: false, 
        error: 'WhatsApp confirmations are disabled' 
      });
    }

    // Recupera i dettagli dell'appuntamento
    const { data: appointment } = await supabase
      .from(TABLES.APPOINTMENTS)
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (!appointment) {
      return NextResponse.json(
        { success: false, error: 'Appointment not found' },
        { status: 404 }
      );
    }

    console.log('[WhatsApp API] Appointment:', appointment);

    // Recupera profilo, servizio e operatore
    const [profileRes, serviceRes, operatorRes] = await Promise.all([
      supabase.from(TABLES.PROFILES).select('*').eq('id', appointment.user_id).single(),
      supabase.from(TABLES.SERVICES).select('*').eq('id', appointment.service_id).single(),
      supabase.from(TABLES.OPERATORS).select('*').eq('id', appointment.operator_id).single(),
    ]);

    const profile = profileRes.data;
    const service = serviceRes.data;
    const operator = operatorRes.data;

    console.log('[WhatsApp API] Profile phone:', profile?.phone);
    console.log('[WhatsApp API] Manual phone:', manualPhone);

    const phoneNumber = manualPhone || profile?.phone;
    const clientName = manualName || profile?.full_name || 'Cliente';

    if (!phoneNumber) {
      return NextResponse.json(
        { success: false, error: 'Phone number not found' },
        { status: 400 }
      );
    }

    // Formatta il messaggio
    const message = formatWhatsAppMessage(settings.confirmation_message, {
      name: clientName,
      date: formatDateWithDayOfWeek(appointment.appointment_date),
      time: appointment.appointment_time,
      service: service?.name || 'Servizio',
      operator: operator?.name || 'Operatore',
    });

    console.log('[WhatsApp API] Sending message to:', phoneNumber);
    console.log('[WhatsApp API] Message:', message);

    // Invia il messaggio WhatsApp
    const result = await sendWhatsAppMessage({
      to: phoneNumber,
      body: message,
    });

    console.log('[WhatsApp API] Send result:', result);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true,
      message: 'WhatsApp confirmation sent successfully' 
    });

  } catch (error) {
    console.error('[WhatsApp Confirmation] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
