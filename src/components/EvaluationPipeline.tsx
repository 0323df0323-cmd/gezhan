type EvaluationCase = {
  id: 'face' | 'bird' | 'hand' | 'modal'
  index: string
  title: string
  errorClass: string
  input: { webp: string; png: string; alt: string }
  corrected: { webp: string; png: string; alt: string }
}

const assetRoot = '/assets/original-generated'

const evaluationCases: EvaluationCase[] = [
  {
    id: 'face',
    index: '01',
    title: '视觉识别偏差',
    errorClass: 'LANDMARK DRIFT / 关键点偏移',
    input: {
      webp: `${assetRoot}/observe-hero-threshold.webp`,
      png: `${assetRoot}/observe-hero-threshold.png`,
      alt: '带有局部识别偏差的人脸视觉样本',
    },
    corrected: {
      webp: `${assetRoot}/observe-hero-blueprint.webp`,
      png: `${assetRoot}/observe-hero-blueprint.png`,
      alt: '完成人脸结构校准的蓝图样本',
    },
  },
  {
    id: 'bird',
    index: '02',
    title: '姿态理解偏差',
    errorClass: 'MOTION BREAK / 轨迹断裂',
    input: {
      webp: `${assetRoot}/bird-threshold-set.webp`,
      png: `${assetRoot}/bird-threshold-set.png`,
      alt: '时间切片不连续的鸟类运动样本',
    },
    corrected: {
      webp: `${assetRoot}/bird-blueprint-set.webp`,
      png: `${assetRoot}/bird-blueprint-set.png`,
      alt: '完成姿态路径修正的鸟类蓝图样本',
    },
  },
  {
    id: 'hand',
    index: '03',
    title: '关键点标注偏差',
    errorClass: 'JOINT OFFSET / 关节错位',
    input: {
      webp: `${assetRoot}/hand-keypoints.webp`,
      png: `${assetRoot}/hand-keypoints.png`,
      alt: '包含关节标注偏移的手部样本',
    },
    corrected: {
      webp: `${assetRoot}/hand-blueprint.webp`,
      png: `${assetRoot}/hand-blueprint.png`,
      alt: '完成人工审核与关键点修正的手部蓝图',
    },
  },
  {
    id: 'modal',
    index: '04',
    title: '模态一致性偏差',
    errorClass: 'SEMANTIC MISMATCH / 语义不匹配',
    input: {
      webp: `${assetRoot}/hand-touch-alignment.webp`,
      png: `${assetRoot}/hand-touch-alignment.png`,
      alt: '等待跨模态一致性检查的人机校准样本',
    },
    corrected: {
      webp: `${assetRoot}/hand-wireframe.webp`,
      png: `${assetRoot}/hand-wireframe.png`,
      alt: '完成跨模态结构对齐的线框样本',
    },
  },
]

function PipelineImage({ source }: { source: EvaluationCase['input'] }) {
  return (
    <picture>
      <source srcSet={source.webp} type="image/webp" />
      <img src={source.png} alt={source.alt} loading="lazy" decoding="async" fetchPriority="low" />
    </picture>
  )
}

function MultimodalSample({ corrected = false }: { corrected?: boolean }) {
  const sources = corrected
    ? [
        { webp: `${assetRoot}/observe-hero-blueprint.webp`, png: `${assetRoot}/observe-hero-blueprint.png`, alt: '完成对齐的人脸蓝图模态' },
        { webp: `${assetRoot}/bird-blueprint-set.webp`, png: `${assetRoot}/bird-blueprint-set.png`, alt: '完成对齐的鸟类运动蓝图模态' },
        { webp: `${assetRoot}/hand-wireframe.webp`, png: `${assetRoot}/hand-wireframe.png`, alt: '完成对齐的手部线框模态' },
      ]
    : [
        { webp: `${assetRoot}/observe-hero-threshold.webp`, png: `${assetRoot}/observe-hero-threshold.png`, alt: '待检查的人脸阈值模态' },
        { webp: `${assetRoot}/bird-threshold-set.webp`, png: `${assetRoot}/bird-threshold-set.png`, alt: '待检查的鸟类运动模态' },
        { webp: `${assetRoot}/hand-keypoints.webp`, png: `${assetRoot}/hand-keypoints.png`, alt: '待检查的手部关键点模态' },
      ]

  return (
    <div className="evaluation-composite">
      {sources.map((source, index) => (
        <picture key={source.webp}>
          <source srcSet={source.webp} type="image/webp" />
          <img src={source.png} alt={source.alt} loading="lazy" decoding="async" fetchPriority="low" />
          <i>{String(index + 1).padStart(2, '0')}</i>
        </picture>
      ))}
    </div>
  )
}

