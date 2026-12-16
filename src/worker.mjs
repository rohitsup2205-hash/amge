export default {
  fetch(request) {
    if (new URL(request.url).pathname !== '/health') {
      return Response.json({error: 'Not found'}, {status: 404})
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}})
    }
    return new Response(request.method === 'HEAD' ? null : JSON.stringify({service: 'amge', status: 'ok'}), {
      headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}
    })
  }
}
