'use client'
import { useEffect, useMemo, useState } from 'react'
import { ChevronsRight } from 'lucide-react'

export function DialogueLine({text, active = true}:{text:string; active?:boolean}) {
  const letters = useMemo(() => typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text), part => part.segment)
    : Array.from(text), [text])
  const [count,setCount] = useState(0), [skipped,skip] = useState(false)
  const writing = active && !skipped && count < letters.length
  useEffect(() => {
    if (!active || skipped) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number, cursor = 0
    const finish = () => {if (motion.matches) {window.clearTimeout(timer);setCount(letters.length)}}
    function next() {
      setCount(++cursor)
      if (cursor < letters.length) timer = window.setTimeout(next, /[.!?]/u.test(letters[cursor-1]) ? 95 : /[,;:]/u.test(letters[cursor-1]) ? 55 : 21)
    }
    if (motion.matches || !letters.length) finish()
    else next()
    motion.addEventListener('change',finish)
    return () => {window.clearTimeout(timer);motion.removeEventListener('change',finish)}
  },[active,skipped,letters])
  return <span className="dialogue-line" data-writing={writing}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="dialogue-ink">{writing ? letters.slice(0,count).join('') : text}</span>
    {writing && <button type="button" className="dialogue-skip" aria-label="Show full line" title="Show full line" onClick={()=>skip(true)}><ChevronsRight size={14}/></button>}
  </span>
}