function DeviationMap({ type, corrected = false }: { type: EvaluationCase['id']; corrected?: boolean }) {
  const commonClass = `evaluation-deviation evaluation-deviation--${type}${corrected ? ' is-corrected' : ''}`

  if (type === 'face') {
    return (
      <svg className={commonClass} viewBox="0 0 500 420" aria-hidden="true">
        <path className="evaluation-deviation__reference" d="M167 94C214 45 315 48 358 113M151 186C224 155 307 158 372 194M198 311C244 339 302 334 336 304" />
        <path className="evaluation-deviation__error" d="M170 190L221 170L277 202L341 174M252 132L265 232L242 269" />
        <g className="evaluation-deviation__nodes"><circle cx="170" cy="190" r="6"/><circle cx="221" cy="170" r="6"/><circle cx="277" cy="202" r="6"/><circle cx="341" cy="174" r="6"/><circle cx="265" cy="232" r="6"/></g>
      </svg>
    )
  }

  if (type === 'bird') {
    return (
      <svg className={commonClass} viewBox="0 0 500 420" aria-hidden="true">
        <path className="evaluation-deviation__reference" d="M48 288C128 235 175 164 238 154C303 143 348 187 448 98" />
        <path className="evaluation-deviation__error" d="M75 279L137 214L204 222M238 154L301 198L355 132L430 116" />
        <g className="evaluation-deviation__nodes"><circle cx="137" cy="214" r="6"/><circle cx="204" cy="222" r="6"/><circle cx="301" cy="198" r="6"/><circle cx="355" cy="132" r="6"/></g>
      </svg>
    )
  }

  if (type === 'hand') {
    return (
      <svg className={commonClass} viewBox="0 0 500 420" aria-hidden="true">
        <path className="evaluation-deviation__reference" d="M109 282L169 244L225 211L281 174L343 130M173 247L245 264L330 270M205 217L261 235L348 226" />
        <path className="evaluation-deviation__error" d="M169 244L239 201L293 190M245 264L324 289" />
        <g className="evaluation-deviation__nodes"><circle cx="169" cy="244" r="6"/><circle cx="239" cy="201" r="6"/><circle cx="293" cy="190" r="6"/><circle cx="245" cy="264" r="6"/><circle cx="324" cy="289" r="6"/></g>
      </svg>
    )
  }

  return (
    <svg className={commonClass} viewBox="0 0 500 420" aria-hidden="true">
      <path className="evaluation-deviation__reference" d="M74 107H214L285 205H430M74 209H185L267 309H430" />
      <path className="evaluation-deviation__error" d="M214 107L264 165M185 209L238 271M285 205L330 258" />
      <g className="evaluation-deviation__nodes"><circle cx="214" cy="107" r="6"/><circle cx="264" cy="165" r="6"/><circle cx="185" cy="209" r="6"/><circle cx="238" cy="271" r="6"/><circle cx="330" cy="258" r="6"/></g>
    </svg>
  )
}

