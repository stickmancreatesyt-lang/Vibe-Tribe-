import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import postgres from 'postgres'
import { seedRooms, migrateSeedRooms } from './world'
import { createClient } from '@supabase/supabase-js'
const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, { max: 4, prepare: false })
  : null
const storage =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { persistSession: false } },
      ).storage.from('rooms')
    : null
let local: DatabaseSync
function db() {
  if (!local) {
    const filename = process.env.VT_DB || '.data/city.sqlite'
    mkdirSync(dirname(filename), { recursive: true })
    local = new DatabaseSync(filename)
    local.exec(
      'pragma busy_timeout=5000; create table if not exists city(id text primary key, body text);create table if not exists art(id text primary key, data blob)',
    )
  }
  return local
}
let ready: Promise<void> | undefined
async function setup() {
  if (sql) {
    await sql`create table if not exists vt_city(id text primary key,body text not null)`
    await sql`create table if not exists vt_art(id text primary key,data bytea not null)`
    await sql`alter table vt_city enable row level security`
    await sql`alter table vt_art enable row level security`
  }
}
const init = () =>
  (ready ??= setup().catch((e) => {
    ready = undefined
    throw e
  }))
function initial(world: string) {
  return {
    users: [],
    tokens: [],
    clients: [],
    rooms:
      world === 'rehearsal' || process.env.EMPTY_WORLD === '1'
        ? []
        : seedRooms(),
    drafts: [],
    votes: [],
    events: [],
    version: 0,
  }
}
type Artwork = { id: string; data: Buffer }
export async function transaction<T>(
  world: string,
  fn: (s: any) => T,
  write = true,
  artwork?: Artwork,
): Promise<T> {
  await init()
  if (!storage || !artwork) return runTransaction(world, fn, write, artwork)
  const { error } = await storage.upload(artwork.id, artwork.data, { contentType: 'image/png' })
  if (error) throw error
  let validated = false
  try {
    return await runTransaction(world, state => {
      const result = fn(state)
      validated = true
      return result
    }, write)
  } catch (error) {
    // Once a database commit has been attempted, its outcome may be unknown.
    if (!validated) await storage.remove([artwork.id])
    throw error
  }
}
async function runTransaction<T>(world: string, fn: (s: any) => T, write: boolean, artwork?: Artwork): Promise<T> {
  function apply(body?: string) {
    const s = body ? JSON.parse(body) : initial(world)
    migrateSeedRooms(s)
    // Older acceptances recorded only the recipient. Restore both participants from the invitation.
    if (!s.friendshipVersion) {
      const requests = new Map<string,any>(s.events.filter((e:any)=>e.kind==='friend').map((e:any)=>[e.id,e]))
      for (const event of s.events) {
        const request = event.kind==='accept' && requests.get(event.parent)
        if (request && request.target===event.user) event.members=[request.user, request.target]
      }
      s.friendshipVersion=1
    }
    if (write) s.version = (s.version ?? 0) + 1
    const result = fn(s)
    return { result, body: write ? JSON.stringify(s) : '' }
  }
  if (sql)
    return (await sql.begin(async (t) => {
      if (write)
        await t`insert into vt_city values(${world},${JSON.stringify(initial(world))}) on conflict do nothing`
      const rows = write
        ? await t`select body from vt_city where id=${world} for update`
        : await t`select body from vt_city where id=${world}`
      const res = apply(rows[0]?.body)
      if (artwork) await t`insert into vt_art values(${artwork.id},${artwork.data})`
      if (write) await t`update vt_city set body=${res.body} where id=${world}`
      return res.result
    })) as T
  const d = db()
  d.exec(write ? 'begin immediate' : 'begin')
  try {
    const row = d.prepare('select body from city where id=?').get(world)
    const res = apply(row?.body as string)
    if (artwork) d.prepare('insert into art values(?,?)').run(artwork.id, artwork.data)
    if (write)
      d.prepare('insert or replace into city values(?,?)').run(world, res.body)
    d.exec('commit')
    return res.result
  } catch (e) {
    d.exec('rollback')
    throw e
  }
}
export async function readArt(id: string) {
  await init()
  if (storage) {
    const { data, error } = await storage.download(id)
    if (error) throw error
    return new Uint8Array(await data.arrayBuffer())
  }
  return sql
    ? (await sql`select data from vt_art where id=${id}`)[0]?.data
    : db().prepare('select data from art where id=?').get(id)?.data
}
