const { Pool } = require('pg');
let pool;
module.exports = async function(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method !== 'GET') return res.status(405).json({error:'Method not allowed'});
  const configured = !!process.env.DATABASE_URL;
  const accessConfigured = (process.env.OPARETOR_ACCESS_TOKEN || '').length >= 32;
  if (!configured) return res.status(503).json({status:'degraded',database:'not_configured',accessConfigured});
  try {
    if (!pool) pool = new Pool({connectionString:process.env.DATABASE_URL,max:1,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:5000});
    await pool.query('SELECT uid, display_name, username FROM public.authorized_profiles WHERE false');
    return res.status(200).json({status:'ok',service:'Oparetor',database:'connected',registry:'ready',accessConfigured});
  } catch {
    return res.status(503).json({status:'degraded',database:'unavailable',accessConfigured});
  }
};
