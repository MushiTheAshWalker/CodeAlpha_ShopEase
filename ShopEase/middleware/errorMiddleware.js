// One place for "not found" and errors.
const path = require('path');

function notFound(req, res) {
  if (req.originalUrl.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.status(404).sendFile(path.join(__dirname, '..', 'public', '404.html'));
}

// Express recognises an error handler by its four parameters.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = err.message;
  if (err.code === 'ER_DUP_ENTRY') { status = 409; message = 'That already exists'; }
  if (err.name === 'MulterError') { status = 400; message = err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be under 4 MB' : 'Upload not accepted'; }
  if (status >= 500) { console.error(err); message = 'Something went wrong'; }
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };
