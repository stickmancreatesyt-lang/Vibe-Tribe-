import { useState, useRef, useEffect } from 'react'
import { BrandBuilder, IslandPlan, StudioMasthead, SubmittedIsland } from './brand-builder'
import { CreationRoutes } from './creation-routes'
import { RoomBoard } from './room-board'
import { areFriends } from '../lib/social'
import { AudioIntro } from './audio-intro'
import { edges, plaza } from '../lib/world'
import { islandPlots } from '../lib/scene/district-layout'
import { starterDesign } from '../lib/room-design'
import { islandTheme } from '../lib/island-theme'
import { art } from './world'
import {
  Plus,
  ArrowRight,
  Upload,
  KeyRound,
  Monitor,
  Smartphone,
  Check,
  Download,
  Compass,
  Hammer,
  ClipboardCheck,
} from 'lucide-react'
const workspaces = [
  {id:'viewer', name:'Viewer', detail:'Explore the city', icon:Compass},
  {id:'builder', name:'Builder', detail:'Build an island', icon:Hammer},
  {id:'moderator', name:'Moderator', detail:'Review submissions', icon:ClipboardCheck},
] as const
const portfolioFields = {
  name: 'Business name',
  category: 'Industry or skill',
  founder: 'Founder',
  country: 'Country',
  story: 'Your story',
  problem: 'Problem solved',
  audience: 'Audience',
  price: 'Pricing',
  metric: 'Achievement with date',
  url: 'Website URL',
  cta: 'Button label',
  contact: 'Contact URL or mailto link',
  updates: 'Updates and milestones',
  availability: 'Availability for work',
  testimonials: 'Customer testimonials',
  video: 'Demo video URL',
}

