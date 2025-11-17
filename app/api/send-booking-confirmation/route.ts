import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, bookingDetails } = await request.json();

    // Per ora, simula l'invio email e logga i dettagli
    // In produzione, qui integrerai Resend o altro servizio email
    console.log('[v0] Sending booking confirmation email to:', email);
    console.log('[v0] Booking details:', bookingDetails);

    // Simula invio email con delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // TODO: Integrare Resend o altro servizio email
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: 'DK Barbers <noreply@dkbarbers.com>',
    //   to: email,
    //   subject: 'Conferma Prenotazione - DK Barbers',
    //   html: generateBookingConfirmationEmail(bookingDetails)
    // });

    return NextResponse.json({ 
      success: true,
      message: 'Email di conferma inviata con successo' 
    });
  } catch (error) {
    console.error('Error sending booking confirmation:', error);
    return NextResponse.json(
      { success: false, error: 'Errore durante l\'invio dell\'email' },
      { status: 500 }
    );
  }
}
