import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import {pageMeta} from '@/lib/info-pages';
import {OrganNotice,VerificationHelp} from '@/components/TrustGuide';
import {VerifiedBadge,VerifiedDetails,ReportRequest} from '@/components/RequestTools';
export const Route=createFileRoute('/organs_/$id')({head:()=>pageMeta('Organ awareness request','Approved organ pledge or support need; licensed hospitals handle matching.'),component:Detail});
function Detail(){const {id}=Route.useParams();const {data,isLoading}=useQuery({queryKey:['organ-detail',id],queryFn:async()=>{const {data,error}=await supabase.from('organ_listings').select('id,organ,kind,blood_group,hospital,city,state,urgency,details,verified_at,updated_at').eq('id',id).eq('status','approved').maybeSingle();if(error)throw error;return data;}});return <div className="mx-auto max-w-3xl px-4 py-10"><Link to="/organs" className="underline">← Organ support</Link><OrganNotice/>{isLoading?<p>Loading…</p>:data?<><VerifiedBadge/><h1 className="mt-4 text-3xl font-bold">{data.organ} · {data.kind==='donate'?'Donor pledge':'Awareness & support need'}</h1><p className="mt-2">Blood group: {data.blood_group}</p><VerifiedDetails {...data}/><p className="mt-6 whitespace-pre-wrap">{data.details}</p><VerificationHelp/><ReportRequest id={id} type="organ"/></>:<p>This request is unavailable or not approved. <Link to="/contact" className="underline">Get help</Link></p>}</div>}
