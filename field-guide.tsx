import { useState } from 'react'
import { BookOpenCheck, Check, ChevronDown, Flag } from 'lucide-react'

export function FieldGuide({
  visited,
  saved,
  onExplore,
  onSaved,
  onTrails,
  completed,
}: {
  visited: number
  saved: number
  completed: number
  onExplore: () => void
  onSaved: () => void
  onTrails: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const tasks = [
    {
      label: 'Visit three studios',
      count: Math.min(visited, 3),
      goal: 3,
      go: onExplore,
    },
    {
      label: 'Save a favourite',
      count: Math.min(saved, 1),
      goal: 1,
      go: onSaved,
    },
    {
      label: 'Finish a trail',
      count: Math.min(completed, 1),
      goal: 1,
      go: onTrails,
    },
  ]
  return (
    <section
      className={'field-guide ' + (expanded ? 'expanded' : 'collapsed')}
      aria-label="Field guide"
    >
      <button
        className="guide-tab"
        aria-expanded={expanded}
        aria-controls="guide-tasks"
        onClick={() => setExpanded(!expanded)}
      >
        <Flag />
        Field guide <ChevronDown />
      </button>
      <div id="guide-tasks" className="guide-body">
        {tasks.map((t) => (
          <button
            key={t.label}
            className={t.count === t.goal ? 'done' : ''}
            onClick={t.go}
          >
            <span className="checkbox">{t.count === t.goal && <Check />}</span>
            <span>{t.label}</span>
            <small>
              {t.count}/{t.goal}
            </small>
          </button>
        ))}
      </div>
    </section>
  )
}