function EvaluationPath({ mobile = false }: { mobile?: boolean }) {
  if (mobile) {
    return (
      <svg className="evaluation-pipeline__path evaluation-pipeline__path--mobile" viewBox="0 0 900 1200" preserveAspectRatio="none" aria-hidden="true">
        <path className="evaluation-pipeline__guide" d="M450 600V205M450 600V982M450 982C690 982 690 600 450 600" />
        <path className="evaluation-pipeline__draw evaluation-pipeline__draw--input" d="M450 600V205" />
        <path className="evaluation-pipeline__draw evaluation-pipeline__draw--detect" d="M450 205V600" />
        <path className="evaluation-pipeline__draw evaluation-pipeline__draw--revision" d="M450 600V982" />
        <path className="evaluation-pipeline__draw evaluation-pipeline__draw--loop" d="M450 982C690 982 690 600 450 600" />
        <g className="evaluation-pipeline__nodes"><circle cx="450" cy="205" r="8"/><circle cx="450" cy="600" r="8"/><circle cx="450" cy="982" r="8"/></g>
      </svg>
    )
  }

  return (
    <svg className="evaluation-pipeline__path evaluation-pipeline__path--desktop" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true">
      <path className="evaluation-pipeline__guide" d="M960 540H335M960 540H1585M1585 540C1585 238 960 238 960 540" />
      <path className="evaluation-pipeline__draw evaluation-pipeline__draw--input" d="M960 540H335" />
      <path className="evaluation-pipeline__draw evaluation-pipeline__draw--detect" d="M335 540H960" />
      <path className="evaluation-pipeline__draw evaluation-pipeline__draw--revision" d="M960 540H1585" />
      <path className="evaluation-pipeline__draw evaluation-pipeline__draw--loop" d="M1585 540C1585 238 960 238 960 540" />
      <g className="evaluation-pipeline__nodes"><circle cx="335" cy="540" r="8"/><circle cx="960" cy="540" r="8"/><circle cx="1585" cy="540" r="8"/></g>
    </svg>
  )
}

export function EvaluationPipeline() {
  return (
    <div className="evaluation-pipeline" aria-label="模型输出评测与人工修正闭环">
      <div className="evaluation-pipeline__header">
        <span>QUALITY CONTROL / MM-24-071</span>
        <b>模型评测与质量控制</b>
        <i>ALIGN OUTPUT → EVALUATE</i>
      </div>

      <div className="evaluation-pipeline__rail" aria-hidden="true">
        {evaluationCases.map((item) => <span key={item.id} data-case-rail={item.id}>{item.index}</span>)}
      </div>

      <EvaluationPath />
      <EvaluationPath mobile />

      <div className="evaluation-pipeline__phase evaluation-pipeline__phase--input"><span>MODEL OUTPUT</span><b>模型输出</b></div>
      <div className="evaluation-pipeline__phase evaluation-pipeline__phase--review"><span>HUMAN REVIEW</span><b>人工审核</b></div>
      <div className="evaluation-pipeline__phase evaluation-pipeline__phase--revision"><span>REVISION</span><b>修订</b></div>

      {evaluationCases.map((item) => (
        <article className={`evaluation-case evaluation-case--${item.id}`} data-evaluation-case={item.id} key={item.id}>
          <header className="evaluation-case__title">
            <span>CASE {item.index}</span>
            <h3>{item.title}</h3>
            <p>{item.errorClass}</p>
          </header>

          <figure className="evaluation-case__media evaluation-case__media--input">
            {item.id === 'modal' ? <MultimodalSample /> : <PipelineImage source={item.input} />}
            <DeviationMap type={item.id} />
            <figcaption><span>INPUT / ANALYSIS</span><b>偏差定位</b></figcaption>
          </figure>

          <figure className="evaluation-case__media evaluation-case__media--corrected">
            {item.id === 'modal' ? <MultimodalSample corrected /> : <PipelineImage source={item.corrected} />}
            <DeviationMap type={item.id} corrected />
            <figcaption><span>CORRECTED OUTPUT</span><b>人工修订</b></figcaption>
          </figure>
        </article>
      ))}

      <div className="evaluation-pipeline__review-state">
        <span>ERROR CLASS</span>
        <b>DEVIATION LOCATED</b>
        <i>人工审核 / 修订策略已建立</i>
      </div>

      <div className="evaluation-pipeline__pass">
        <span>RE-EVALUATION</span>
        <b>VALIDATED</b>
        <i>有效确认 / PASS</i>
      </div>
    </div>
  )
}
