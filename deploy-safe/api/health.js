module.exports = function(req, res) { res.setHeader('Cache-Control', 'no-store'); res.status(200).json({status:'ok', service:'Oparetor', mode:'safe-preview'}); };
