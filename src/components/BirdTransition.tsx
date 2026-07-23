type BirdLayerProps = {
  stem: 'bird-clear-04' | 'bird-threshold-set' | 'bird-blueprint-set'
  className: string
  alt?: string
}

function BirdLayer({ stem, className, alt = '' }: BirdLayerProps) {
  const base = '/assets/original-generated/'

  return (
    <picture className={`bird-transition__layer ${className}`}>
      <source srcSet={`${base}${stem}.webp`} type="image/webp" />
      <img
        src={`${base}${stem}.png`}
        alt={alt}
        decoding="async"
        loading="lazy"
        fetchPriority="low"
      />
    </picture>
  )
}

function BirdTrajectory() {
  return (
    <div className="bird-transition__trajectory" aria-hidden="true">
      <svg className="bird-transition__trajectory--desktop" viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <path className="bird-transition__draw bird-transition__path-main" d="M76 690C310 760 500 640 706 566S1116 392 1342 470 1608 540 1920 540" />
        <path className="bird-transition__draw bird-transition__path-guide" d="M258 680 344 552H494M706 566 778 430H930M1342 470 1418 344H1572" />
        <path className="bird-transition__draw bird-transition__path-final" d="M1342 540H1920" />
        <g className="bird-transition__nodes">
          <g><circle cx="258" cy="680" r="8" /><circle cx="258" cy="680" r="2" /></g>
          <g><circle cx="706" cy="566" r="8" /><circle cx="706" cy="566" r="2" /></g>
          <g><circle cx="1342" cy="470" r="8" /><circle cx="1342" cy="470" r="2" /></g>
          <g><circle cx="1740" cy="540" r="8" /><circle cx="1740" cy="540" r="2" /></g>
        </g>
      </svg>

      <svg className="bird-transition__trajectory--mobile" viewBox="0 0 900 1200" preserveAspectRatio="none">
        <path className="bird-transition__draw bird-transition__path-main" d="M54 930C188 946 226 770 352 724S494 516 628 534 746 600 900 600" />
        <path className="bird-transition__draw bird-transition__path-guide" d="M188 842 96 754H40M352 724 438 648H554M628 534 708 432H844" />
        <path className="bird-transition__draw bird-transition__path-final" d="M628 600H900" />
        <g className="bird-transition__nodes">
          <g><circle cx="188" cy="842" r="10" /><circle cx="188" cy="842" r="3" /></g>
          <g><circle cx="352" cy="724" r="10" /><circle cx="352" cy="724" r="3" /></g>
          <g><circle cx="628" cy="534" r="10" /><circle cx="628" cy="534" r="3" /></g>
          <g><circle cx="800" cy="600" r="10" /><circle cx="800" cy="600" r="3" /></g>
        </g>
      </svg>
    </div>
  )
}

export function BirdTransition() {
  return (
    <figure className="bird-transition" aria-label="鸟类视觉样本从捕获状态进入姿态分析与数据对齐">
      <div className="bird-transition__visuals">
        <BirdLayer stem="bird-clear-04" className="bird-transition__layer--clear" alt="飞行中的鸟类视觉样本" />
        <BirdLayer stem="bird-threshold-set" className="bird-transition__layer--threshold bird-transition__layer--ghost-a" />
        <BirdLayer stem="bird-threshold-set" className="bird-transition__layer--threshold bird-transition__layer--ghost-b" />
        <BirdLayer stem="bird-threshold-set" className="bird-transition__layer--threshold bird-transition__layer--threshold-main" />
        <BirdLayer stem="bird-blueprint-set" className="bird-transition__layer--blueprint" />
      </div>

      <BirdTrajectory />

      <div className="bird-transition__labels" aria-hidden="true">
        <span className="bird-transition__label bird-transition__label--1"><i>01</i><b>CAPTURE / OPTICAL SAMPLE</b></span>
        <span className="bird-transition__label bird-transition__label--2"><i>02</i><b>POSE / TIME SLICE</b></span>
        <span className="bird-transition__label bird-transition__label--3"><i>03</i><b>VECTOR / STRUCTURE</b></span>
        <span className="bird-transition__label bird-transition__label--4"><i>04</i><b>ALIGN / DATA AXIS</b></span>
      </div>

      <figcaption className="bird-transition__caption">
        <span>MOTION SAMPLE / B-04</span>
        <span>CAPTURE → POSE → VECTOR → ALIGN</span>
      </figcaption>
    </figure>
  )
}
