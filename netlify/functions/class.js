// Lets in anyone with a verified, active login, then fetches one class sheet server-side
// (sheet URLs and the secret key never reach the browser).
exports.handler = async (event) => {
  const reply = (c, b) => ({ statusCode: c, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  try {
    const { SUPABASE_URL, SUPABASE_ANON_KEY, SHEET_KEY, REQUIRE_STAFF } = process.env;
    const token = (event.headers.authorization || '').replace('Bearer ', '');
    const id = (event.queryStringParameters || {}).id || '';
    if (!token || !/^[A-Z0-9]{2,8}$/.test(id)) return reply(400, { error: 'Bad request' });
    const h = { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token };
    const u = await fetch(SUPABASE_URL + '/auth/v1/user', { headers: h });
    if (!u.ok) return reply(401, { error: 'Session ended. Please sign in again.' });
    const user = await u.json();
    if (!user.email_confirmed_at && !user.confirmed_at) return reply(403, { error: 'Verify your email first.' });
    if (REQUIRE_STAFF === '1') {
      const s = await fetch(`${SUPABASE_URL}/rest/v1/staff?email=eq.${encodeURIComponent((user.email || '').toLowerCase())}&active=eq.true&select=email`, { headers: h });
      if (!(await s.json()).length) return reply(403, { error: 'This account is not on the staff list.' });
    }
    const url = process.env.SHEET_API_URL;
    if (!url) return reply(404, { error: 'Sheet service not connected yet.' });
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'id=' + id + '&key=' + encodeURIComponent(SHEET_KEY));
    return reply(200, await r.json());
  } catch (e) { return reply(500, { error: 'Could not read the sheet.' }); }
};
