import { chapters } from '../data'

type InterfaceProps = {
  active: number
  onNavigate: (id: string) => void
}

export function FixedIdentity() {
  return (
    <header className="identity fixed-ui" data-pointer-passive>
      <button type="button" className="identity__name" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
        YOUR NAME
      </button>
      <span className="identity__role">AI训练师 / 多模态方向</span>
    </header>
  )
}

export function TopActions() {
  return (
    <nav className="top-actions fixed-ui" aria-label="联系操作" data-pointer-passive>
      <a href="mailto:hello@example.com">联系我</a>
      <a href="#evaluate">预约面试</a>
    </nav>
  )
}

export function ChapterRail({ active, onNavigate }: Pick<InterfaceProps, 'active' | 'onNavigate'>) {
  return (
    <nav className="chapter-rail fixed-ui" aria-label="章节导航" data-pointer-passive>
      {chapters.map((chapter, index) => (
        <button
          key={chapter.id}
          className={active === index ? 'is-active' : ''}
          onClick={() => onNavigate(chapter.id)}
          aria-current={active === index ? 'step' : undefined}
        >
          <span>{chapter.number}</span>
          <i />
          <b>{chapter.label}</b>
        </button>
      ))}
    </nav>
  )
}

export function TechnicalOverlay({ active }: Pick<InterfaceProps, 'active'>) {
  return (
    <>
      <div className="progress fixed-ui" role="progressbar" aria-label="页面进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} data-pointer-passive>
        <div className="progress__fill" style={{ transform: 'scaleX(0)' }} />
      </div>
      <div className="system-readout fixed-ui" aria-hidden="true" data-pointer-passive>
        <span>CN / 31.2304°N</span>
        <span data-system-frame>FRAME 000</span>
        <span>CH.0{active + 1} / SYS.ONLINE</span>
      </div>
    </>
  )
}

export function JumpGrid({ visible }: { visible: boolean }) {
  return (
    <div className={`jump-grid ${visible ? 'is-visible' : ''}`} aria-hidden="true">
      <span>REROUTING NARRATIVE</span>
      <i />
    </div>
  )
}
