const { timingSafeEqual } = require('node:crypto');
const { Pool } = require('pg');
let pool;
function authorized(req) {
  const expected = process.env.OPARETOR_ACCESS_TOKEN;
  if (!expected || expected.length < 32) return false;
  const value = req.headers.authorization || '';
  if (typeof value !== 'string' || !value.startsWith('Bearer ')) return false;
  const a = Buffer.from(value.slice(7)), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
module.exports = async function(req, res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return res.status(405).json({error:'Method not allowed'}); }
  if (!process.env.OPARETOR_ACCESS_TOKEN || process.env.OPARETOR_ACCESS_TOKEN.length < 32 || !process.env.DATABASE_URL) return res.status(503).json({error:'Database or access configuration is not ready'});
  if (!authorized(req)) return res.status(401).json({error:'Unauthorized'});
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({error:'Invalid JSON'}); } }
  if (!body || Object.keys(body).some(k => !['uids'].includes(k)) || !Array.isArray(body.uids) || body.uids.length < 1 || body.uids.length > 20 || body.uids.some(x=>typeof x !== 'string' || !/^\d{5,25}$/.test(x))) return res.status(400).json({error:'Provide 1–20 numeric UIDs only; no passwords or session cookies'});
  const uids = [...new Set(body.uids)];
  try {
    if (!pool) pool = new Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:5000});
    const {rows} = await pool.query('SELECT uid, display_name, username FROM authorized_profiles WHERE uid = ANY($1::varchar[])',[uids]);
    const lookup = new Map(rows.map(r=>[r.uid,r]));
    return res.status(200).json({success:true,results:uids.map(uid=>lookup.has(uid)?{uid,status:'success',name:lookup.get(uid).display_name,username:lookup.get(uid).username}:{uid,status:'pending'})});
  } catch (err) {
    return res.status(503).json({error:'Authorized profile registry unavailable'});
  }
};
