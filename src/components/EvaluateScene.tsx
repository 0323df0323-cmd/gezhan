import { useEffect, useRef, useState } from 'react'
import { dimensions } from '../data'
import { EvaluationPipeline } from './EvaluationPipeline'

export function EvaluateScene() {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(null)

  useEffect(() => () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
  }, [])

  const share = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href)
      setCopied(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.prompt('复制网站链接', window.location.href)
    }
  }

  return (
    <section id="evaluate" className="chapter chapter--evaluate" data-chapter="2">
      <div className="stage evaluate-stage">
        <div className="stage-grid evaluate-grid" />
        <div className="chapter-kicker"><span>03</span> EVALUATE <i /> 模型评测与质量控制</div>

        <div className="evaluation-system">
          <div className="evaluation-ring evaluation-ring--main" aria-hidden="true">
            <i className="ring ring--outer"/><i className="ring ring--inner"/><i className="ring ring--scan" data-pointer-reactive data-pointer-depth="far"/>
            {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}
          </div>
          <div className="model-output"><span>MODEL OUTPUT / 04</span><b>FORM<br/>RELATION<br/>INTENT</b><i>REVIEWING</i></div>
          <div className="dimension-list">
            {dimensions.map((item, index) => (
              <article className={`dimension dimension--${index + 1}`} key={item.key}>
                <span>{item.index}</span><b>{item.cn}</b><em>{item.score}</em><i>{item.issue}</i>
              </article>
            ))}
          </div>
        </div>

        <EvaluationPipeline />

        <div className="monument">
          <div className="monument__slab monument__slab--1"/><div className="monument__slab monument__slab--2"/>
          <div className="monument__code">JUDGMENT<br/>STANDARD<br/>V.03</div>
          <div className="monument__title">
            <p>MODEL EVALUATION IS A LOOP, NOT A SCORE.</p>
            <h2><span>训练模型</span><span>也训练判断标准</span></h2>
            <b>我将审美判断转化为可描述、可标注、可评估、可迭代的训练标准。</b>
          </div>
        </div>

        <div className="contact-portal" data-pointer-passive>
          <span className="contact-portal__eyebrow">联系我 / HUMAN × MODEL</span>
          <h2>LET’S TRAIN<br/>BETTER INTELLIGENCE</h2>
          <p>联系我，聊聊多模态 AI 训练、数据质量与模型评测</p>
          <div className="contact-actions">
            <a href="mailto:hello@example.com"><span>01</span>发送邮件<i>↗</i></a>
            <a href="mailto:hello@example.com?subject=Interview"><span>02</span>预约面试<i>↗</i></a>
            <button type="button" className={copied ? 'is-copied' : ''} onClick={share}><span>03</span>{copied ? '链接已复制' : '转发网站'}<i>{copied ? 'PASS' : '＋'}</i></button>
          </div>
        </div>
      </div>
    </section>
  )
}
