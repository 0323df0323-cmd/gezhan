type PortraitLayerProps = {
  className: string
  stem: 'observe-hero-master' | 'observe-hero-threshold' | 'observe-hero-blueprint'
  alt: string
  eager?: boolean
}

function PortraitLayer({ className, stem, alt, eager = false }: PortraitLayerProps) {
  const base = '/assets/original-generated/'

  return (
    <picture className={`observe-portrait__layer ${className}`}>
      <source media="(max-width: 560px)" srcSet={`${base}${stem}-mobile.webp`} type="image/webp" />
      <source srcSet={`${base}${stem}.webp`} type="image/webp" />
      <img
        src={`${base}${stem}.png`}
        alt={alt}
        decoding="async"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'low'}
      />
    </picture>
  )
}

function ObserveAxis() {
  return (
    <div className="observe-axis" aria-hidden="true">
      <svg className="observe-axis__desktop" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        <path className="observe-axis__draw observe-axis__main" d="M1048 418C1182 318 1288 352 1392 438S1580 466 1684 516 1835 540 1920 540" />
        <path className="observe-axis__draw observe-axis__branch" d="M1268 346 1300 254 1416 254" />
        <path className="observe-axis__draw observe-axis__branch" d="M1510 474 1552 642 1662 642" />
        <g className="observe-axis__step observe-axis__step--1"><circle cx="1050" cy="418" r="6" /><text x="1070" y="398">01 / 捕捉样本</text></g>
        <g className="observe-axis__step observe-axis__step--2"><circle cx="1288" cy="352" r="6" /><text x="1310" y="332">02 / 分析结构</text></g>
        <g className="observe-axis__step observe-axis__step--3"><circle cx="1510" cy="474" r="6" /><text x="1532" y="454">03 / 生成数据节点</text></g>
        <g className="observe-axis__step observe-axis__step--4"><circle cx="1818" cy="540" r="6" /><text x="1682" y="580">04 / ALIGN</text></g>
      </svg>

      <svg className="observe-axis__mobile" viewBox="0 0 900 1200" preserveAspectRatio="xMidYMid slice">
        <path className="observe-axis__draw observe-axis__main" d="M72 430C188 354 302 390 398 478S590 476 680 558 820 600 900 600" />
        <path className="observe-axis__draw observe-axis__branch" d="M302 390 344 292 454 292" />
        <path className="observe-axis__draw observe-axis__branch" d="M590 476 634 680 754 680" />
        <g className="observe-axis__step observe-axis__step--1"><circle cx="74" cy="430" r="7" /><text x="94" y="410">01 / CAPTURE</text></g>
        <g className="observe-axis__step observe-axis__step--2"><circle cx="302" cy="390" r="7" /><text x="322" y="370">02 / ANALYZE</text></g>
        <g className="observe-axis__step observe-axis__step--3"><circle cx="590" cy="476" r="7" /><text x="610" y="456">03 / NODES</text></g>
        <g className="observe-axis__step observe-axis__step--4"><circle cx="820" cy="600" r="7" /><text x="690" y="640">04 / ALIGN</text></g>
      </svg>
    </div>
  )
}

export function ObservePortrait() {
  return (
    <div className="observe-portrait" aria-label="匿名人脸视觉判断系统">
      <PortraitLayer className="observe-portrait__master" stem="observe-hero-master" alt="匿名人脸多模态视觉样本" eager />
      <PortraitLayer className="observe-portrait__threshold" stem="observe-hero-threshold" alt="" />
      <PortraitLayer className="observe-portrait__blueprint" stem="observe-hero-blueprint" alt="" />

      <svg className="observe-portrait__structure" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="portrait-scan-lines">
          <path d="M1012 246H1768" /><path d="M968 312H1816" /><path d="M940 382H1740" />
          <path d="M924 456H1830" /><path d="M942 532H1778" /><path d="M986 610H1810" />
          <path d="M1038 688H1728" />
        </g>
        <g className="portrait-structure-lines">
          <path className="portrait-structure-draw" d="M1080 382 1206 316 1348 348 1420 454 1340 576 1196 612 1096 520Z" />
          <path className="portrait-structure-draw" d="M1206 316 1228 464 1096 520M1348 348 1228 464 1340 576" />
          <path className="portrait-structure-draw" d="M1420 454 1548 374 1640 430 1588 548 1468 584 1340 576" />
        </g>
        <g className="portrait-structure-nodes">
          {[[1080,382],[1206,316],[1348,348],[1420,454],[1340,576],[1196,612],[1096,520],[1228,464],[1548,374],[1640,430],[1588,548],[1468,584]].map(([x, y]) => (
            <g key={`${x}-${y}`}><circle cx={x} cy={y} r="7" /><circle cx={x} cy={y} r="2" /></g>
          ))}
        </g>
      </svg>

      <ObserveAxis />
    </div>
  )
}
