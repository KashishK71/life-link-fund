import { supabase } from '@/integrations/supabase/client';
export async function uploadDocument(file: File, userId: string, id: string, type: 'organ'|'financial') {
 if(file.size > 10*1024*1024) throw new Error('Please upload a document under 10 MB.');
 if(!['application/pdf','image/jpeg','image/png'].includes(file.type)) throw new Error('Use a PDF, JPG or PNG document.');
 const path = `${userId}/${id}/${crypto.randomUUID()}.${file.name.split('.').pop()}`;
 const {error} = await supabase.storage.from('request-documents').upload(path,file); if(error) throw error;
 const {error: rowError} = await supabase.from('request_documents').insert({request_id:id,request_type:type,user_id:userId,path,name:file.name}); if(rowError) throw rowError;
}
