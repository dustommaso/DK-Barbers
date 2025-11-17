type BookingDetails = {
  customerName: string;
  serviceName: string;
  operatorName: string;
  date: string;
  time: string;
  duration: number;
  price?: number;
  notes?: string;
};

export function generateBookingConfirmationEmail(details: BookingDetails): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #4A7BA7 0%, #E84545 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .detail { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #4A7BA7; border-radius: 4px; }
          .detail strong { color: #4A7BA7; display: block; margin-bottom: 5px; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #4A7BA7; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">✂️ DK Barbers</h1>
            <p style="margin: 10px 0 0 0; font-size: 18px;">Conferma Prenotazione</p>
          </div>
          <div class="content">
            <p>Ciao <strong>${details.customerName}</strong>,</p>
            <p>La tua prenotazione è stata confermata con successo!</p>
            
            <div class="detail">
              <strong>📅 Data e Ora</strong>
              <p>${details.date} alle ${details.time}</p>
            </div>
            
            <div class="detail">
              <strong>✂️ Servizio</strong>
              <p>${details.serviceName} (${details.duration} minuti)</p>
            </div>
            
            <div class="detail">
              <strong>👤 Barbiere</strong>
              <p>${details.operatorName}</p>
            </div>
            
            ${details.price ? `
            <div class="detail">
              <strong>💰 Prezzo</strong>
              <p>€ ${details.price.toFixed(2)}</p>
            </div>
            ` : ''}
            
            ${details.notes ? `
            <div class="detail">
              <strong>📝 Note</strong>
              <p>${details.notes}</p>
            </div>
            ` : ''}
            
            <p style="margin-top: 20px;">
              <strong>Importante:</strong> Se hai bisogno di cancellare o modificare il tuo appuntamento, 
              ti preghiamo di farlo almeno 24 ore prima tramite la tua dashboard o contattandoci telefonicamente.
            </p>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard" class="button">
                Vai alla Dashboard
              </a>
            </div>
          </div>
          <div class="footer">
            <p><strong>DK Barbers</strong></p>
            <p>Per assistenza, contattaci al numero del salone</p>
            <p style="font-size: 12px; color: #999; margin-top: 10px;">
              Questa è un'email automatica, si prega di non rispondere.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
}

export function generateReminderEmail(appointment: any): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #E84545 0%, #4A7BA7 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .detail { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #E84545; border-radius: 4px; }
          .detail strong { color: #E84545; display: block; margin-bottom: 5px; }
          .alert { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 4px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">⏰ Promemoria Appuntamento</h1>
            <p style="margin: 10px 0 0 0; font-size: 18px;">Il tuo appuntamento è domani!</p>
          </div>
          <div class="content">
            <p>Ciao <strong>${appointment.profiles.full_name || 'Cliente'}</strong>,</p>
            <p>Questo è un promemoria gentile per il tuo appuntamento di domani presso DK Barbers.</p>
            
            <div class="detail">
              <strong>📅 Data e Ora</strong>
              <p>${new Date(appointment.appointment_date).toLocaleDateString('it-IT')} alle ${appointment.start_time}</p>
            </div>
            
            <div class="detail">
              <strong>✂️ Servizio</strong>
              <p>${appointment.services.name} (${appointment.services.duration_minutes} minuti)</p>
            </div>
            
            <div class="detail">
              <strong>👤 Barbiere</strong>
              <p>${appointment.operators.name}</p>
            </div>
            
            <div class="alert">
              <strong>⚠️ Nota importante</strong>
              <p style="margin: 5px 0 0 0;">
                Se non puoi presentarti, ti preghiamo di cancellare l'appuntamento dalla tua dashboard 
                o contattarci telefonicamente il prima possibile.
              </p>
            </div>
            
            <p style="margin-top: 20px;">Ti aspettiamo!</p>
          </div>
          <div class="footer">
            <p><strong>DK Barbers</strong></p>
            <p>Per assistenza, contattaci al numero del salone</p>
            <p style="font-size: 12px; color: #999; margin-top: 10px;">
              Questa è un'email automatica, si prega di non rispondere.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
}
