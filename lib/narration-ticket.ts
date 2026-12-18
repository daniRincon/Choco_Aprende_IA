import { createHmac, timingSafeEqual } from 'node:crypto';

export function issueNarrationTicket(text: string) {
  const key = process.env.OPENROUTER_API_KEY?.trim() || process.env.META_API_KEY?.trim() || process.env.DEEPSEEK_API_KEY?.trim();
  if (!key) return undefined;
  return createHmac('sha256', key).update('benkos:narration:v1\0').update(text).digest('hex');
}

export function verifyNarrationTicket(text: string, ticket: unknown) {
  if (typeof ticket !== 'string' || !/^[a-f0-9]{64}$/.test(ticket)) return false;
  const expected = issueNarrationTicket(text);
  return !!expected && timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(ticket, 'hex'));
}