export function Account({
  s,
  api,
  show,
  authorize,
  chooseRole = false,
  afterSignIn,
  home,
  demo,
  switchMode,
  toast,
}: any) {
  const [register, set] = useState(false)
  const [pending, setPending] = useState(false)
  const [fault, setFault] = useState('')
  const [selection, select] = useState<string | null>(null)
  const role = chooseRole ? selection ?? s.user?.workspace ?? 'viewer' : 'builder'
  const openBuilder = () => {
    if (chooseRole && location.pathname !== '/studio') history.pushState({}, '', '/studio')
    show('Studio')
  }
  const openWorkspace = async () => {
    if (role === 'moderator') {
      if (demo) {location.assign('/admin/review');return}
      const res=await fetch('/api/v1/moderation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'use-member-account'})})
      if (!res.ok) throw Error((await res.json()).error || 'Could not open the review desk.')
      location.assign('/admin/review')
      return
    }
    if (s.user) await api('workspace',{role})
    if (role === 'viewer') home()
    else openBuilder()
  }
  const params = Object.fromEntries(
    new URLSearchParams(typeof location === 'undefined' ? '' : location.search),
  )
  async function run(task: () => Promise<void>) {
    if (pending) return
    setPending(true)
    setFault('')
    try {
      await task()
    } catch (e) {
      setFault(e instanceof Error ? e.message : 'Please try again.')
    } finally {
      setPending(false)
    }
  }
  if (authorize && demo)
    return (
      <section className="card">
        <h2>Connect your live account</h2>
        <p>
          Agent authorization uses the live city. Your rehearsal progress is
          saved.
        </p>
        <button
          className="primary"
          onClick={() => {
            document.cookie = 'vt_demo=0; Path=/; SameSite=Lax'
            location.reload()
          }}
        >
          Continue to live sign-in
        </button>
      </section>
    )
  if (s.user && authorize && !s.user.paid)
    return (
      <section className="card">
        <h2>Activate your island listing</h2>
        <p>
          Activate the one-time simulated $10 listing to link this agent as{' '}
          {s.user.name}.
        </p>
        <button
          className="primary"
          disabled={pending}
          onClick={() =>
            run(async () => {
              await api('pay')
            })
          }
        >
          Activate · $10 simulated
        </button>
        {fault && <p role="alert">{fault}</p>}
      </section>
    )
  if (s.user && authorize)
    return (
      <>
        <h2>Connect an agent</h2>
        <p>
          Allow this client to read, edit and submit your private drafts for 12
          hours as {s.user.name}?
        </p>
        <p>Return address · {params.redirect_uri}</p>
        <button
          className="primary"
          disabled={pending}
          onClick={() =>
            run(async () => location.assign(await api('consent', params)))
          }
        >
          Allow room access
        </button>
        {fault && <p role="alert">{fault}</p>}
      </>
    )
  return (
    <>
      {chooseRole && <fieldset className="account-roles">
        <legend>Choose your workspace</legend>
        <div>{workspaces.map(({id,name,detail,icon:Icon})=>
          <label key={id}><input type="radio" name="workspace" value={id} checked={role===id}
            onChange={()=>{select(id);setFault('')}}/><span><Icon size={19}/><strong>{name}</strong><small>{detail}</small></span></label>
        )}</div>
      </fieldset>}
      {s.user ? (
        <>
          <h2>{s.user.name}</h2>
          <div className="row">
            {chooseRole ? <button className="primary" disabled={pending} onClick={()=>run(openWorkspace)}>
              {role==='moderator' ? 'Open review desk' : role==='builder' ? 'Open builder studio' : 'Explore as viewer'}
            </button> : <button onClick={() => show('Studio')}>My studio</button>}
            <button onClick={() => show('Community')}>Community</button>
            <button
              onClick={() => api('logout').then(() => location.assign('/'))}
            >
              Sign out
            </button>
          </div>
          {fault && <p role="alert">{fault}</p>}
        </>
      ) : chooseRole && role === 'moderator' ? (
        <section className="card account-review-entry">
          <h2>Moderate the city</h2><p>Inspect a submitted island and its buildings, then publish it or send the builder feedback.</p>
          <div className="row"><a className="primary" href="/admin/setup">Create moderator account</a><a href="/admin/review">Moderator sign-in</a></div>
        </section>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const data = Object.fromEntries(new FormData(e.currentTarget))
            await run(async () => {
              await api(register ? 'register' : 'login', {...data,...(!authorize ? {workspace:role} : {})})
              if (!authorize && !afterSignIn?.()) {if (role==='viewer') home(); else openBuilder()}
            })
          }}
        >
          {fault && <p role="alert">{fault}</p>}
          <h2>{register ? 'Join Garden City' : 'Welcome to Vibe Tribe'}</h2>
          {register && (
            <label>
              Display name
              <input required name="name" />
            </label>
          )}
          <label>
            Email
            <input required name="email" type="email" autoComplete="email" />
          </label>
          <label>
            Password · 10 characters minimum
            <input
              required
              minLength={10}
              name="password"
              type="password"
              autoComplete={register ? 'new-password' : 'current-password'}
            />
          </label>
          <div className="row">
            <button className="primary" disabled={pending}>
              {register ? 'Create account' : 'Sign in'}
            </button>
            <button type="button" onClick={() => set(!register)}>
              {register ? 'Sign in instead' : 'Join Vibe Tribe'}
            </button>
          </div>
          {chooseRole && role === 'viewer' && <button type="button" onClick={home}>Explore as a guest</button>}
        </form>
      )}
      {demo && (
        <div className="row">
          <button onClick={() => show('Demo review')}>Rehearse moderation</button>
          <button onClick={() => api('empty').then(() => show('Studio'))}>
            Rehearse the first room
          </button>
          <button onClick={() => api('restore').then(() => show('Explore'))}>
            Restore ten example rooms
          </button>
        </div>
      )}
      {!authorize && (
        <button onClick={switchMode}>
          {demo ? 'Return to live city' : 'Open rehearsal world'} · Ctrl Shift M
        </button>
      )}
    </>
  )
}
function Connections({ s, api, toast }: any) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [reveal, setReveal] = useState(false)
  const address = location.origin + '/mcp'
  async function perform(task: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await task()
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : 'Connection failed. Please retry.',
      )
    } finally {
      setBusy(false)
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast('Copied to clipboard')
    } catch {
      setMessage(
        'Clipboard unavailable. Select the address or reveal the key and copy it manually.',
      )
    }
  }
  return (
    <section className="card agent-access">
      <h3>Agent access</h3>
      <p role="status">
        {s.user.connected
          ? 'Connection verified. Your private creation routes are open.'
          : 'Verify a connection by linking an MCP agent or making a request with your API key.'}
      </p>
      <code>{address}</code>
      <div className="row">
        <button onClick={() => copy(address)}>Copy MCP address</button>
        <button
          disabled={busy}
          onClick={() =>
            perform(async () => {
              setKey(await api('key'))
              setReveal(false)
            })
          }
        >
          <KeyRound /> Generate key
        </button>
      </div>
      {key && (
        <>
          <p>
            Copy your new key before leaving this page. Keep it off the
            livestream.
          </p>
          <input
            type={reveal ? 'text' : 'password'}
            aria-label="New private API key"
            readOnly
            value={key}
            onFocus={(e) => e.target.select()}
          />
          <div className="row">
            <button onClick={() => copy(key)}>Copy secret key</button>
            <button onClick={() => setReveal(!reveal)}>
              {reveal ? 'Hide key' : 'Reveal key'}
            </button>
            <button
              disabled={busy}
              onClick={() =>
                perform(async () => {
                  const response = await fetch('/api/v1/template', {
                    headers: { Authorization: 'Bearer ' + key },
                    cache: 'no-store',
                  })
                  if (!response.ok)
                    throw Error((await response.json()).error || 'Key rejected')
                  await api()
                  setMessage('API connection verified.')
                })
              }
            >
              Test API connection
            </button>
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}
      {s.user.keys.map((id: string) => (
        <button
          key={id}
          disabled={busy}
          onClick={() =>
            perform(async () => {
              const lastCreated = s.user.keys.at(-1) === id
              await api('revoke', { id })
              if (lastCreated) {
                setKey('')
                setReveal(false)
              }
              setMessage('API key revoked.')
            })
          }
        >
          Revoke key · {id.slice(-6)}
        </button>
      ))}
    </section>
  )
}
export function Studio(props: any) {
  const { s, api, show, admin, toast, demo } = props
  const [d, set] = useState<any>(null),
    [phone, mobile] = useState(false),
    [note, comment] = useState(''),
    [pos, place] = useState(''),
    [busy, wait] = useState(false),
    [drag, hover] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!admin) return
    set((open: any) => open && s.drafts.some((row: any) =>
      row.id === open.id && row.status === 'submitted' && row.revision === open.revision) ? open : null)
  }, [admin, s.drafts])
  const plot = props.requestedPlot
  const plotMessage = !admin && props.plotQuery && (
    <aside className="plot-request">
      <strong>
        {plot
          ? 'Build on plot ' + plot.join(', ')
          : 'This plot is already occupied'}
      </strong>
      {plot
        ? 'Your island and portfolio go live together after admin approval.'
        : 'Choose a different plot on the map, or let the administrator pick a free plot.'}
    </aside>
  )
  async function createDraft(body: any = {}) {
    return api('create', { ...body, ...(plot ? { requestedPlot: plot } : {}) })
  }
  if (!s.user)
    return (
      <>
        {admin ? <h2>Administrator sign-in</h2> : <StudioMasthead />}
        {plotMessage}
        <Account {...props} />
      </>
    )
  if (!admin && !s.user.paid)
    return (
      <>
        <StudioMasthead />
        {plotMessage}
        <section className="card">
          <h3>Activate your membership</h3>
          <p>
            Activate membership and your one-time $10 listing. This checkout is
            simulated. You will not be charged.
          </p>
          <button className="primary" onClick={() => api('pay')}>
            Activate · $10 simulated
          </button>
        </section>
      </>
    )
  const drafts = s.drafts.filter((x: any) =>
    admin ? x.status === 'submitted' : x.owner === s.user.id,
  )
  const free = edges([...plaza, ...s.rooms.map((x: any) => x.pos)])
  if (!d)
    return (
      <>
        {admin ? (
          <header className="moderation-header">
            <div><h2>Rooms awaiting review</h2>
              <p>{drafts.length ? 'Inspect each island and its portfolio, then choose its place in the city.' : 'New submissions will appear here when a member sends an island for review.'}</p>
            </div>
            <span>{drafts.length} pending</span>
          </header>
        ) : (
          <StudioMasthead paid connected={s.user.connected} />
        )}
        {plotMessage}
        {!admin && (
          <>
            {!demo && (
              <CreationRoutes
                connected={s.user.connected}
                createDraft={createDraft}
                openDraft={set}
              />
            )}
            {!demo && <Connections {...props} />}
            {s.user.connected && (
              <div className="row">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={async () => {
                    if (busy) return
                    wait(true)
                    try {
                      set(await createDraft({design: starterDesign(islandTheme(7).primary)}))
                    } catch (e) {
                      toast(
                        e instanceof Error
                          ? e.message
                          : 'Could not create draft',
                      )
                    } finally {
                      wait(false)
                    }
                  }}
                >
                  <Plus />
                  New private draft
                </button>
              </div>
            )}
          </>
        )}
        {drafts.map((x: any) => (
          <button
            key={x.id}
            className="item studio-draft"
            onClick={() => {
              set(x)
              place(
                admin &&
                  x.requestedPlot &&
                  free.some((p) => String(p) === String(x.requestedPlot))
                  ? String(x.requestedPlot)
                  : '',
              )
              comment('')
            }}
          >
            <img src={art(x) + (admin && x.image && !demo ? "?review=1" : "")} alt="" />
            <span>
              {x.name || 'Untitled studio'}
              <small>
                {x.status} · revision {x.revision}{admin && ' · ' + islandPlots(x.design).length + ' buildings'}
              </small>
            </span>
            <ArrowRight />
          </button>
        ))}
        {admin && !drafts.length && <p className="moderation-empty"><Check size={18} /> The queue is clear.</p>}
      </>
    )
  const locked = admin || d.status === 'submitted'
  async function commit(action: string, extra: any = {}) {
    if (busy) return
    wait(true)
    try {
      const result = await api(action, {
        ...(admin ? {id:d.id, revision:d.revision} : d),
        ...(!admin && !d.slug && plot ? { requestedPlot: plot } : {}),
        note,
        pos: pos.split(',').map(Number),
        ...extra,
      })
      set(action === 'update' ? result : null)
      toast(
        action === 'update' ? 'Private draft saved' : action === 'submit' ? 'Submitted for moderator review' : 'Review status updated',
      )
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save this revision')
    } finally {
      wait(false)
    }
  }
  async function upload(f?: File) {
    hover(false)
    if (!f) return
    if (f.size > 5242880) return toast('Choose a PNG under 5 MiB')
    const reader = new FileReader()
    reader.onload = () =>
      commit('update', { png: reader.result, useBase: false })
    reader.readAsDataURL(f)
  }
  return (
    <>
      <div className="row">
        <button onClick={() => set(null)}>{admin ? '← Review queue' : '← All drafts'}</button>
        <b>
          {d.status} · Revision {d.revision}
        </b>
      </div>
      {admin && <h2>{d.name}</h2>}
      {(!admin && plotMessage) ||
        (d.requestedPlot && (
          <aside className="plot-request">
            <strong>Requested plot {d.requestedPlot.join(', ')}</strong>
            {admin &&
              'Confirm the placement and review the portfolio before publishing.'}
          </aside>
        ))}
      <div className="columns">
        <section>
          {!locked && (
            <>
              <BrandBuilder
                draft={d}
                change={(design) => set({ ...d, design })}
              />
              <button
                className="workshop-save"
                disabled={busy}
                onClick={() => commit('update')}
              >
                {busy ? 'Saving…' : 'Save island design'}
              </button>
              <h3>Room artwork</h3>
              <input
                hidden
                ref={file}
                type="file"
                accept="image/png"
                onChange={(e) => upload(e.target.files?.[0])}
              />
              <button
                className={'drop ' + (drag ? 'over' : '')}
                onDragOver={(e) => {
                  e.preventDefault()
                  hover(true)
                }}
                onDragLeave={() => hover(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  upload(e.dataTransfer.files[0])
                }}
                onClick={() => file.current?.click()}
              >
                <Upload />
                Drop or choose a transparent 1024 × 1024 PNG
              </button>
              <label>
                Or choose a furnished studio
                <select
                  value={d.image ? '' : d.art}
                  onChange={(e) =>
                    set({
                      ...d,
                      image: undefined,
                      useBase: true,
                      art: Number(e.target.value),
                    })
                  }
                >
                  <option disabled value="">
                    Custom artwork
                  </option>
                  {[
                    'Recording',
                    'Launch',
                    'Workshop',
                    'Fitness',
                    'Clubhouse',
                    'Retreat',
                    'Design',
                    'Phone',
                    'Construction',
                    'Library',
                  ].map((n, i) => (
                    <option key={n} value={i + 1}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <h3>Portfolio</h3>
              {Object.entries(portfolioFields).map(([k, label]) => (
                <label key={k}>
                  {label}
                  {k === 'testimonials' ? <textarea rows={3} value={d[k] || ''} placeholder="One customer quote and credit per line" onChange={e=>set({...d,[k]:e.target.value})}/> : <input value={d[k] || ''} onChange={e=>set({...d,[k]:e.target.value})}/>}
                </label>
              ))}
              <AudioIntro
                value={d.audio}
                change={(audio) => set((draft: any) => ({ ...draft, audio }))}
                notify={toast}
              />
              <h3>Featured work</h3>
              {d.work.map((w: any, i: number) => (
                <div key={i}>
                  <input
                    placeholder="Project name"
                    value={w.name}
                    onChange={(e) =>
                      set({
                        ...d,
                        work: d.work.map((v: any, j: number) =>
                          i === j ? { ...v, name: e.target.value } : v,
                        ),
                      })
                    }
                  />
                  <input
                    placeholder="https://"
                    value={w.url}
                    onChange={(e) =>
                      set({
                        ...d,
                        work: d.work.map((v: any, j: number) =>
                          i === j ? { ...v, url: e.target.value } : v,
                        ),
                      })
                    }
                  />
                  <button
                    disabled={!i}
                    onClick={() => {
                      const work = [...d.work]
                      work.splice(i, 1)
                      work.splice(i - 1, 0, w)
                      set({ ...d, work })
                    }}
                  >
                    Move up
                  </button>
                  <button
                    onClick={() =>
                      set({
                        ...d,
                        work: d.work.filter((_: any, j: number) => j !== i),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  set({ ...d, work: [...d.work, { name: '', url: '' }] })
                }
              >
                Add project
              </button>
              <div className="row">
                <button disabled={busy} onClick={() => commit('update')}>
                  Save privately
                </button>
                <button
                  disabled={busy}
                  className="primary"
                  onClick={() => commit('submit')}
                >
                  Submit for review
                </button>
              </div>
            </>
          )}
          {admin && (
            <>
              <SubmittedIsland key={d.id} design={d.design ?? { ...starterDesign(islandTheme(d.art).primary), layout: undefined }} art={d.art} />
              <h3>Review placement</h3>
              {d.slug ? (
                <p>Keep the existing map location and public link.</p>
              ) : (
                <label>
                  Free neighbouring tile · axial coordinates
                  <select value={pos} onChange={(e) => place(e.target.value)}>
                    <option value="">Choose a tile</option>
                    {free.map((p) => (
                      <option key={String(p)}>{String(p)}</option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Review note
                <textarea
                  value={note}
                  onChange={(e) => comment(e.target.value)}
                />
              </label>
              <div className="row">
                <button
                  disabled={!note.trim() || busy || d.owner === s.user.id}
                  onClick={() => commit('return')}
                >
                  Request changes
                </button>
                {!demo && <button disabled={!note.trim() || busy || d.owner === s.user.id} onClick={() => commit('reject')}>Reject submission</button>}
                <button
                  className="primary"
                  disabled={
                    busy || d.owner === s.user.id || (!d.slug && !free.some((p) => String(p) === pos))
                  }
                  onClick={() => commit('approve')}
                >
                  Approve and publish
                </button>
              </div>
            </>
          )}
          <h3>Review history</h3>
          {d.history.map((h: any, i: number) => (
            <p key={i}>
              {new Date(h.at).toLocaleString()} · {h.status}{h.reviewerName && ' · ' + h.reviewerName} {h.note}
            </p>
          ))}
        </section>
        <section className="preview">
          <div className="row">
            <button aria-pressed={!phone} onClick={() => mobile(false)}>
              <Monitor />
              Desktop
            </button>
            <button aria-pressed={phone} onClick={() => mobile(true)}>
              <Smartphone />
              Phone
            </button>
          </div>
          <article className="card" style={{ maxWidth: phone ? 345 : '100%' }}>
            <small>Private preview</small>
            {!admin && d.design && <IslandPlan art={d.art} design={d.design} />}
            <button
              className="position"
              disabled={locked}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect()
                set({
                  ...d,
                  x: Math.max(
                    0.06,
                    Math.min(0.94, (e.clientX - box.left) / box.width),
                  ),
                  y: Math.max(
                    0.06,
                    Math.min(0.94, (e.clientY - box.top) / box.height),
                  ),
                })
              }}
            >
              <img src={art(d) + (admin && d.image && !demo ? "?review=1" : "")} alt="Room preview" />
              <Monitor
                style={{ left: d.x * 100 + '%', top: d.y * 100 + '%' }}
              />
            </button>
            {!locked && (
              <small>Tap your mainframe to place its interactive target.</small>
            )}
            <h2>{d.name}</h2>
            <dl className="portfolio-proof">
              {Object.entries(portfolioFields).filter(([k]) => k !== 'name' && k !== 'video' && d[k]).map(([k, label]) =>
                <div key={k}><dt>{label}</dt><dd>{d[k]}</dd></div>
              )}
            </dl>
            {d.audio && <audio controls aria-label="Audio introduction" src={d.audio} />}
            {d.video && <video controls aria-label="Product demo" src={d.video} />}
            {d.work.length > 0 && <section className="review-work">
              <h3>Featured work</h3>
              {d.work.map((w: any, i: number) => <div key={i}><strong>{w.name}</strong><small>{w.url}</small></div>)}
            </section>}
          </article>
        </section>
      </div>
    </>
  )
}
export function Community({ s, room, api, show, begin, toast, signInForRoom }: any) {
  const [id, choose] = useState(room?.id || s.rooms[0]?.id)
  const [section, tab] = useState('Community')
  const current = s.rooms.find((r:any)=>r.id===id) ?? s.rooms[0]
  if (!current) return <p>Community opens with the first published island.</p>
  return <div className="community-desk"><label>Community room<select value={current.id} onChange={e=>choose(e.target.value)}>
    {s.rooms.map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
    <div className="board-actions">{['Community','Updates','Support','Members'].map(k=><button key={k} aria-pressed={section===k} onClick={()=>tab(k)}>{k}</button>)}</div>
    {section==='Members' ? <MemberActivity key={current.id} {...{s,room:current,api,show,toast}}/> :
      <RoomBoard key={current.id+section} {...{s,room:current,api,show:(panel:string)=>panel==="Account" ? signInForRoom(current.id,section) : show(panel),begin,toast}} section={section as 'Community'|'Updates'|'Support'}/>}
  </div>
}
function MemberActivity({s,room,api,show,toast}:any) {
  const [kind,activity]=useState('friend'), [target,to]=useState(''), [members,group]=useState<string[]>([]), [pending,wait]=useState(false)
  const lock=useRef(false)
  if(!s.user) return <button onClick={()=>show('Account')}>Sign in to meet other members</button>
  const u=s.user, people=s.people.filter((p:any)=>p.id!==u.id)
  async function post(data:any) {
    if(lock.current) return false
    lock.current=true;wait(true)
    try { await api('social',{room:room.id,...data});toast('Saved');return true }
    catch {return false} finally {lock.current=false;wait(false)}
  }
  const memberKinds=['friend','accept','message','invite','group','reply','meetup','rsvp','chat']
  const feed=s.events.filter((e:any)=>memberKinds.includes(e.kind) && (e.private || e.room===room.id) ||
    (['launch','repost'].includes(e.kind) && (areFriends(s.events,u.id,e.user) || e.user===u.id)))
  return <div className="room-board"><button aria-pressed={s.events.some((e:any)=>e.room===room.id && e.user===u.id && e.kind==='follow')} disabled={pending} onClick={()=>post({kind:'follow'})}>Follow room</button>
    <form onSubmit={async ev=>{ev.preventDefault();const form=ev.currentTarget;if(await post({kind,target,members,text:new FormData(form).get('message') || ''}))form.reset()}}>
      <label>Activity<select value={kind} onChange={e=>activity(e.target.value)}>{Object.entries({friend:'Friend request',message:'Private message',invite:'Invite collaborator',group:'Private group',chat:'Room chat',...(room.owner===u.id || u.admin?{meetup:'Schedule meetup'}:{})}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {['friend','message','invite','group'].includes(kind) && <label>Recipient<select required value={target} onChange={e=>to(e.target.value)}><option value="">Choose member</option>{people.map((p:any)=><option key={p.id} value={p.id}>{p.name}{p.online?' · online':''}</option>)}</select></label>}
      {kind==='group' && people.map((p:any)=><label key={p.id}><input type="checkbox" checked={members.includes(p.id)} onChange={e=>group(e.target.checked?[...members,p.id]:members.filter(v=>v!==p.id))}/>{p.name}</label>)}
      <label>{kind==='meetup'?'Date and time':'Message'}<input name="message" required={['chat','message','meetup'].includes(kind)} type={kind==='meetup'?'datetime-local':'text'} maxLength={3000}/></label><button disabled={pending}>Send</button>
    </form>
    <h3>Member activity</h3>{feed.map((e:any)=><article className="board-entry" key={e.id}><small>{e.name} · {e.kind} · {s.rooms.find((r:any)=>r.id===e.room)?.name}{e.private?' · Private':''}</small><p>{e.text}</p>
      {e.kind==='friend' && e.target===u.id && !areFriends(s.events,u.id,e.user) && <button disabled={pending} onClick={()=>post({room:e.room,kind:'accept',parent:e.id,text:'Accepted'})}>Accept friend request</button>}
      {e.kind==='launch' && areFriends(s.events,u.id,e.user) && !s.events.some((v:any)=>v.kind==='repost' && v.parent===e.id && v.user===u.id) && <button disabled={pending} onClick={()=>post({room:e.room,kind:'repost',parent:e.id})}>Repost update</button>}
      {e.kind==='meetup' && <button disabled={pending} onClick={()=>post({room:e.room,kind:'rsvp',parent:e.id,text:'Attending'})}>RSVP · {s.events.filter((v:any)=>v.kind==='rsvp' && v.parent===e.id).length}</button>}
      {e.private && <form onSubmit={async ev=>{ev.preventDefault();const f=ev.currentTarget;if(await post({room:e.room,kind:'reply',parent:e.id,text:new FormData(f).get('reply')}))f.reset()}}><input required name="reply" aria-label="Private reply"/><button disabled={pending}>Reply</button></form>}
    </article>)}</div>
}
