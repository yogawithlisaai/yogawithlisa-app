/**
 * Adds a contact to the "Wild Roses" Resend Segment, separate from the transactional
 * sender in ./resend.ts. Uses the current Contacts + Segments API (Resend's Audiences
 * API is deprecated: contacts are global per email and are linked to segments
 * separately, so a contact that already exists is added to the segment directly
 * instead of being treated as a failure).
 */

export function isResendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_SEGMENT_ID);
}

export async function subscribeToSegment(email: string) {
  if (!isResendConfigured()) {
    console.error("[resend-segment] Missing RESEND_API_KEY or RESEND_SEGMENT_ID");
    return { ok: false as const, error: "Resend is not configured" };
  }

  const segmentId = process.env.RESEND_SEGMENT_ID;
  const headers = {
    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    "Content-Type": "application/json",
  };

  const createRes = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    }),
  });

  if (createRes.ok) {
    const data = await createRes.json();
    return { ok: true as const, id: data.id as string };
  }

  const createErrText = await createRes.text().catch(() => "");

  // The contact may already exist (Resend contacts are global per email, not scoped
  // to a segment). Add the existing contact to the segment directly rather than
  // failing outright.
  const addRes = await fetch(
    `https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${segmentId}`,
    { method: "POST", headers },
  );

  if (addRes.ok) {
    const data = await addRes.json();
    return { ok: true as const, id: data.id as string };
  }

  const addErrText = await addRes.text().catch(() => "");
  console.error(
    "[resend-segment] subscribe failed",
    createRes.status,
    createErrText,
    addRes.status,
    addErrText,
  );
  return { ok: false as const, error: addErrText || createErrText };
}
