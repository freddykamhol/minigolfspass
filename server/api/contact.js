import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
 host: process.env.SMTP_HOST || 'localhost',
 port: parseInt(process.env.SMTP_PORT || '587'),
 secure: process.env.SMTP_SECURE === 'true',
 auth: {
 user: process.env.SMTP_USER,
 pass: process.env.SMTP_PASS,
 },
})

export default async function handler(req, res) {
 if (req.method !== 'POST') {
 return res.status(405).json({ error: 'Method not allowed' })
 }

 const { vorname, nachname, email, betreff, nachricht, rueckruf, datum, uhrzeit } = req.body

 if (!vorname || !nachname || !email || !betreff || !nachricht) {
 return res.status(400).json({ error: 'Alle Pflichtfelder müssen ausgefüllt werden.' })
 }

 const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
 if (!emailRegex.test(email)) {
 return res.status(400).json({ error: 'Bitte geben Sie eine gültige E-Mail-Adresse an.' })
 }

 try {
 const htmlEmail = `
<!DOCTYPE html>
<html lang="de">
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px 0;">
 <tr>
 <td align="center">
 <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
 <!-- Header -->
 <tr>
 <td style="background-color:#1b4332;padding:30px 40px;text-align:center;">
 <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">Neue Kontaktanfrage</h1>
 <p style="margin:8px 0 0;color:#95d5b2;font-size:14px;">Minigolfanlage Dreiländereck</p>
 </td>
 </tr>
 <!-- Body -->
 <tr>
 <td style="padding:40px;">
 <h2 style="margin:0 0 20px;color:#1b4332;font-size:18px;font-weight:600;border-bottom:2px solid #d8f3dc;padding-bottom:12px;">Kontaktdaten</h2>
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
 <tr>
 <td style="padding:8px 0;color:#4a5568;font-size:14px;width:120px;vertical-align:top;"><strong>Name:</strong></td>
 <td style="padding:8px 0;color:#1a1a1a;font-size:14px;">${vorname} ${nachname}</td>
 </tr>
 <tr>
 <td style="padding:8px 0;color:#4a5568;font-size:14px;vertical-align:top;"><strong>E-Mail:</strong></td>
 <td style="padding:8px 0;color:#1a1a1a;font-size:14px;"><a href="mailto:${email}" style="color:#40916c;text-decoration:none;">${email}</a></td>
 </tr>
 <tr>
 <td style="padding:8px 0;color:#4a5568;font-size:14px;vertical-align:top;"><strong>Betreff:</strong></td>
 <td style="padding:8px 0;color:#1a1a1a;font-size:14px;">${betreff}</td>
 </tr>
 ${rueckruf ? `
 <tr>
 <td style="padding:8px 0;color:#4a5568;font-size:14px;vertical-align:top;"><strong>Rückruf:</strong></td>
 <td style="padding:8px 0;color:#1a1a1a;font-size:14px;">Ja${datum ? `, bevorzugt am ${datum}` : ''}${uhrzeit ? ` um ${uhrzeit} Uhr` : ''}</td>
 </tr>
 ` : ''}
 </table>
 <h2 style="margin:0 0 12px;color:#1b4332;font-size:18px;font-weight:600;border-bottom:2px solid #d8f3dc;padding-bottom:12px;">Nachricht</h2>
 <div style="background-color:#f0faf4;border-left:4px solid #40916c;padding:16px 20px;border-radius:0 8px 8px 0;color:#1a1a1a;font-size:14px;line-height:1.6;white-space:pre-wrap;">${nachricht.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
 </td>
 </tr>
 <!-- Footer -->
 <tr>
 <td style="background-color:#f0faf4;padding:20px 40px;text-align:center;border-top:1px solid #d8f3dc;">
 <p style="margin:0;color:#718096;font-size:12px;">Diese E-Mail wurde über das Kontaktformular auf minigolfspass.de gesendet.</p>
 <p style="margin:8px 0 0;color:#718096;font-size:12px;">&copy; 2026 Minigolfanlage Dreiländereck</p>
 </td>
 </tr>
 </table>
 </td>
 </tr>
 </table>
</body>
</html>
 `

 await transporter.sendMail({
 from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
 to: process.env.SMTP_TO || 'info@minigolfspass.de',
 replyTo: email,
 subject: `[Kontaktformular] ${betreff}`,
 html: htmlEmail,
 text: `Neue Kontaktanfrage von ${vorname} ${nachname}\n\nE-Mail: ${email}\nBetreff: ${betreff}\n${rueckruf ? `Rückruf gewünscht: Ja${datum ? `, ${datum}` : ''}${uhrzeit ? ` um ${uhrzeit}` : ''}\n` : ''}\nNachricht:\n${nachricht}`,
 })

 // Auto-reply to sender
 const autoReplyHtml = `
<!DOCTYPE html>
<html lang="de">
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px 0;">
 <tr>
 <td align="center">
 <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
 <tr>
 <td style="background-color:#1b4332;padding:30px 40px;text-align:center;">
 <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">Vielen Dank!</h1>
 <p style="margin:8px 0 0;color:#95d5b2;font-size:14px;">Ihre Nachricht ist bei uns eingegangen</p>
 </td>
 </tr>
 <tr>
 <td style="padding:40px;">
 <p style="margin:0 0 16px;color:#1a1a1a;font-size:16px;line-height:1.6;">Sehr geehrte/r ${vorname} ${nachname},</p>
 <p style="margin:0 0 16px;color:#4a5568;font-size:14px;line-height:1.6;">vielen Dank für Ihre Anfrage. Wir haben Ihre Nachricht erhalten und werden uns schnellstmöglich bei Ihnen melden.</p>
 <p style="margin:0 0 16px;color:#4a5568;font-size:14px;line-height:1.6;">Für dringende Anliegen erreichen Sie uns telefonisch unter <strong>+49 (0) 5273 – 3298771</strong>.</p>
 <div style="background-color:#f0faf4;border-radius:8px;padding:20px;margin:24px 0;">
 <p style="margin:0 0 8px;color:#1b4332;font-size:14px;font-weight:600;">Ihre Nachricht im Überblick:</p>
 <p style="margin:0;color:#4a5568;font-size:14px;"><strong>Betreff:</strong> ${betreff}</p>
 </div>
 <p style="margin:0;color:#4a5568;font-size:14px;line-height:1.6;">Mit freundlichen Grüßen<br><strong>Ihr Team der Minigolfanlage Dreiländereck</strong></p>
 </td>
 </tr>
 <tr>
 <td style="background-color:#f0faf4;padding:20px 40px;text-align:center;border-top:1px solid #d8f3dc;">
 <p style="margin:0 0 8px;color:#718096;font-size:12px;">Minigolfanlage Dreiländereck | Am Hakel / Weserwiesen | 37688 Beverungen</p>
 <p style="margin:0;color:#718096;font-size:12px;">Tel: +49 (0) 5273 – 3298771 | info@minigolfspass.de</p>
 </td>
 </tr>
 </table>
 </td>
 </tr>
 </table>
</body>
</html>
 `

 await transporter.sendMail({
 from: `"Minigolfanlage Dreiländereck" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
 to: email,
 subject: 'Ihre Anfrage bei Minigolfanlage Dreiländereck',
 html: autoReplyHtml,
 text: `Sehr geehrte/r ${vorname} ${nachname},\n\nvielen Dank für Ihre Anfrage. Wir haben Ihre Nachricht erhalten und werden uns schnellstmöglich bei Ihnen melden.\n\nFür dringende Anliegen erreichen Sie uns telefonisch unter +49 (0) 5273 – 3298771.\n\nMit freundlichen Grüßen\nIhr Team der Minigolfanlage Dreiländereck`,
 })

 return res.status(200).json({ success: true, message: 'Ihre Nachricht wurde erfolgreich gesendet.' })
 } catch (error) {
 console.error('Email sending failed:', error)
 return res.status(500).json({ error: 'Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es später erneut.' })
 }
}