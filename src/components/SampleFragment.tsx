import type { SpecimenMode } from './TrainingSpecimen'
import { TrainingSpecimen } from './TrainingSpecimen'

type SampleFragmentProps = {
  fragmentKey: string
  mode: SpecimenMode
  code: string
  title: string
  meta: string
}

export function SampleFragment({ fragmentKey, mode, code, title, meta }: SampleFragmentProps) {
  return (
    <article className={`cluster-object cluster-fragment cluster-fragment--${fragmentKey}`}>
      <TrainingSpecimen mode={mode} compact label={`${code} ${title}`} />
      <div className="cluster-fragment__caption">
        <span>{code}</span><b>{title}</b><i>{meta}</i>
      </div>
    </article>
  )
}
