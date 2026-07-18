import { supabase } from "../lib/supabase";
export async function getLeads(profile){let q=supabase.from("leads").select("*").order("created_at",{ascending:false});if(profile.role!=="admin")q=q.eq("assigned_setter_id",profile.id);const{data,error}=await q;if(error)throw error;return data??[]}
export async function updateLead(id,updates){const{data,error}=await supabase.from("leads").update(updates).eq("id",id).select().single();if(error)throw error;return data}
export async function createActivity(payload){const{error}=await supabase.from("activities").insert(payload);if(error)throw error}
export async function getActivities(limit=200){const{data,error}=await supabase.from("activities").select("*,profiles(full_name,avatar_url)").order("created_at",{ascending:false}).limit(limit);if(error)throw error;return data??[]}
export async function getAppointments(profile){let q=supabase.from("appointments").select("*,profiles!appointments_setter_id_fkey(full_name,avatar_url)").order("meeting_time",{ascending:true});if(profile.role==="setter")q=q.eq("setter_id",profile.id);if(profile.role==="closer")q=q.eq("closer_id",profile.id);const{data,error}=await q;if(error)throw error;return data??[]}
export async function createAppointment(payload){const{data,error}=await supabase.from("appointments").insert(payload).select().single();if(error)throw error;return data}
export async function updateAppointment(id,payload){const{data,error}=await supabase.from("appointments").update(payload).eq("id",id).select().single();if(error)throw error;return data}
export async function getProfiles(){const{data,error}=await supabase.from("profiles").select("*").order("created_at");if(error)throw error;return data??[]}
export async function getGoals(){const{data,error}=await supabase.from("setter_goals").select("*");if(error)throw error;return data??[]}
export async function updateProfile(id,updates){const{data,error}=await supabase.from("profiles").update(updates).eq("id",id).select().single();if(error)throw error;return data}
export async function uploadAvatar(userId,file){const extension=file.name.split('.').pop();const path=`${userId}/avatar-${Date.now()}.${extension}`;const{error}=await supabase.storage.from("avatars").upload(path,file,{upsert:true});if(error)throw error;const{data}=supabase.storage.from("avatars").getPublicUrl(path);return data.publicUrl}
export async function createSetterAccount(payload){const{data,error}=await supabase.functions.invoke("create-setter",{body:payload});if(error)throw error;if(data?.error)throw new Error(data.error);return data}
export async function getPlaybookItems(){const{data,error}=await supabase.from("playbook_items").select("*").order("position",{ascending:true});if(error)throw error;return data??[]}
export async function createPlaybookItem(payload){const{data,error}=await supabase.from("playbook_items").insert(payload).select().single();if(error)throw error;return data}
export async function updatePlaybookItem(id,payload){const{data,error}=await supabase.from("playbook_items").update(payload).eq("id",id).select().single();if(error)throw error;return data}
export async function deletePlaybookItem(id){const{error}=await supabase.from("playbook_items").delete().eq("id",id);if(error)throw error}
export async function getDistributionSettings(){const{data,error}=await supabase.from("lead_distribution_settings").select("*").eq("id",1).single();if(error)throw error;return data}
export async function updateDistributionSettings(payload){const{data,error}=await supabase.from("lead_distribution_settings").update(payload).eq("id",1).select().single();if(error)throw error;return data}
export async function getLeadInventoryStatus(){const{data,error}=await supabase.rpc("get_lead_inventory_status");if(error)throw error;return data?.[0]??data}
export async function runLeadDistribution(){const{data,error}=await supabase.functions.invoke("daily-lead-distribution",{body:{manual:true}});if(error)throw error;if(data?.error)throw new Error(data.error);return data}
export async function getNotifications(profile){let q=supabase.from("notifications").select("*").order("created_at",{ascending:false}).limit(30);if(profile?.role!=="admin")q=q.eq("user_id",profile?.id);else q=q.or(`user_id.eq.${profile?.id},user_id.is.null`);const{data,error}=await q;if(error)throw error;return data??[]}
export async function markNotificationRead(id){const{error}=await supabase.from("notifications").update({is_read:true}).eq("id",id);if(error)throw error}
export async function markAllNotificationsRead(userId){const{error}=await supabase.from("notifications").update({is_read:true}).or(`user_id.eq.${userId},user_id.is.null`);if(error)throw error}
export async function syncCalendlyBooking(payload){const{data,error}=await supabase.functions.invoke("calendly-sync",{body:payload});if(error)throw error;if(data?.error)throw new Error(data.error);return data}
