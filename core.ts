import { social } from './social'
import { need, Problem } from './problem'
export { need, Problem } from './problem'
import { roomDesignSchema } from './room-design'
import {
  randomBytes,
  createHash,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto'
import { z } from 'zod'
import { edges, plaza, blank, interests } from './world'
export const uid = () => randomBytes(18).toString('hex')
export const hash = (s: string) =>
  createHash('sha256').update(s).digest('base64url')
export function issue(
  s: any,
  user: string,
  type: string,
  seconds: number,
  extra: any = {},
) {
  const token = uid() + uid()
  s.tokens = s.tokens.filter((t: any) => t.until > Date.now())
  s.tokens.push({
    id: uid(),
    digest: hash(token),
    user,
    type,
    until: Date.now() + seconds * 1000,
    ...extra,
  })
  return token
}
export function identity(s: any, key: string, types: string[]) {
  if (!key) return undefined
  const digest = hash(key)
  const t = s.tokens.find(
    (t: any) =>
      types.includes(t.type) && t.digest === digest && t.until > Date.now(),
  )
  return s.users.find((u: any) => u.id === t?.user)
}
export function connected(s: any, user: any) {
  return (
    !!user &&
    (user.rehearsal === true ||
      s.tokens.some(
        (token: any) =>
          token.user === user.id &&
          token.verified &&
          token.until > Date.now() &&
          (token.type === 'key' || token.type === 'access'),
      ))
  )
}
export const judgeSignupOpen = () => process.env.JUDGE_SIGNUP_OPEN !== '0'
export function canModerate(user: any) {
  return !!user && (user.admin === true || (user.judgeModerator === true && judgeSignupOpen()))
}
export function login(s: any, b: any, sessionType: 'session' | 'moderator' = 'session') {
  const email = z.string().trim().email().parse(b.email).toLowerCase(),
    password = z.string().min(10).max(128).parse(b.password)
  let u = s.users.find((v: any) => v.email === email)
  const enrolling = sessionType === 'moderator' && b.action === 'join-judging'
  const judging = enrolling || (sessionType === 'moderator' && b.action === 'judge-login' && judgeSignupOpen())
  if (enrolling) need(judgeSignupOpen(), 'Judge registration has closed.', 403)
  if (b.action === 'register' || (enrolling && !u)) {
    need(!u, 'Email already registered')
    const salt = uid()
    u = {
      id: uid(),
      email,
      name: z.string().trim().min(1).max(50).parse(b.name),
      salt,
      password: scryptSync(password, salt, 64).toString('hex'),
      admin: sessionType === 'moderator' && !judging,
      coins: 100,
    }
    s.users.push(u)
  }
  need(
    u &&
      timingSafeEqual(
        scryptSync(password, u.salt, 64),
        Buffer.from(u.password, 'hex'),
      ),
    'Invalid sign-in',
    401,
  )
  if (judging) u.judgeModerator = true
  if (sessionType === 'moderator') {
    need(canModerate(u), 'A moderator account is required.', 403)
    u.workspace = 'moderator'
  } else if (b.workspace === 'viewer' || b.workspace === 'builder') u.workspace = b.workspace
  return issue(s, u.id, sessionType, sessionType === 'moderator' ? 43200 : 86400 * 7)
}
const text = z.string().trim().max(3000),
  url = z
    .string()
    .url()
    .regex(/^https?:\/\//i),
  optional = url.or(z.literal(''))
export const fields = z
  .object({
    name: text.max(80),
    category: text.max(80),
    design: roomDesignSchema,
    story: text,
    country: text,
    founder: text,
    problem: text,
    audience: text,
    price: text,
    metric: text,
    updates: text,
    availability: text,
    testimonials: text,
    cta: text.max(60),
    contact: optional.or(z.string().regex(/^mailto:[^\s]+@[^\s]+$/)),
    url: optional,
    audio: optional.or(
      z
        .string()
        .max(1000080)
        .regex(/^data:audio\/(?:webm|mp4|ogg);base64,[A-Za-z0-9+/]+=*$/),
    ),
    video: optional,
    work: z.array(z.object({ name: text, url })).max(24),
    art: z.number().int().min(1).max(10),
    x: z.number().min(0.06).max(0.94),
    y: z.number().min(0.06).max(0.94),
  })
  .partial()
export function editor(s: any, u: any, action: string, b: any, image?: string) {
  need(u, 'Sign in first', 401)
  need(
    u.paid && connected(s, u),
    'Complete membership and verify an agent connection first',
    403,
  )
  let d = s.drafts.find((v: any) => v.id === b.id && v.owner === u.id)
  if (action === 'list') return s.drafts.filter((v: any) => v.owner === u.id)
  if (action === 'create') {
    d = {
      ...blank(),
      id: uid(),
      owner: u.id,
      status: 'draft',
      history: [],
      revision: 0,
    }
    s.drafts.push(d)
  }
  need(d, 'Draft unavailable', 404)
  if (action === 'get') return d
  need(d.status !== 'submitted', 'This revision is in review', 409)
  if (b.revision !== undefined)
    need(d.revision === b.revision, 'A newer draft exists. Reopen it.', 409)
  if (b.requestedPlot !== undefined && !d.slug) {
    const p = z
      .tuple([z.number().int(), z.number().int()])
      .parse(b.requestedPlot)
    if (String(p) !== String(d.requestedPlot))
      need(
        edges([...plaza, ...s.rooms.map((r: any) => r.pos)]).some(
          (free) => String(free) === String(p),
        ),
        'This plot has been filled. Choose another open plot.',
        409,
      )
    d.requestedPlot = p
  }
  Object.assign(d, fields.parse(b))
  if (image) d.image = image
  if (b.useBase === true) delete d.image
  d.status = 'draft'
  d.revision++
  if (action === 'submit') {
    need(d.design?.layout !== 'placed' || d.design.buildings.length > 0,
      'Place at least one building on the island before submitting.')
    need(
      d.name && d.story && d.url && d.cta,
      'Add a name, story, website and action',
    )
    d.status = 'submitted'
    d.history.push({ at: Date.now(), status: 'submitted' })
  }
  return d
}
export function review(s: any, u: any, b: any) {
  need(canModerate(u), 'Admin access required', 403)
  const d = s.drafts.find((v: any) => v.id === b.id)
  need(
    d?.status === 'submitted' && d.revision === b.revision,
    'Review is out of date',
    409,
  )
  need(d.owner !== u.id, 'A different moderator must review your island.', 403)
  const note = text.parse(b.note || '')
  if (b.action === 'return' || b.action === 'reject') {
    need(note, 'Include a review note')
    d.status = b.action === 'return' ? 'returned' : 'rejected'
  } else {
    const previous = s.rooms.find((r: any) => r.id === d.slug)
    const pos =
      previous?.pos ||
      edges([...plaza, ...s.rooms.map((r: any) => r.pos)]).find(
        (p) => String(p) === String(b.pos),
      )
    need(pos, 'Choose a free neighbouring tile', 409)
    if (!previous) {
      const base =
        d.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'room'
      d.slug = s.rooms.some((r: any) => r.id === base)
        ? base + '-' + uid().slice(0, 7)
        : base
    }
    const published = {
      ...fields.parse(d),
      image: d.image,
      id: d.slug,
      pos,
      owner: d.owner,
      published: previous?.published || Date.now(),
      updated: Date.now(),
      base: previous?.base ?? 0,
    }
    s.rooms = s.rooms.filter((r: any) => r.id !== d.slug)
    s.rooms.push(published)
    d.status = 'approved'
  }
  d.history.push({ at: Date.now(), status: d.status, note, reviewer: u.id, reviewerName: u.name, projectName:d.name, revision:d.revision })
  d.revision++
  return d
}
export function visible(s: any, u: any) {
  const events = s.events.filter(
    (e: any) => !e.private || e.members.includes(u?.id),
  )
  return {
    version: s.version ?? 0,
    rooms: s.rooms.map((r: any) => {
      const votes = s.votes.filter((v: any) => v.id === r.id)
      return {
        ...r,
        score: r.base + votes.reduce((n: number, v: any) => n + v.value, 0),
        vote: votes.find((v: any) => v.user === u?.id)?.value || 0,
      }
    }),
    user: u
      ? {
          id: u.id,
          name: u.name,
          admin: u.admin,
          canModerate: canModerate(u),
          workspace: u.workspace ?? (canModerate(u) ? 'moderator' : u.paid ? 'builder' : 'viewer'),
          paid: u.paid,
          connected: connected(s, u),
          coins: u.coins,
          keys: s.tokens
            .filter(
              (t: any) =>
                t.type === 'key' && t.user === u.id && t.until > Date.now(),
            )
            .map((t: any) => t.id),
        }
      : null,
    drafts: s.drafts.filter((d: any) => d.owner === u?.id),
    people: u
      ? s.users.map((v: any) => ({
          id: v.id,
          name: v.name,
          online: Date.now() - v.seen < 90000,
        }))
      : [],
    events,
  }
}
export function act(s: any, u: any, b: any, image?: string) {
  const a = b.action
  if (a === 'trail') {
    const order = interests[b.topic] || []
    const score = (r: any) =>
      order.includes(r.art)
        ? 10 - order.indexOf(r.art)
        : String(b.topic)
            .split(' ')
            .filter(
              (w: string) =>
                w.length > 3 &&
                (r.category + ' ' + r.story)
                  .toLowerCase()
                  .includes(w.toLowerCase()),
            ).length
    const list = [...s.rooms].sort((x, y) => score(y) - score(x)).slice(0, 3)
    return {
      ids: list.map((r) => r.id),
      reasons: list.map((r) => r.name + ' · ' + r.story.slice(0, 95)),
    }
  }
  need(u, 'Sign in first', 401)
  if (a === 'workspace') u.workspace = z.enum(['viewer','builder']).parse(b.role)
  else if (a === 'pay') u.paid = true
  else if (a === 'key') {
    need(u.paid, 'Activate membership first')
    return issue(s, u.id, 'key', 86400 * 90)
  } else if (a === 'revoke') {
    s.tokens = s.tokens.filter(
      (t: any) => !(t.id === b.id && t.user === u.id && t.type === 'key'),
    )
  } else if (a === 'vote') {
    need(
      s.rooms.some((r: any) => r.id === b.id) && [-1, 0, 1].includes(b.value),
      'Invalid vote',
    )
    s.votes = s.votes.filter((v: any) => v.id !== b.id || v.user !== u.id)
    if (b.value) s.votes.push({ id: b.id, value: b.value, user: u.id })
  } else if (['approve', 'return', 'reject', 'admin'].includes(a))
    throw new Problem('Use the moderator workspace.', 403)
  else if (['create', 'update', 'submit'].includes(a))
    return editor(s, u, a, b, image)
  else if (a === 'social') return social(s, u, b)
  else if (a !== 'presence') throw new Problem('Unknown action')
  u.seen = Date.now()
}
