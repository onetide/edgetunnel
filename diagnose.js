import worker from './_worker.js';

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (request.method !== 'GET' || !['/login', '/admin'].includes(path)) {
      return worker.fetch(request, env, ctx);
    }
    try {
      const response = await worker.fetch(request, env, ctx);
      const result = new Response(response.body, response);
      result.headers.set('X-Worker-Diagnostic', 'returned');
      return result;
    } catch (error) {
      console.error('Login request failed', error.name, error.stack?.split('\n').slice(1, 4));
      return new Response('Internal server error', {status: 500, headers: {
        'Cache-Control': 'no-store', 'X-Worker-Diagnostic': 'caught'
      }});
    }
  }
};
