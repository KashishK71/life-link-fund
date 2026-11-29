import { Link } from '@tanstack/react-router';
import { useLanguage } from '@/lib/language';
export const pageMeta=(title:string,description:string)=>({meta:[{title:`${title} — Livora`},{name:'description',content:description},{property:'og:title',content:`${title} — Livora`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
export function InfoPage({title,children}:{title:string;children:React.ReactNode}){
 const {t}=useLanguage();
 return <div className="mx-auto max-w-3xl px-4 py-10"><p className="eyebrow">Livora · {t('Help & information')}</p><h1 className="mt-2 text-3xl font-bold">{title}</h1><div className="mt-6 space-y-5 leading-relaxed">{children}</div><p className="mt-8 border-t pt-5 text-sm">{t('In an emergency, call')} <a href="tel:112" className="font-semibold underline">112</a> {t('first. Livora is not an emergency or medical advice service.')}</p><div className="mt-4 flex flex-wrap gap-4"><Link to="/emergency-resources" className="inline-flex min-h-11 items-center underline text-primary">{t('View emergency resources')}</Link><Link to="/contact" className="inline-flex min-h-11 items-center underline text-primary">{t('Help & contact')}</Link></div></div>
}
