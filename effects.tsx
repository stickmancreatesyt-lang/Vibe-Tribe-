import { canvasPng } from '../lib/canvas-png'
import { mapRise, spriteFrame, worldBounds } from '../lib/world'
import { useEffect, useRef } from 'react'
export default function Effects({
  art,
  launch,
}: {
  art: number
  launch: boolean
}) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const node = ref.current!
    const observer = new IntersectionObserver(([entry]) =>
      node.classList.toggle('sleep', !entry.isIntersecting),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const effects = [
    <path
      key="arch"
      className="draw"
      d="M88 117V85a28 28 0 0 1 56 0v32"
      stroke="#ffe59d"
      strokeWidth="2"
    />,
    <g key="studio">
      <circle className="blink" cx="96" cy="101" r="2" fill="#ff3827" />
      <rect x="122" y="71" width="26" height="9" rx="2" fill="#301916" />
      <text
        className="blink"
        x="135"
        y="78"
        fontSize="6"
        textAnchor="middle"
        fill="#ff6956"
      >
        ON AIR
      </text>
    </g>,
    <path
      key="rocket"
      className="flame"
      d="M114 116l6 16 6-16"
      fill="#ffd345"
    />,
    <g key="nodes" stroke="#83fff3" className="blink">
      <path d="M96 98l13-8 14 9-9 7z" />
      {[
        [96, 98],
        [109, 90],
        [123, 99],
        [114, 106],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2" fill="white" />
      ))}
    </g>,
    <path
      key="heart"
      className="draw"
      stroke="#ffdf87"
      strokeWidth="2"
      d="M86 88h12l5-8 6 17 6-13 4 4h16"
    />,
    <g key="lights">
      {[66, 87, 108, 129, 150, 171].map((x, i) => (
        <circle
          key={x}
          className="blink"
          style={{ animationDelay: i * 0.2 + 's' }}
          cx={x}
          cy={87}
          r="2"
          fill="#ffec88"
        />
      ))}
    </g>,
    <path
      key="clock"
      className="hand"
      d="M116 51v-10"
      stroke="#533326"
      strokeWidth="2"
    />,
    <rect
      key="panel"
      className="unfold"
      x="125"
      y="86"
      width="26"
      height="19"
      rx="1"
      fill="#dfeff5"
      opacity=".7"
    />,
    <path
      key="ring"
      className="ring"
      stroke="#fff7b0"
      strokeWidth="2"
      d="M164 30q12 9 4 23m2-29q16 13 6 34"
    />,
    <g key="blocks">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          className="assemble"
          style={{ animationDelay: i * 0.23 + 's' }}
          x={123 + i * 14}
          y="101"
          width="11"
          height="8"
          fill="#84c9ff"
        />
      ))}
    </g>,
    <path
      key="book"
      className="page"
      fill="#fff5d1"
      d="M117 115l22-7v11l-22 4z"
    />,
    <ellipse
      key="water"
      className="ripple"
      cx="115"
      cy="126"
      rx="28"
      ry="7"
      stroke="white"
      strokeWidth="2"
    />,
  ]
  return (
    <svg
      ref={ref}
      className="effects"
      viewBox="0 0 232 182"
      fill="none"
      aria-hidden="true"
    >
      {effects[art]}
      {(launch || art === 10 || art === 0) &&
        Array.from({ length: 12 }, (_, i) => (
          <circle
            key={i}
            className="pollen"
            style={{ animationDelay: -i * 0.31 + 's' }}
            cx={44 + ((i * 43) % 145)}
            cy={110 + (i % 4) * 8}
            r={(i % 2) + 1}
            fill="#fff19b"
          />
        ))}
    </svg>
  )
}
export async function snapshot(
  tiles: any[],
  art: (r: any) => string,
  xy: (p: any) => number[],
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 1000
  const ctx = canvas.getContext('2d')!
  async function load(src: string) {
    const img = new Image()
    img.src = src
    await img.decode()
    return img
  }
  ctx.drawImage(await load('/sky-chart.svg'), 0, 0, 1600, 1000)
  const [left, top, right, bottom] = worldBounds(tiles),
    z = Math.min(1320 / (right - left), 820 / (bottom - top))
  ctx.translate(800 - ((right + left) / 2) * z, 545 - ((bottom + top) / 2) * z)
  ctx.scale(z, z)
  for (const r of tiles) {
    const [x, y] = xy(r.pos),
      rise = mapRise(r)
    ctx.save()
    ctx.fillStyle = '#57978545'
    ctx.beginPath()
    ctx.ellipse(x + 12, y + 70, 75, 12, 0, 0, Math.PI * 2)
    ctx.fill()
    if (rise) {
      ctx.fillStyle = '#879480'
      ctx.fillRect(x - 62, y + 55 - rise, 124, rise)
    }
    ctx.drawImage(
      await load(art(r)),
      x - spriteFrame(r).width / 2,
      y - rise + spriteFrame(r).bottom - spriteFrame(r).height,
      spriteFrame(r).width,
      spriteFrame(r).height,
    )
    ctx.restore()
  }
  ctx.font = 'bold 14px sans-serif'
  ctx.textAlign = 'center'
  for (const r of tiles.filter((r) => !r.park || !r.art)) {
    const [x, base] = xy(r.pos),
      y = base - mapRise(r),
      w = ctx.measureText(r.name).width + 18,
      label = spriteFrame(r).label
    ctx.fillStyle = '#fffbed'
    ctx.fillRect(x - w / 2, y + label - 3, w, 21)
    ctx.strokeStyle = '#27362e'
    ctx.strokeRect(x - w / 2, y + label - 3, w, 21)
    ctx.fillStyle = '#183f32'
    ctx.fillText(r.name, x, y + label + 12)
  }
  ctx.resetTransform()
  ctx.font = 'bold 38px sans-serif'
  ctx.fillText('Vibe Tribe', 800, 62)
  return canvasPng(canvas)
}
