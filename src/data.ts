export const chapters = [
  { id: 'observe', number: '01', label: 'OBSERVE', zh: '身份与视觉判断' },
  { id: 'align', number: '02', label: 'ALIGN', zh: '多模态数据训练工作流' },
  { id: 'evaluate', number: '03', label: 'EVALUATE', zh: '模型评测与迭代' },
] as const

export const trainingRecord = {
  id: 'MM-24-071',
  region: 'REGION 04',
  version: 'DATASET V.08',
  confidence: '96.4',
  description: '不对称折叠结构；半透明表层与硬质切面交叠。',
  review: '边界已校正；右下遮挡区域保留为边界案例。',
} as const

export const specimenFragments = [
  { key: 'crop', mode: 'material', code: 'DETAIL / 240%', title: 'SURFACE CROP', meta: 'LOCAL TEXTURE' },
  { key: 'edge', mode: 'contour', code: 'EDGE MAP / 04', title: 'CONTOUR STATE', meta: 'BOUNDARY LINK' },
  { key: 'threshold', mode: 'threshold', code: 'MASK / T.62', title: 'THRESHOLD', meta: 'REGION 04' },
  { key: 'gray', mode: 'gray', code: 'LUMA / 08', title: 'GRAYSCALE SLICE', meta: 'DEPTH BAND' },
] as const

export const annotationNotes = [
  { key: 'region', label: 'REGION 04', value: 'POLYGON / 06 PT', x: '51%', y: '18%' },
  { key: 'boundary', label: 'BOUNDARY / VERIFIED', value: 'HUMAN REVIEW', x: '65%', y: '46%' },
  { key: 'edge', label: 'EDGE CASE', value: 'OCCLUSION / R-12', x: '30%', y: '64%' },
] as const

export const workflow = [
  { n: '01', title: 'RAW INPUT', detail: '图像 / 文本 / 音频 / 视频' },
  { n: '02', title: 'DATA CLEANING', detail: '去重 / 清洗 / 风险过滤 / 格式统一' },
  { n: '03', title: 'ANNOTATION', detail: '实体 / 属性 / 关系 / 意图 / 审美偏好' },
  { n: '04', title: 'QUALITY REVIEW', detail: '一致性 / 准确率 / 边界案例 / 返工率' },
  { n: '05', title: 'ALIGNED DATASET', detail: '可训练 / 可追踪 / 可评估' },
]

export const metrics = [
  { label: '标注一致性', value: '96.4%' },
  { label: '边界案例', value: '128' },
  { label: '返工率', value: '−18%' },
]

export const dimensions = [
  { key: 'accuracy', index: 'A', cn: '准确性', issue: '对象遗漏', score: '94.2' },
  { key: 'consistency', index: 'B', cn: '一致性', issue: '关系误判', score: '91.8' },
  { key: 'relevance', index: 'C', cn: '相关性', issue: '风格偏移', score: '88.6' },
  { key: 'safety', index: 'D', cn: '安全性', issue: '指令遵循失败', score: '97.1' },
  { key: 'aesthetic', index: 'E', cn: '审美质量', issue: '审美质量不足', score: '92.5' },
]
