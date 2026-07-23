import { ObservePortrait } from './ObservePortrait'
import { BirdTransition } from './BirdTransition'

function ObserveBlueprintWorld() {
  return (
    <div className="observe-world-blueprint" aria-hidden="true">
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="none">
        <g className="observe-world-blueprint__axes">
          <path d="M0 180H1920M0 540H1920M0 900H1920" />
          <path d="M320 0V1080M960 0V1080M1600 0V1080" />
        </g>
        <g className="observe-world-blueprint__ticks">
          <path d="M120 532V548M240 532V548M440 532V548M560 532V548M680 532V548M800 532V548M1080 532V548M1200 532V548M1320 532V548M1440 532V548M1720 532V548M1840 532V548" />
          <path d="M952 90H968M952 300H968M952 420H968M952 660H968M952 780H968M952 990H968" />
        </g>
        <circle cx="960" cy="540" r="10" /><circle cx="960" cy="540" r="3" />
      </svg>
    </div>
  )
}

export function ObserveScene() {
  return (
    <section id="observe" className="chapter chapter--observe" data-chapter="0">
      <div className="stage observe-stage">
        <div className="stage-grid observe-grid" />
        <ObserveBlueprintWorld />
        <div className="chapter-kicker"><span>01</span> OBSERVE <i /> 视觉判断系统</div>

        <div className="observe-init" aria-hidden="true">
          <i />
          <span>INITIALIZING VISUAL JUDGMENT</span>
          <b>01.000 — OPTICAL SIGNAL</b>
        </div>

        <div className="observe-copy" data-pointer-passive>
          <p>多模态 AI 训练师 / MULTIMODAL AI TRAINER</p>
          <div className="observe-title-stack">
            <h1 className="observe-title observe-title--solid"><span>从视觉经验</span><span>到多模态智能</span></h1>
            <h1 className="observe-title observe-title--stroke" aria-hidden="true"><span>从视觉经验</span><span>到多模态智能</span></h1>
            <h1 className="observe-title observe-title--blueprint" aria-hidden="true"><span>从视觉经验</span><span>到多模态智能</span></h1>
            <svg className="observe-title__guides" viewBox="0 0 1600 310" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 78H1550M0 244H1550M230 0V310M870 0V310M1320 0V310" />
              <g><circle cx="230" cy="78" r="7" /><circle cx="870" cy="78" r="7" /><circle cx="870" cy="244" r="7" /><circle cx="1320" cy="244" r="7" /></g>
            </svg>
          </div>
          <div className="observe-copy__footer">
            <span>提示词设计 / 图像生成 / 数据标注 / 模型评测 / AI工作流</span>
            <span>OBSERVE → ALIGN → EVALUATE</span>
          </div>
        </div>

        <ObservePortrait />
        <BirdTransition />
        <div className="chapter-transition-line" aria-hidden="true" />
      </div>
    </section>
  )
}
