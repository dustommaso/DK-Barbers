// Utility functions for WhatsApp messaging via Twilio

interface WhatsAppMessage {
  to: string; // Numero telefono con prefisso internazionale (es: +393331234567)
  body: string;
}

export async function sendWhatsAppMessage({ to, body }: WhatsAppMessage) {
  try {
    // Verifica che le variabili d'ambiente siano configurate
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_WHATSAPP_FROM; // es: whatsapp:+14155238886

    if (!accountSid || !authToken || !fromNumber) {
      console.error('[WhatsApp] Twilio credentials not configured');
      return { success: false, error: 'WhatsApp not configured' };
    }

    // Formatta il numero di destinazione per WhatsApp
    const toWhatsApp = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    
    // Chiamata all'API Twilio
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          From: fromNumber,
          To: toWhatsApp,
          Body: body,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('[WhatsApp] Error sending message:', error);
      return { success: false, error: error.message };
    }

    const data = await response.json();
    console.log('[WhatsApp] Message sent successfully:', data.sid);
    return { success: true, messageSid: data.sid };

  } catch (error) {
    console.error('[WhatsApp] Exception sending message:', error);
    return { success: false, error: 'Failed to send WhatsApp message' };
  }
}

export function formatDateWithDayOfWeek(dateString: string): string {
  const date = new Date(dateString);
  const dayNames = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  const dayName = dayNames[date.getDay()];
  const formattedDate = date.toLocaleDateString('it-IT');
  return `${dayName} ${formattedDate}`;
}

export function formatWhatsAppMessage(
  template: string,
  variables: Record<string, string>
): string {
  let message = template;
  Object.entries(variables).forEach(([key, value]) => {
    message = message.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  });
  return message;
}
