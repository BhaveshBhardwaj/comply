// Forwards /api/* to the Python API, so the browser only ever talks to this app.
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://127.0.0.1:5000'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

type Context = { params: Promise<{ path: string[] }> }

async function forward(request: Request, { params }: Context): Promise<Response> {
  const path = (await params).path.map(encodeURIComponent).join('/')
  const contentType = request.headers.get('content-type')
  try {
    const response = await fetch(`${BACKEND_URL}/api/${path}`, {
      method: request.method,
      headers: contentType ? { 'content-type': contentType } : undefined,
      body: request.method === 'GET' ? undefined : await request.arrayBuffer(),
      cache: 'no-store',
    })
    return new Response(response.body, {
      status: response.status,
      headers: { 'content-type': response.headers.get('content-type') ?? 'application/json' },
    })
  } catch {
    return Response.json({ error: 'The Certify AI API is not running' }, { status: 502 })
  }
}

export { forward as GET, forward as POST }
