'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ClipboardCheck, KeyRound, LogOut, RefreshCw } from 'lucide-react'
import { Studio } from '../studio'
import './workspace.css'

type Decision = {id:string; at:number; name:string; status:string; note?:string; reviewerName?:string; revision?:number}
const decisionLabels:Record<string,string> = {approved:'Approved', returned:'Changes requested', rejected:'Rejected', submitted:'Returned to review'}
type Queue = {user:{id:string;name:string;admin:boolean}; drafts:any[]; rooms:{pos:number[]}[]; history:Decision[]}
export default function AdminWorkspace({setup = false, judging}:{setup?:boolean; judging:boolean}) {
  const [state,setState] = useState<Queue|null>(null)
  const [loading,setLoading] = useState(true), [busy,setBusy] = useState(false)
  const [history,showHistory] = useState(false), [fault,error] = useState(''), [notice,notify] = useState('')
  const latest = useRef(0)
  const api = useCallback(async (action = '', data:Record<string,unknown> = {}) => {
    const sequence = ++latest.current
    const res = await fetch('/api/v1/moderation', {
      method:action ? 'POST' : 'GET', cache:'no-store',
      headers:{'Content-Type':'application/json'},
      body:action ? JSON.stringify({...data,action}) : undefined,
    })
    const result = await res.json()
    if (!res.ok) {
      if (res.status === 401 && latest.current === sequence) setState(null)
      if (!action && res.status === 401) return
      throw Error(result.error || 'Could not reach the moderation desk.')
    }
    if (sequence === latest.current) setState(result.state)
    return result.value
  },[])
  const refresh = useCallback(async () => {
    try { await api(); error('') }
    catch(e) {error(e instanceof Error ? e.message : 'Could not load the review queue.')}
    finally {setLoading(false)}
  },[api])
  useEffect(() => {void refresh()},[refresh])
  async function perform(action:string,data:Record<string,unknown>={}) {
    setBusy(true); error(''); notify('')
    try {
      await api(action,data)
      if (setup && ['join-judging','setup'].includes(action)) location.replace('/admin/review')
    }
    catch(e){error(e instanceof Error ? e.message : 'Please try again.')}
    finally {setBusy(false)}
  }
  return <main className="mod-page">
    <header className="mod-nav"><a href="/"><ArrowLeft size={16}/> Public city</a>
      {state && <a href="/account">Account</a>}
      {state && <button disabled={busy} onClick={()=>perform('logout')}><LogOut size={16}/> Sign out</button>}
    </header>
    <div className={'sheet mod-desk'+(!state?' mod-access':'')}>
      <div className="mod-identity"><ClipboardCheck size={22}/><span>Vibe Tribe moderation</span></div>
      {fault && <p role="alert" className="mod-fault">{fault}</p>}
      {loading ? <p role="status">Opening the review desk…</p> : !state ? <>
        <h1>{setup ? (judging ? 'Create a moderator account' : 'Set up a moderator') : 'Moderator sign-in'}</h1>
        <p>{setup ? (judging ? 'Moderator signup is open to everyone during judging. Register with a new email, or use your existing member email and password.' : 'Use the project’s private setup key to create a dedicated moderator account.') : 'Sign in to review island designs and decide which projects join the city.'}</p>
        {judging && !setup && <a className="mod-enroll" href="/admin/setup">Sign up as a moderator <span aria-hidden="true">→</span></a>}
        <form onSubmit={e=>{e.preventDefault();void perform(setup ? (judging ? 'join-judging' : 'setup') : (judging ? 'judge-login' : 'login'), Object.fromEntries(new FormData(e.currentTarget)))}}>
          {setup && <label>Moderator name<input name="name" autoComplete="name" maxLength={50} required/></label>}
          <label>Email<input name="email" autoComplete="username" type="email" required/></label>
          <label>Password<input name="password" autoComplete={setup?'new-password':'current-password'} type="password" minLength={10} maxLength={128} aria-describedby={setup?'moderator-password-hint':undefined} required/></label>
          {setup && <small id="moderator-password-hint">Use at least 10 characters.</small>}
          {setup && !judging && <label>Administrator setup key<input name="secret" type="password" autoComplete="off" required/></label>}
          <button className="primary" disabled={busy}><KeyRound size={16}/>{setup ? (judging ? 'Join review desk' : 'Create moderator account') : 'Sign in as moderator'}</button>
        </form>
        {(setup || !judging) && <a className="mod-switch" href={setup?'/admin/review':'/admin/setup'}>{setup?'Already a moderator? Sign in':'Set up a moderator account'}</a>}
      </> : <>
        <div className="mod-title"><div><h1>Review desk</h1><p>Signed in as {state.user.name}</p></div>
          <button onClick={refresh}><RefreshCw size={15}/> Refresh</button></div>
        <nav className="mod-tabs" aria-label="Moderation views">
          <button aria-pressed={!history} onClick={()=>{showHistory(false);notify('')}}>Pending · {state.drafts.length}</button>
          <button aria-pressed={history} onClick={()=>{showHistory(true);notify('')}}>Review history</button>
        </nav>
        {notice && <p className="mod-notice" role="status">{notice}</p>}
        {history ? <section aria-label="Moderation history"><h2>Past decisions</h2>
          {state.history.length ? <ol className="mod-history">{state.history.map((h,i)=><li key={h.id+'-'+h.at+'-'+i}>
            <strong>{h.name}</strong><span>{decisionLabels[h.status]} · {new Date(h.at).toLocaleString()}</span>
            {h.reviewerName && <small>Reviewed by {h.reviewerName}{h.revision !== undefined && ' · revision '+h.revision}</small>}{h.note && <p>{h.note}</p>}
          </li>)}</ol> : <p>Decisions will appear here after the first review.</p>}
        </section> : <Studio admin s={state} api={api} toast={notify} demo={false}/>}
      </>}
    </div>
  </main>
}
