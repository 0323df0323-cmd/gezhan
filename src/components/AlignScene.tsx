import { metrics, workflow } from '../data'
import { AlignmentHandSequence } from './AlignmentHandSequence'
import { TrainingSpecimen } from './TrainingSpecimen'

export function AlignScene() {
  return (
    <section id="align" className="chapter chapter--align" data-chapter="1">
      <div className="stage align-stage">
        <div className="align-axis" aria-hidden="true" />
        <div className="stage-grid align-grid" />
        <div className="chapter-kicker"><span>02</span> ALIGN <i /> 人工校准与数据对齐</div>

        <header className="align-title">
          <p>PRECISION PIPELINE / MM.DATA</p>
          <h2>训练智能，<br />也训练自己</h2>
        </header>

        <AlignmentHandSequence />

        <div className="workflow" role="list" aria-label="多模态数据训练工作流">
          {workflow.map((item, index) => (
            <article className={`workflow-step workflow-step--${index + 1}`} role="listitem" key={item.n}>
              <span className="workflow-step__n">{item.n}</span>
              <i data-pointer-reactive data-pointer-depth="near" data-pointer-axis="x" />
              <div><b>{item.title}</b><p>{item.detail}</p></div>
            </article>
          ))}
        </div>

        <div className="exploder">
          <div className="exploder__part exploder__part--image"><TrainingSpecimen mode="material" label="MM-24-071 / SOURCE" /></div>
          <div className="exploder__part exploder__part--text"><span>TEXT.DESCRIPTION</span><b>半透明结构体<br/>硬质边界 / 柔光表面</b></div>
          <div className="exploder__part exploder__part--tag"><span>ENTITY</span><b>MM-24-071</b></div>
          <div className="exploder__part exploder__part--review"><span>HUMAN REVIEW</span><b>边界准确<br/>关系待复核</b></div>
          <div className="exploder__part exploder__part--meta"><span>METADATA</span><b>4096×5120<br/>SRGB / V.08</b></div>
        </div>

        <div className="blueprint-field" aria-hidden="true">
          <svg viewBox="0 0 1200 640" preserveAspectRatio="none">
            <path className="flow-main" d="M62 320H1138" />
            <path d="M179 320C260 320 259 172 350 172S433 320 510 320s97 152 184 152 83-152 170-152h274" />
            {[179,350,510,694,864,1040].map((x, i) => <g key={x} {...(i % 2 === 0 ? { 'data-pointer-reactive': '', 'data-pointer-depth': 'mid', 'data-pointer-axis': 'x' } : {})}><circle cx={x} cy={i % 2 ? 172 : i === 3 ? 472 : 320} r="14"/><circle cx={x} cy={i % 2 ? 172 : i === 3 ? 472 : 320} r="3" fill="currentColor"/></g>)}
          </svg>
          <span className="pass pass--1">PASS / VALID</span>
          <span className="pass pass--2">PASS / TRACEABLE</span>
          <span className="fault">EDGE CASE / 128</span>
        </div>

        <aside className="evidence-panel" data-pointer-passive>
          <div className="evidence-panel__head"><span>EVIDENCE / REVIEW</span><i>LIVE</i></div>
          {metrics.map((metric) => <div className="metric" key={metric.label}><span>{metric.label}</span><b>{metric.value}</b></div>)}
          <div className="review-pass"><span>REVIEW STATUS</span><b>PASS</b></div>
        </aside>

        <div className="record-object" data-pointer-passive>
          <div className="record-object__visual"><TrainingSpecimen mode="blueprint" label="MM-24-071 / ALIGNED" /></div>
          <div className="record-object__rows">
            <span><i>ENTITY</i><b>MM-24-071</b></span>
            <span><i>ATTRIBUTE</i><b>TRANSLUCENT / RIGID</b></span>
            <span><i>RELATION</i><b>REGION 04 / BOUNDARY</b></span>
            <span><i>INTENT</i><b>DATASET V.08 / REVIEWED</b></span>
          </div>
        </div>

        <div className="evaluation-ring evaluation-ring--handoff" aria-hidden="true">
          <i className="ring ring--outer"/><i className="ring ring--inner"/>
          {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}
          <b>DATASET<br/>ALIGNED</b>
        </div>
      </div>
    </section>
  )
}
