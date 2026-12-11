// Runs daily so the free Supabase project never pauses from inactivity.
export default async () => {
  await fetch(process.env.SUPABASE_URL + '/rest/v1/results_archive?select=class_id&limit=1', { headers: { apikey: process.env.SUPABASE_ANON_KEY } });
};
export const config = { schedule: '@daily' };
