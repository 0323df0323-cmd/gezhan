type HandLayerProps = {
  stem: 'hand-transfer-feedback' | 'hand-touch-alignment' | 'hand-halftone' | 'hand-keypoints' | 'hand-wireframe' | 'hand-blueprint'
  state: string
  alt?: string
}

function HandLayer({ stem, state, alt = '' }: HandLayerProps) {
  const base = '/assets/original-generated/'

  return (
    <picture className={`alignment-hand__layer alignment-hand__layer--${state}`}>
      <source srcSet={`${base}${stem}.webp`} type="image/webp" />
      <img src={`${base}${stem}.png`} alt={alt} decoding="async" loading="lazy" fetchPriority="low" />
    </picture>
  )
}

function DesktopCalibrationMap() {
  return (
    <svg className="alignment-hand-map alignment-hand-map--desktop" viewBox="0 0 1920 1080" preserveAspectRatio="none">
      <path className="alignment-hand-sequence__draw alignment-path--input" d="M1920 540C1730 540 1632 600 1480 682" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M1480 682C1352 654 1228 650 1094 650" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M1480 682C1374 612 1330 558 1316 512" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M1480 682C1512 570 1518 444 1540 338" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M1480 682C1364 724 1228 802 1082 850" />
      <path className="alignment-hand-sequence__draw alignment-path--relation" d="M1316 512 1404 484M1308 493l16 38M1396 465l16 38" />
      <path className="alignment-hand-sequence__draw alignment-path--correction" d="M1264 568C1310 450 1420 414 1500 472S1518 620 1448 654" />
      <path className="alignment-hand-sequence__draw alignment-path--output" d="M1450 540H1270C1236 540 1228 502 1196 502s-40 76-72 76-42-58-72-58-34 20-62 20H960" />
      <g className="alignment-hand-nodes">
        <g className="alignment-node alignment-node--sample"><circle cx="1094" cy="650" r="8" /><circle cx="1094" cy="650" r="2" /></g>
        <g className="alignment-node alignment-node--label"><circle cx="1316" cy="512" r="8" /><circle cx="1316" cy="512" r="2" /></g>
        <g className="alignment-node alignment-node--review"><circle cx="1540" cy="338" r="8" /><circle cx="1540" cy="338" r="2" /></g>
        <g className="alignment-node alignment-node--correct"><circle cx="1082" cy="850" r="8" /><circle cx="1082" cy="850" r="2" /></g>
        <g className="alignment-node alignment-node--output"><circle cx="960" cy="540" r="10" /><circle cx="960" cy="540" r="3" /></g>
      </g>
    </svg>
  )
}

function MobileCalibrationMap() {
  return (
    <svg className="alignment-hand-map alignment-hand-map--mobile" viewBox="0 0 900 1200" preserveAspectRatio="none">
      <path className="alignment-hand-sequence__draw alignment-path--input" d="M900 600C786 600 718 636 646 684" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M646 684C554 696 482 742 412 804" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M646 684C604 608 566 550 526 500" />
      <path className="alignment-hand-sequence__draw alignment-path--branch" d="M646 684C708 584 726 468 742 362" />
      <path className="alignment-hand-sequence__draw alignment-path--relation" d="M500 548 574 506M490 530l20 36M564 488l20 36" />
      <path className="alignment-hand-sequence__draw alignment-path--correction" d="M458 610C484 482 602 424 686 498S694 650 632 702" />
      <path className="alignment-hand-sequence__draw alignment-path--output" d="M650 600H590c-30 0-34-48-62-48s-32 96-62 96-34-72-62-72-32 24-58 24H450" />
      <g className="alignment-hand-nodes">
        <g className="alignment-node alignment-node--sample"><circle cx="412" cy="804" r="10" /><circle cx="412" cy="804" r="3" /></g>
        <g className="alignment-node alignment-node--label"><circle cx="526" cy="500" r="10" /><circle cx="526" cy="500" r="3" /></g>
        <g className="alignment-node alignment-node--review"><circle cx="742" cy="362" r="10" /><circle cx="742" cy="362" r="3" /></g>
        <g className="alignment-node alignment-node--output"><circle cx="450" cy="600" r="12" /><circle cx="450" cy="600" r="3" /></g>
      </g>
    </svg>
  )
}

export function AlignmentHandSequence() {
  return (
    <figure className="alignment-hand-sequence" aria-label="人工接收视觉样本并完成模型校准的手部关系">
      <div className="alignment-hand__media">
        <HandLayer stem="hand-transfer-feedback" state="receive" alt="开放手势接收待审核的视觉样本" />
        <HandLayer stem="hand-touch-alignment" state="touch" alt="两只手建立人工输入与模型反馈的校准关系" />
        <HandLayer stem="hand-halftone" state="halftone" />
        <HandLayer stem="hand-keypoints" state="keypoints" />
        <HandLayer stem="hand-wireframe" state="wireframe" />
        <HandLayer stem="hand-blueprint" state="blueprint" />
      </div>

      <div className="alignment-hand__map" aria-hidden="true">
        <DesktopCalibrationMap />
        <MobileCalibrationMap />
      </div>

      <div className="alignment-hand__labels" aria-hidden="true">
        <span className="alignment-hand__label alignment-hand__label--sample"><i>01</i><b>SAMPLE RECEIVED</b></span>
        <span className="alignment-hand__label alignment-hand__label--label"><i>02</i><b>LABEL CHECK</b></span>
        <span className="alignment-hand__label alignment-hand__label--review"><i>03</i><b>HUMAN REVIEW</b></span>
        <span className="alignment-hand__label alignment-hand__label--correct"><i>04</i><b>CORRECTION</b></span>
      </div>

      <div className="alignment-hand__measure" aria-hidden="true">
        <i /><span>OFFSET +04</span><b>REVISE</b><i />
      </div>

      <div className="alignment-hand__pass" aria-hidden="true"><span>VALIDATED</span><b>PASS</b></div>

      <figcaption className="alignment-hand__caption">
        <span>HUMAN REVIEW / CALIBRATION</span>
        <span>SAMPLE → LABEL → REVIEW → CORRECT</span>
      </figcaption>
    </figure>
  )
}
