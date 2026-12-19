/**
 * Adds a contact to a Resend Audience (the "Wild Roses" newsletter list), separate from
 * the transactional sender in ./resend.ts. Guarded the same way: if the env vars aren't
 * set yet, it logs instead of calling out so the route works end-to-end before real
 * credentials are added.
 */

export function isResendAudienceConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_AUDIENCE_ID);
}

export async function subscribeToAudience(email: string) {
  if (!isResendAudienceConfigured()) {
    console.log(`[resend-audience:stub] Would add ${email} to the Wild Roses audience`);
    return { subscribed: false, simulated: true };
  }

  const res = await fetch(
    `https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error("[resend-audience] subscribe failed", res.status, errText);
    return { subscribed: false, simulated: false, error: errText };
  }

  const data = await res.json();
  return { subscribed: true, simulated: false, id: data.id };
}
