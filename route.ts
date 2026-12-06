import { NextRequest } from 'next/server'
import { transaction } from '../../../lib/db'
import { hash, issue, need, uid } from '../../../lib/core'
import { origin } from '../../../lib/api'
export async function POST(r: NextRequest) {
  try {
    if (r.nextUrl.pathname.endsWith('/register')) {
      const b = await r.json()
      need(
        Array.isArray(b.redirect_uris) &&
          b.redirect_uris.length &&
          b.redirect_uris.every((v: string) => {
            const u = new URL(v)
            return (
              !u.hash &&
              (u.protocol === 'https:' ||
                (u.protocol === 'http:' &&
                  ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)))
            )
          }),
        'Invalid redirect',
      )
      const client = {
        client_id: uid(),
        client_name: String(b.client_name || 'Agent').slice(0, 100),
        redirect_uris: b.redirect_uris,
        token_endpoint_auth_method: 'none',
        grant_types: ['authorization_code'],
        response_types: ['code'],
      }
      await transaction('live', (s) => {
        s.clients.push(client)
      })
      return Response.json(client, { status: 201 })
    }
    if (r.nextUrl.pathname !== '/oauth/token')
      return Response.json({ error: 'Endpoint unavailable' }, { status: 404 })
    const b = Object.fromEntries(new URLSearchParams(await r.text()))
    if (b.grant_type !== 'authorization_code')
      return Response.json({ error: 'unsupported_grant_type' }, { status: 400 })
    const token = await transaction('live', (s) => {
      const t = s.tokens.find(
        (t: any) =>
          t.digest === hash(b.code || '') &&
          t.type === 'code' &&
          t.until > Date.now(),
      )
      need(
        t &&
          b.grant_type === 'authorization_code' &&
          t.client === b.client_id &&
          t.redirect === b.redirect_uri &&
          t.challenge === hash(b.code_verifier || '') &&
          (!b.resource || b.resource === origin(r) + '/mcp'),
        'invalid_grant',
      )
      s.tokens = s.tokens.filter((v: any) => v !== t)
      return issue(s, t.user, 'access', 43200)
    })
    return Response.json(
      {
        access_token: token,
        token_type: 'Bearer',
        expires_in: 43200,
        scope: 'rooms',
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error && e.message === 'invalid_grant'
            ? 'invalid_grant'
            : 'invalid_request',
      },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
