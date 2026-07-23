import { annotationNotes } from '../data'

export function AnnotationLayer() {
  return (
    <div className="cluster-annotations">
      <svg viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden="true">
        <path className="cluster-trajectory" d="M70 540C248 330 362 122 641 172S927 438 1152 224" />
        <path className="cluster-secondary-line" d="M350 393 493 293 735 318 920 142" />
        <path className="cluster-secondary-line" d="M501 206 422 83 260 118" />
        <path className="cluster-region-line" d="M488 161 629 109 748 190 708 313 562 346 461 267Z" />
        {[[488,161],[629,109],[748,190],[708,313],[562,346],[461,267]].map(([x,y], index) => (
          <g key={index} {...(index % 2 === 0 ? { 'data-pointer-reactive': '', 'data-pointer-depth': 'near' } : {})}><circle cx={x} cy={y} r="5"/><circle cx={x} cy={y} r="1.5" fill="currentColor"/></g>
        ))}
      </svg>
      {annotationNotes.map((note) => (
        <span className={`cluster-note cluster-note--${note.key}`} style={{ left: note.x, top: note.y }} key={note.key} data-pointer-reactive data-pointer-depth="mid">
          <i /> <b>{note.label}</b><em>{note.value}</em>
        </span>
      ))}
    </div>
  )
}
