async function sendOtpEmail(toEmail, code) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey) {
    console.log(`[DEMO] RESEND_API_KEY sozlanmagan. ${toEmail} uchun kod: ${code}`);
    return { demo: true };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: toEmail,
      subject: 'LidNazorat — tasdiqlash kodi',
      html: `<p>Sizning tasdiqlash kodingiz: <b style="font-size:20px">${code}</b></p><p>Kod 10 daqiqa amal qiladi.</p>`
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Email yuborishda xatolik: ${errText}`);
  }

  return await response.json();
}

module.exports = { sendOtpEmail };
