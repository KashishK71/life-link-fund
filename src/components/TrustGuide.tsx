import { Link } from '@tanstack/react-router';
import { ORGAN_NOTICE, NOTTO_URL } from '@/lib/trust';
import { useLanguage } from '@/lib/language';

export function OrganNotice() {
  const { t } = useLanguage();
  return (
    <aside className="my-6 border-l-4 border-primary bg-secondary p-4 text-sm">
      <p>{t(ORGAN_NOTICE)}</p>
      <p className="mt-2 font-semibold">{t('Matching is done only by licensed hospitals.')}</p>
      <p className="mt-2">{t('No offers to buy or sell organs are allowed. Never share phone numbers, addresses, or sensitive medical information in public text.')}</p>
      <a href={NOTTO_URL} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center underline">{t('Official NOTTO donor registration ↗')}</a>
    </aside>
  );
}

export function BeforeStart({ financial = false }: { financial?: boolean }) {
  const { t } = useLanguage();
  return (
    <section className="mt-6 border-y py-5 text-sm">
      <h2 className="text-lg font-semibold">{t('Before you start')}</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>{t(financial ? 'Complete your account and enter treatment, target amount, and hospital details.' : 'Complete your account and enter your pledge or organ-support need, blood group, and hospital details.')}</li>
        <li>{t(financial ? 'Upload a hospital estimate or supporting document. This is required for review.' : 'You may upload a supporting hospital document for review.')}</li>
        <li>{t('Your dashboard shows when a request is submitted, under review, needs more information, approved, or completed.')}</li>
      </ol>
      <p className="mt-3">{t('Public after approval: submitted listing text, patient name on financial requests, hospital, city, state and verification dates. Do not put phone numbers, addresses or sensitive medical information in public text.')}</p>
      <p className="mt-2">{t('Account contact details and uploaded documents are available only to you and authorised reviewers. Chat messages are visible to both participants.')}</p>
      <p className="mt-2 text-muted-foreground">{t('No fixed review time has been confirmed. Check your dashboard for updates; submission does not guarantee approval or assistance.')}</p>
      <div className="mt-3 flex flex-wrap gap-4">
        <Link to="/contact" className="inline-flex min-h-11 items-center text-primary underline">{t('Unsure or waiting? Get help')}</Link>
        <Link to="/emergency-resources" className="inline-flex min-h-11 items-center text-primary underline">{t('Emergency help')}</Link>
      </div>
    </section>
  );
}

export function VerificationHelp() {
  const { t } = useLanguage();
  return (
    <p className="mt-3 text-sm text-muted-foreground">
      {t('Verified means an administrator approved the submission for public display; it is not medical advice or a compatibility assessment.')} {t('Owner confirmation needed: document checks and reviewer qualifications.')}{' '}
      <Link to="/faq" className="underline">{t('Read the FAQ')}</Link>.
    </p>
  );
}

export function FundingNotice() {
  const { t } = useLanguage();
  return (
    <aside className="my-6 border-l-4 border-primary bg-secondary p-4 text-sm">
      <h2 className="font-semibold">{t('Supporting treatment')}</h2>
      <p className="mt-2">{t('Payments are not enabled on Livora yet. Do not send money to personal accounts based on a listing.')}</p>
      <p className="mt-2 text-muted-foreground">{t('Owner confirmation needed before contributions open: verified payment gateway or hospital payment process, how funds reach the provider, refunds for rejected requests and handling of over-funding.')}</p>
      <Link to="/contact" className="mt-2 inline-flex min-h-11 items-center underline">{t('Ask about supporting a request')}</Link>
    </aside>
  );
}
