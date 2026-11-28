import { Link, createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/info-pages";
import { NOTTO_URL } from "@/lib/trust";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/emergency-resources")({
  head: () => pageMeta("Emergency & official resources", "Emergency guidance and official Indian organ donation and patient-support resources."),
  component: EmergencyResources,
});

function EmergencyResources() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="eyebrow">Livora · {t("Emergency resources")}</p>
      <h1 className="mt-2 text-3xl font-bold">{t("Emergency help and official resources")}</h1>

      <section className="mt-6 border-l-4 border-destructive bg-secondary p-5" aria-labelledby="urgent-help-heading">
        <h2 id="urgent-help-heading" className="text-xl font-semibold">{t("Immediate danger or medical emergency")}</h2>
        <p className="mt-2">{t("Call India’s emergency response number 112 now. Livora is not an emergency response or medical advice service.")}</p>
        <a href="tel:112" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline">{t("Call 112")}</a>
        <p className="mt-2 text-sm text-muted-foreground">
          <a href="https://www.112.gov.in/" target="_blank" rel="noreferrer" className="underline">{t("Official 112 India emergency information ↗")}</a>
        </p>
      </section>

      <section className="mt-8 border-t pt-6" aria-labelledby="transplant-resources-heading">
        <h2 id="transplant-resources-heading" className="text-xl font-semibold">{t("Organ donation and transplant")}</h2>
        <p className="mt-2 text-muted-foreground">{t("For official donor registration and transplant information, contact the national authority or a licensed hospital. Livora does not match donors and recipients.")}</p>
        <a href={NOTTO_URL} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center text-primary underline">{t("Visit NOTTO ↗")}</a>
      </section>

      <section className="mt-8 border-t pt-6" aria-labelledby="patient-support-heading">
        <h2 id="patient-support-heading" className="text-xl font-semibold">{t("Patient support information")}</h2>
        <p className="mt-2 text-muted-foreground">{t("You can check official government health-coverage information through PM-JAY. Availability and eligibility depend on official program rules; Livora cannot confirm eligibility or promise assistance.")}</p>
        <a href="https://pmjay.gov.in/" target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center text-primary underline">{t("Visit the official PM-JAY portal ↗")}</a>
      </section>

      <p className="mt-8 border-t pt-5 text-sm text-muted-foreground">{t("Routine requests submitted to Livora are reviewed separately and are not an emergency service.")}</p>
      <Link to="/contact" className="mt-4 inline-flex min-h-11 items-center text-primary underline">{t("Contact Livora")}</Link>
    </div>
  );
}