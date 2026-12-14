// Shared event-mail layout, matching the existing contact and reply emails.
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const lines = value => escapeHtml(value).replace(/\r?\n/g, '<br>')

export function renderEventEmail({ heading, name, title, message, highlightTitle, highlightText, details, eventUrl, closing }) {
	return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f4f4f4;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;">
<tr><td align="center" style="padding:20px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
<tr><td style="background-color:#1b4332;padding:30px 28px;text-align:center;">
<h1 style="margin:0;color:#ffffff;font-size:24px;line-height:1.3;font-weight:700;">${escapeHtml(heading)}</h1>
<p style="margin:8px 0 0;color:#95d5b2;font-size:14px;line-height:1.5;">Minigolfanlage Dreiländereck</p>
</td></tr>
<tr><td style="padding:32px 28px;word-break:break-word;">
<p style="margin:0 0 16px;color:#1a1a1a;font-size:16px;line-height:1.6;">Hallo ${escapeHtml(name)},</p>
<h2 style="margin:0 0 20px;color:#1b4332;font-size:20px;line-height:1.4;font-weight:600;">${escapeHtml(title)}</h2>
<p style="margin:0 0 24px;color:#4a5568;font-size:14px;line-height:1.7;">${lines(message)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;"><tr><td style="background-color:#f0faf4;border-left:4px solid #40916c;padding:20px;border-radius:0 8px 8px 0;">
<h3 style="margin:0 0 10px;color:#1b4332;font-size:16px;line-height:1.4;">${escapeHtml(highlightTitle)}</h3>
<p style="margin:0;color:#4a5568;font-size:14px;line-height:1.7;">${lines(highlightText)}</p>
${eventUrl ? `<p style="margin:16px 0 0;font-size:14px;line-height:1.6;"><a href="${escapeHtml(eventUrl)}" style="color:#2d6a4f;font-weight:600;text-decoration:underline;">Aktuellen Stand auf der Veranstaltungsseite ansehen →</a></p>` : ''}
</td></tr></table>
${details ? `<p style="margin:0 0 20px;color:#4a5568;font-size:14px;line-height:1.6;">${lines(details)}</p>` : ''}
<p style="margin:0 0 20px;color:#4a5568;font-size:14px;line-height:1.6;">Bei Fragen erreichen Sie uns unter <a href="mailto:info@minigolfspass.de" style="color:#40916c;">info@minigolfspass.de</a> oder telefonisch unter <strong>+49 (0) 5273 – 3298771</strong>.</p>
<p style="margin:0;color:#4a5568;font-size:14px;line-height:1.6;">${escapeHtml(closing)}<br><strong>Ihr Team der Minigolfanlage Dreiländereck</strong></p>
</td></tr>
<tr><td style="background-color:#f0faf4;padding:20px 28px;text-align:center;border-top:1px solid #d8f3dc;">
<p style="margin:0 0 8px;color:#718096;font-size:12px;line-height:1.6;">Minigolfanlage Dreiländereck | Am Hakel / Weserwiesen | 37688 Beverungen</p>
<p style="margin:0;color:#718096;font-size:12px;line-height:1.6;">Tel: +49 (0) 5273 – 3298771 | info@minigolfspass.de</p>
</td></tr>
</table></td></tr></table>
</body></html>`
}
