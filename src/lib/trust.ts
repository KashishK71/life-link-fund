export const ORGAN_NOTICE = 'Livora does not arrange or approve organ transplants. All donations must go through licensed hospitals and the authorisation process under the Transplantation of Human Organs Act (THOTA).';
export const NOTTO_URL = 'https://notto.mohfw.gov.in/';
export const isPublicRequest = (status: string) => status === 'approved';
export const progressPercent = (raised: number, target: number) => target > 0 ? Math.min(100, Math.max(0, raised / target * 100)) : 0;
export function validateReview(action: string, reason: string) { return !(['rejected', 'more_info'].includes(action) && !reason.trim()); }
export const dateLabel = (value: string | null | undefined) => value ? new Date(value).toLocaleDateString('en-IN') : 'Not recorded';
