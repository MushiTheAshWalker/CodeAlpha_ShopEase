// All requests to the backend go through here.
// Relative URLs mean the same code works locally and after deployment.
async function request(method, path, body) {
  const options = { method, headers: {} };
  if (body instanceof FormData) options.body = body; // file uploads
  else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    // No answer at all: the server is still starting, or the connection dropped.
    const error = new Error('Cannot reach the server right now. Check your internet connection.');
    error.status = 0;
    error.transient = true;
    throw error;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const waking = [502, 503, 504].includes(response.status) && !data.error;
    const error = new Error(waking ? 'The server is waking up. Please wait a moment.' : data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.transient = waking; // pages use this to wait and try again by themselves
    throw error;
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};
