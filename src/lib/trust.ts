export const ORGAN_NOTICE = 'Livora does not arrange or approve organ transplants. All donations must go through licensed hospitals and the authorisation process under the Transplantation of Human Organs Act (THOTA).';
export const NOTTO_URL = 'https://notto.mohfw.gov.in/';
export const isPublicRequest = (status: string) => status === 'approved';
export const progressPercent = (raised: number, target: number) => target > 0 ? Math.min(100, Math.max(0, raised / target * 100)) : 0;
export function validateReview(action: string, reason: string) { return !(['rejected', 'more_info'].includes(action) && !reason.trim()); }
export function requestStage(status: string, latestAction?: string) {
  if (status === 'approved') return 'approved';
  if (status === 'fulfilled') return 'completed';
  if (status === 'rejected') return 'rejected';
  if (latestAction === 'more_info') return 'needs_info';
  if (latestAction === 'under_review' || latestAction === 'requester_reply') return 'under_review';
  return 'submitted';
}
export const dateLabel = (value: string | null | undefined, locale = 'en-IN') => value ? new Date(value).toLocaleDateString(locale) : 'Not recorded';
