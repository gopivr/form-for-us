function handler(event) {
  var request = event.request;

  if (request.uri.indexOf('/api/') === 0) {
    return {
      statusCode: 503,
      statusDescription: 'Service Unavailable',
      headers: { 'content-type': { value: 'application/json' } },
      body: '{"error":"FresVeg is currently switched off."}'
    };
  }

  var lastSegment = request.uri.substring(request.uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    request.uri = '/index.html';
  }
  return request;
}
