module.exports = function(req, res) { res.setHeader('Cache-Control', 'no-store'); res.status(403).json({error:'Route disabled pending credential-safety review'}); };
