// Optional transactional mail via Resend (https://resend.com).
// Without RESEND_API_KEY + MAIL_FROM, sign-ups are auto-confirmed and
// password-reset mail is disabled (managers still approve every new member).
// opts (launch kit, F8b): fromName shown instead of the configured name, replyTo, extra headers
// (List-Unsubscribe). One recipient per call — never a list.
export const mailReady = (env) => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);
export async function sendMail(env, to, subject, text, opts = {}) {
  if (!mailReady(env)) return false;
  let from = env.MAIL_FROM;
  if (opts.fromName) {
    const address = /<([^>]+)>/.exec(from)?.[1] || from.trim();
    from = `${String(opts.fromName).replace(/[<>"\r\n]/g, '').slice(0, 80)} <${address}>`;
  }
  const res = await fetch(env.MAIL_API_URL && /^http:\/\/127\.0\.0\.1:\d+\//.test(env.MAIL_API_URL) ? env.MAIL_API_URL : 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text, ...(opts.replyTo ? { reply_to: opts.replyTo } : {}), ...(opts.headers ? { headers: opts.headers } : {}) })
  });
  if (!res.ok) {
    console.error('mail failed', res.status, await res.text().catch(() => ''));
    throw new Error('메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  return true;
}
