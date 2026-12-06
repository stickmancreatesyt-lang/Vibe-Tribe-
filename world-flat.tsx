'use client'
import { MapSnapshot } from './map-snapshot'
import { CompanyCountry, CountryFrame } from "./company-country";
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  LocateFixed,
  Minus,
  Plus,
  Monitor,
  Sprout,
  ArrowRight,
  MapPin,
} from 'lucide-react'
import Effects, { snapshot } from './effects'
import { islandTheme } from '../lib/island-theme'
import { Camera } from 'lucide-react'
import {
  xy,
  plaza,
  height,
  mapRise as rise,
  route,
  townSquare,
  spriteFrame,
  worldBounds,
} from '../lib/world'
export function art(r: any) {
  return r.landmark
    ? '/tribe-center.webp'
    : r.image
      ? '/api/v1/image/' + r.image
      : '/' + r.art + '.webp'
}
export default function World({
  rooms,
  room,
  inspect,
  open,
  home,
  show,
  trail,
  plots,buildPlot,browsed,tourVisits,
  s,
  toast,
}: any) {
  const tiles = [townSquare, ...rooms].sort(
    (a, b) => xy(a.pos)[1] - xy(b.pos)[1],
  )
  const map = useRef<HTMLDivElement>(null),
    points = useRef(new Map<number, number[]>()),
    moved = useRef(false),
    cam = useRef({ x: 0, y: 0, z: 1 }),
    overview = useRef(cam.current),
    previousRoom = useRef<string | undefined>(undefined),
    initialized = useRef(false)
  const [view, set] = useState(cam.current),
    [drag, dragging] = useState(false)
  function pan(c: typeof view) {
    cam.current = c
    set(c)
  }
  function fit() {
    const [left, top, right, bottom] = worldBounds([...tiles, ...plots.map((pos:[number,number])=>({pos}))]),
      w = innerWidth,
      h = innerHeight,
      fitScale = Math.min(
        1.65,
        (w - (w <= 720 ? 28 : 80)) / (right - left),
        (h - 180) / (bottom - top),
      ),
      z = Math.max(0.18, fitScale)
    pan({ x: (-(right + left) / 2) * z, y: 18 - ((bottom + top) / 2) * z, z })
  }
  function zoom(k: number, x = 0, y = 0, dx = 0, dy = 0) {
    const c = cam.current,
      z = Math.min(4, Math.max(0.15, c.z * k))
    pan({
      x: x + ((c.x - x) * z) / c.z + dx,
      y: y + ((c.y - y) * z) / c.z + dy,
      z,
    })
  }
  useEffect(() => { if (tourVisits) fit() }, [tourVisits])
  function focusRoom() {
    const [x, y] = xy(room.pos),
      z = Math.min(innerWidth / 255, innerHeight / 315, 2.9)
    pan({ x: -x * z, y: (28 + rise(room) - y) * z - 10, z })
  }
  function recenter() {
    fit()
    overview.current = cam.current
    home()
  }
  useEffect(() => {
    if (!initialized.current) {
      fit()
      overview.current = cam.current
      initialized.current = true
    }
    if (room) {
      if (!previousRoom.current) overview.current = cam.current
      focusRoom()
    } else if (previousRoom.current) {
      pan(overview.current)
    }
    previousRoom.current = room?.id
  }, [room?.id])
  useEffect(() => {
    function frame() {
      if (room) focusRoom()
      else {
        fit()
        overview.current = cam.current
      }
    }
    window.addEventListener('resize', frame)
    return () => window.removeEventListener('resize', frame)
  }, [room?.id, rooms.length])
  useEffect(() => {
    const el = map.current!
    function wheel(e: WheelEvent) {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey || !e.deltaX)
        zoom(
          Math.exp(-e.deltaY * 0.004),
          e.clientX - innerWidth / 2,
          e.clientY - innerHeight / 2,
        )
      else zoom(1, 0, 0, -e.deltaX, -e.deltaY)
    }
    function key(e: KeyboardEvent) {
      if (
        el.closest('[inert]') ||
        document.querySelector('[role=dialog]') ||
        (e.target as HTMLElement).closest(
          'input,textarea,select,[contenteditable=true]',
        ) ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return
      const k = e.key
      if (
        [
          'Home',
          'Escape',
          '+',
          '=',
          '-',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
        ].includes(k)
      )
        e.preventDefault()
      if (k === 'Home') recenter()
      if (k === 'Escape') home()
      if (k === '+' || k === '=') zoom(1.2)
      if (k === '-') zoom(0.83)
      if (k.startsWith('Arrow'))
        zoom(
          1,
          0,
          0,
          k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0,
          k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0,
        )
    }
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
    }
  }, [rooms.length])
  function pointer(e: React.PointerEvent) {
    const p = points.current
    if (!p.has(e.pointerId)) return
    const before = [...p.values()],
      prev = p.get(e.pointerId)!,
      dx = e.clientX - prev[0],
      dy = e.clientY - prev[1]
    if (!moved.current && Math.hypot(dx, dy) < 4) return
    moved.current = true
    dragging(true)
    p.set(e.pointerId, [e.clientX, e.clientY])
    if (p.size === 1) zoom(1, 0, 0, dx, dy)
    else {
      const [a, b] = before,
        [c, d] = [...p.values()]
      zoom(
        Math.hypot(c[0] - d[0], c[1] - d[1]) /
          Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])),
        (a[0] + b[0]) / 2 - innerWidth / 2,
        (a[1] + b[1]) / 2 - innerHeight / 2,
        dx / 2,
        dy / 2,
      )
    }
  }
  function release(e: React.PointerEvent) {
    if (e.type === 'pointercancel') moved.current = true
    points.current.delete(e.pointerId)
    if (!points.current.size) dragging(false)
  }
  const stops =
    trail?.ids
      .map((id: string) => rooms.find((r: any) => r.id === id))
      .filter(Boolean) || []
  const line = stops
    .slice(1)
    .flatMap((r: any, i: number) =>
      route([...plaza, ...rooms.map((t: any) => t.pos)], stops[i].pos, r.pos),
    )
    .map((p: any) => xy(p).join(','))
    .join(' ')
  return (
    <>
      <div className="land" />
      <div className="clouds" />
      <div
        ref={map}
        role="region"
        aria-label="Interactive city map"
        className={'map ' + (drag ? 'drag' : '')}
        onPointerDown={(e) => {
          if (!points.current.size) moved.current = false
          points.current.set(e.pointerId, [e.clientX, e.clientY])
          if (points.current.size > 1) moved.current = true
          ;(e.target as Element).setPointerCapture(e.pointerId)
        }}
        onPointerMove={pointer}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={(e) => {
          if (moved.current && e.detail) {
            e.stopPropagation()
            e.preventDefault()
          }
        }}
      >
        <div
          className="scene"
          style={{
            transform:
              'translate(' +
              view.x +
              'px,' +
              view.y +
              'px) scale(' +
              view.z +
              ')',
          }}
        >
          {!room && !browsed && plots.map((p:[number,number])=>{
            const [left,top]=xy(p)
            return <button key={String(p)} className="open-plot flat-plot" style={{left,top}} aria-label={"Build your brand on plot "+p.join(", ")} onClick={()=>buildPlot(p)}><Plus aria-hidden="true"/></button>
          })}
          {tiles.map((r) => {
            const [x, y] = xy(r.pos),
              focus = room?.id === r.id
            return (
              <div
                key={r.id}
                className={
                  'tile ' +
                  (r.landmark ? 'landmark ' : '') +
                  (focus ? 'focus' : room ? 'quiet' : '') +
                  ' art' +
                  r.art +
                  ' ' +
                  r.id
                }
                style={{
                  left: x,
                  top: y,
                  zIndex: focus ? 20000 : Math.round(y) + 10000,
                }}
              >
                <div className="ground" />
                <div className="tower" style={{ height: rise(r) }} />
                {rise(r) > 0 && (
                  <span className="level" key={rise(r)}>
                    ↑ {height(r.score)} levels
                  </span>
                )}
                <button
                  className="building"
                  aria-label={r.name}
                  style={{
                    bottom: rise(r),
                    width: spriteFrame(r).width,
                    height: spriteFrame(r).height,
                    marginBottom: -spriteFrame(r).bottom,
                  }}
                  onClick={() =>
                    r.park ? show('Explore') : focus ? open(r) : inspect(r)
                  }
                >
                  <img
                    draggable={false}
                    className={r.image ? 'custom' : ''}
                    src={art(r)}
                    alt=""
                  />
                  {r.landmark && (
                    <svg
                      className="plaza-effects"
                      viewBox="0 0 432 335"
                      fill="none"
                      aria-hidden="true"
                    >
                      <g transform="translate(216 164)">
                        <ellipse cx="2" cy="3" rx="24" ry="6" fill="#5b514b" opacity=".24"/>
                        {Array.from({length:19}, (_, i) => {
                          const angle = Math.PI * i / 18;
                          const x = 24 * Math.cos(angle), y = -4 - 55 * Math.sin(angle);
                          return <g key={i} transform={`translate(${x} ${y})`}>
                            <circle r="5.6" fill={i % 2 ? '#739533' : '#88a939'} stroke="#49672e" strokeWidth=".7"/>
                            {i % 2 === 0 && <circle cx="1" cy="-1" r="2.5" fill="#ef91a0" stroke="#bd6a76" strokeWidth=".5"/>}
                          </g>
                        })}
                        <g stroke="#756951" strokeWidth="1.2">
                          <path d="M-21 -4v5c0 8 42 8 42 0v-5" fill="#d7c9aa"/>
                          <ellipse cy="-4" rx="21" ry="6.2" fill="#f4e9cd"/>
                          <ellipse cy="-4" rx="17" ry="4.5" fill="#80c8cd" stroke="#629ca0"/>
                          <path d="M-3 -6v-21h6v21q-3 2-6 0Z" fill="#ddd1b5"/>
                          <ellipse cy="-27" rx="10" ry="3" fill="#d9ccb1"/>
                          <path d="M-2 -29v-12h4v12" fill="#eee4cc"/>
                          <ellipse cy="-41" rx="6" ry="2" fill="#e2d6bb"/>
                          <circle cy="-46" r="3.1" fill="#f2e6ce"/>
                        </g>
                        <path d="M-9 -27v19m4-18v20m10-20v20m4-21v19m-14-33v11m10-11v11" stroke="#b5ebec" strokeWidth="1.4"/>
                        <ellipse className="ripple" cy="-4" rx="13" ry="3" stroke="#e0ffff" strokeWidth=".9"/>
                      </g>
                    </svg>
                  )}
                  {!r.image && !r.landmark && (
                    <Effects
                      art={r.art}
                      launch={s.events.some(
                        (e: any) =>
                          e.kind === 'launch' &&
                          e.room === r.id &&
                          Date.now() - e.at < 86400000,
                      )}
                    />
                  )}
                </button>
                {focus && (
                  <button
                    className="hotspot"
                    style={{
                      left: r.x * 232,
                      top:
                        (r.image ? -149 : -120) -
                        rise(r) +
                        r.y * (r.image ? 232 : 182),
                    }}
                    onClick={() => open(r)}
                    aria-label="Open mainframe"
                  >
                    <Monitor size={16} />
                  </button>
                )}
              </div>
            )
          })}
          {tiles
            .filter((r) => !r.park || !r.art)
            .map((r) => {
              const [x, y] = xy(r.pos)
              return (
                <button
                  key={r.id}
                  aria-label={r.landmark ? "Tribe Center" : r.name}
                  data-tour-stop={r.id}
                  aria-description={r.landmark ? undefined : r.country || "Country unconfirmed"}
                  onClick={() => inspect(r)}
                  style={{
                    left: x,
                    top: y + spriteFrame(r).label - rise(r),
                    borderColor: islandTheme(r.art).primary,
                    fontSize:
                      view.z < 0.7 ? Math.min(26, 10 / view.z) : undefined,
                  }}
                  className={
                    'label ' +
                    (!r.art ? 'center ' : '') +
                    (room && room.id !== r.id ? 'hidden' : '')
                  }
                >
                  {r.landmark ? <><Sprout size={15} />Tribe Center</> : <><CountryFrame country={r.country} /><span className="country-nameplate">{r.name}<CompanyCountry room={r} /></span></>}
                </button>
              )
            })}
          {line && (
            <svg className="path">
              <polyline points={line} />
            </svg>
          )}
        </div>
      </div>
      {room ? (
        <div className="focusbar">
          <button onClick={home} aria-label="World map">
            <ArrowLeft />
            Map
          </button>
          <button className="primary" onClick={() => open(room)}>
            <Monitor />
            Open portfolio
            <ArrowRight />
          </button>
        </div>
      ) : (
        <div className="hint">
          <MapPin />
          Drag to pan · Scroll to zoom
        </div>
      )}
      <aside>
        <MapSnapshot capture={()=>snapshot(tiles,art,xy)} filename="garden-city.png" toast={toast}/>
        <button aria-label="Recenter" onClick={recenter}>
          <LocateFixed />
        </button>
        <button aria-label="Zoom in" onClick={() => zoom(1.25)}>
          <Plus />
        </button>
        <button aria-label="Zoom out" onClick={() => zoom(0.8)}>
          <Minus />
        </button>
      </aside>
    </>
  )
}
