import { useId } from 'react'

export type SpecimenMode = 'material' | 'gray' | 'threshold' | 'contour' | 'blueprint'

type TrainingSpecimenProps = {
  mode?: SpecimenMode
  label?: string
  className?: string
  compact?: boolean
}

const shellPath = 'M88 92 276 42 474 86 578 210 542 390 394 482 188 451 62 320Z'
const regionPath = 'M197 133 342 91 486 154 458 292 332 372 177 311Z'

export function TrainingSpecimen({ mode = 'material', label = 'MM-24-071', className = '', compact = false }: TrainingSpecimenProps) {
  const uid = useId().replace(/:/g, '')
  const clipId = `specimen-clip-${uid}`
  const grainId = `specimen-grain-${uid}`
  const materialId = `specimen-material-${uid}`
  const scanId = `specimen-scan-${uid}`

  return (
    <div className={`training-specimen training-specimen--${mode} ${compact ? 'is-compact' : ''} ${className}`}>
      <svg viewBox="0 0 640 520" role="img" aria-label={`${label} 多模态训练记录体，${mode} 状态`}>
        <defs>
          <clipPath id={clipId}><path d={shellPath} /></clipPath>
          <linearGradient id={materialId} x1=".08" y1=".1" x2=".92" y2=".88">
            <stop offset="0" stopColor="#f2f1ec" stopOpacity=".92" />
            <stop offset=".3" stopColor="#8d9298" stopOpacity=".78" />
            <stop offset=".62" stopColor="#303235" stopOpacity=".92" />
            <stop offset="1" stopColor="#080808" />
          </linearGradient>
          <pattern id={scanId} width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 1H8" stroke="#f2f1ec" strokeOpacity=".12" />
          </pattern>
          <filter id={grainId} x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .085" numOctaves="2" seed="17" result="grain" />
            <feColorMatrix in="grain" type="saturate" values="0" result="monoGrain" />
            <feBlend in="SourceGraphic" in2="monoGrain" mode="soft-light" />
          </filter>
        </defs>

        {mode === 'material' && (
          <g clipPath={`url(#${clipId})`} filter={`url(#${grainId})`}>
            <rect x="45" y="28" width="550" height="470" fill={`url(#${materialId})`} />
            <path d="M38 333 205 184 342 91 305 388 166 488Z" fill="#d9d9d5" fillOpacity=".28" />
            <path d="M342 91 615 180 542 390 305 388Z" fill="#080808" fillOpacity=".58" />
            <path d="M89 94 278 42 198 133 62 320Z" fill="#f2f1ec" fillOpacity=".16" />
            <path d="M68 302 552 223 546 266 62 350Z" fill="#2457ff" fillOpacity=".76" />
            <path d="M50 28H600V498H50Z" fill={`url(#${scanId})`} />
          </g>
        )}

        {mode === 'gray' && (
          <g clipPath={`url(#${clipId})`}>
            <path d={shellPath} fill="#252729" />
            <path d="M62 320 197 133 332 372 188 451Z" fill="#d6d6d2" />
            <path d="M197 133 474 86 458 292 332 372Z" fill="#85898d" />
            <path d="M458 292 578 210 542 390 394 482 332 372Z" fill="#0a0a0a" />
            <path d="M57 282 562 208 557 242 65 319Z" fill="#f2f1ec" fillOpacity=".52" />
          </g>
        )}

        {mode === 'threshold' && (
          <g clipPath={`url(#${clipId})`}>
            <path d={shellPath} fill="#f2f1ec" />
            <path d="M61 321 201 134 337 221 305 389 183 452Z" fill="#050505" />
            <path d="M337 221 474 86 578 210 542 390 392 482 305 389Z" fill="#2457ff" />
            <path d="M83 258 529 191 536 232 69 302Z" fill="#050505" />
          </g>
        )}

        {(mode === 'contour' || mode === 'blueprint') && (
          <g className="specimen-analysis" fill="none" stroke="currentColor">
            {mode === 'blueprint' && <path d={shellPath} fill="#dce3e8" fillOpacity=".08" />}
            <path d={shellPath} strokeWidth="2" />
            <path d={regionPath} strokeDasharray="7 5" />
            <path d="M62 320 342 91 542 390M88 92 332 372 394 482M276 42 305 388 188 451" />
            <path d="M114 278 536 214M132 326 510 266" strokeOpacity=".52" />
            {[[197,133],[342,91],[486,154],[458,292],[332,372],[177,311]].map(([x,y], index) => (
              <g key={index}><circle cx={x} cy={y} r="7" /><circle cx={x} cy={y} r="2" fill="currentColor" /></g>
            ))}
          </g>
        )}

        {mode !== 'contour' && mode !== 'blueprint' && (
          <g className="specimen-boundary" fill="none" stroke="currentColor">
            <path d={shellPath} strokeWidth="1.5" />
            <path d={regionPath} strokeDasharray="7 5" />
            <path d="M62 320 342 91 542 390M88 92 332 372 394 482" strokeOpacity=".48" />
          </g>
        )}

        {!compact && (
          <g className="specimen-copy" fill="currentColor">
            <text x="63" y="505">{label} / REGION 04</text>
            <text x="445" y="505">CONF. 96.4</text>
          </g>
        )}
      </svg>
    </div>
  )
}
