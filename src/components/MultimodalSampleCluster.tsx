import { specimenFragments, trainingRecord } from '../data'
import { AnnotationLayer } from './AnnotationLayer'
import { SampleFragment } from './SampleFragment'
import { TrainingSpecimen } from './TrainingSpecimen'

export function MultimodalSampleCluster() {
  return (
    <div className="sample-cluster" aria-label="MM-24-071 多模态训练样本群">
      <AnnotationLayer />

      <div className="cluster-init-scan" aria-hidden="true">
        <TrainingSpecimen mode="material" compact label={`${trainingRecord.id} INITIAL SCAN`} />
      </div>

      <article className="cluster-object cluster-core">
        <TrainingSpecimen mode="material" className="cluster-core__material" label={trainingRecord.id} />
        <TrainingSpecimen mode="contour" compact className="cluster-core__analysis" label={`${trainingRecord.id} EDGE MAP`} />
        <div className="cluster-core__header"><span>RAW INPUT / MASTER</span><b>{trainingRecord.id}</b></div>
        <div className="cluster-core__footer"><span>{trainingRecord.version}</span><span>CONF. {trainingRecord.confidence}</span></div>
      </article>

      {specimenFragments.map((fragment) => <SampleFragment {...fragment} fragmentKey={fragment.key} key={fragment.key} />)}

      <article className="cluster-object cluster-text-sample" data-pointer-passive>
        <span>INPUT DESCRIPTION / ZH</span>
        <p>{trainingRecord.description}</p>
        <i>TEXT ↔ REGION 04</i>
      </article>

      <article className="cluster-object cluster-review" data-pointer-passive>
        <header><span>HUMAN REVIEW</span><b>PASS</b></header>
        <p>{trainingRecord.review}</p>
        <footer><span>BOUNDARY / VERIFIED</span><i>R-12</i></footer>
      </article>

      <div className="cluster-object cluster-metadata" aria-label="样本元数据">
        <span>{trainingRecord.id}</span><span>{trainingRecord.region}</span><span>{trainingRecord.version}</span><b>TRACEABLE / TRUE</b>
      </div>
    </div>
  )
}
