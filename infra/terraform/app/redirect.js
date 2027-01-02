// Sends visitors of another domain to the same page on the main domain.
function handler(event) {
  var request = event.request;
  var query = Object.keys(request.querystring).map(function (name) {
    var entry = request.querystring[name];
    return (entry.multiValue || [entry]).map(function (v) { return v.value === '' ? name : name + '=' + v.value; }).join('&');
  }).join('&');
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: { location: { value: 'https://MAIN_DOMAIN' + request.uri + (query ? '?' + query : '') } }
  };
}
