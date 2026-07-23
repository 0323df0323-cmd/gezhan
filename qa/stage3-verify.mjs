import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const results = { desktop: {}, compact: {}, touch: {}, reduced: {}, errors: [] }

const instrument = async (context) => {
  await context.addInitScript(() => {
    window.__longTasks = []
    window.__listenerStats = { pointermove: 0 }
    const originalAdd = EventTarget.prototype.addEventListener
    const originalRemove = EventTarget.prototype.removeEventListener
    EventTarget.prototype.addEventListener = function (type, listener, options) {
      if (this === window && type === 'pointermove') window.__listenerStats.pointermove += 1
      return originalAdd.call(this, type, listener, options)
    }
    EventTarget.prototype.removeEventListener = function (type, listener, options) {
      if (this === window && type === 'pointermove') window.__listenerStats.pointermove -= 1
      return originalRemove.call(this, type, listener, options)
    }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__longTasks.push(entry.duration)
      }).observe({ type: 'longtask', buffered: true })
    } catch {}
  })
}

const attachErrors = (page, label) => {
  page.on('pageerror', (error) => results.errors.push(`${label} pageerror: ${error.message}`))
  page.on('console', (message) => { if (message.type() === 'error') results.errors.push(`${label} console: ${message.text()}`) })
}

async function gotoSite(page) {
  await page.goto('http://127.0.0.1:4179', { waitUntil: 'networkidle' })
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto' })
}

async function setProgress(page, id, progress) {
  await page.evaluate(({ id, progress }) => {
    const section = document.getElementById(id)
    scrollTo(0, section.offsetTop + (section.offsetHeight - innerHeight) * progress)
  }, { id, progress })
  await page.waitForTimeout(70)
}

async function basicMetrics(page) {
  return page.evaluate(() => ({
    viewport: [innerWidth, innerHeight],
    scrollWidth: document.documentElement.scrollWidth,
    pointerFine: matchMedia('(hover: hover) and (pointer: fine)').matches,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    trackerDisplay: getComputedStyle(document.querySelector('.pointer-tracker')).display,
    trackerEnabled: document.querySelector('.pointer-tracker').dataset.enabled,
    canvas: {
      css: [document.querySelector('canvas').clientWidth, document.querySelector('canvas').clientHeight],
      backing: [document.querySelector('canvas').width, document.querySelector('canvas').height],
    },
  }))
}

const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })
await instrument(desktopContext)
const page = await desktopContext.newPage()
attachErrors(page, 'desktop')
await gotoSite(page)
results.desktop.initial = await basicMetrics(page)

await setProgress(page, 'observe', 0.58)
const observeTarget = await page.locator('.cluster-note--region').boundingBox()
await page.mouse.move(observeTarget.x + observeTarget.width / 2 + 48, observeTarget.y + observeTarget.height / 2)
const immediateCore = await page.locator('.pointer-tracker__core').evaluate((element) => getComputedStyle(element).transform)
await page.waitForTimeout(115)
const observeInteraction = await page.evaluate(() => ({
  active: document.querySelector('.pointer-tracker').dataset.active,
  core: getComputedStyle(document.querySelector('.pointer-tracker__core')).transform,
  ring: getComputedStyle(document.querySelector('.pointer-tracker__ring')).transform,
  noteX: getComputedStyle(document.querySelector('.cluster-note--region')).getPropertyValue('--pointer-x'),
  noteEmphasis: getComputedStyle(document.querySelector('.cluster-note--region')).getPropertyValue('--pointer-emphasis'),
}))
results.desktop.observe = { immediateCore, ...observeInteraction }
await page.screenshot({ path: 'qa/stage3-observe-pointer-1440x900.png' })

for (let x = 80; x <= 1360; x += 64) await page.mouse.move(x, 450)
for (let step = 0; step < 8; step += 1) {
  await page.mouse.move(180 + step * 120, 260 + (step % 2) * 280)
  await page.mouse.wheel(0, 85)
}
await page.waitForTimeout(130)

await setProgress(page, 'align', 0.63)
const alignTarget = await page.locator('.blueprint-field svg g[data-pointer-reactive]').first().boundingBox()
await page.mouse.move(alignTarget.x + alignTarget.width / 2, alignTarget.y + alignTarget.height / 2)
await page.waitForTimeout(90)
results.desktop.align = await page.evaluate(() => {
  const node = document.querySelector('.blueprint-field svg g[data-pointer-reactive]')
  return {
    label: document.querySelector('.pointer-tracker__ring span').textContent,
    nodeX: getComputedStyle(node).getPropertyValue('--pointer-x'),
    nodeY: getComputedStyle(node).getPropertyValue('--pointer-y'),
  }
})
await page.screenshot({ path: 'qa/stage3-align-pointer-1440x900.png' })

await setProgress(page, 'evaluate', 0.47)
const issueTarget = await page.locator('.issue--2 .issue__visual').boundingBox()
await page.mouse.move(issueTarget.x + issueTarget.width / 2, issueTarget.y + issueTarget.height / 2)
await page.waitForTimeout(90)
results.desktop.evaluate = await page.evaluate(() => ({
  label: document.querySelector('.pointer-tracker__ring span').textContent,
  issueEmphasis: getComputedStyle(document.querySelector('.issue--2 .issue__visual')).getPropertyValue('--pointer-emphasis'),
}))
await page.screenshot({ path: 'qa/stage3-evaluate-pointer-1440x900.png' })

await setProgress(page, 'evaluate', 0.97)
const portal = await page.locator('.contact-portal').boundingBox()
await page.mouse.move(portal.x + portal.width / 2, portal.y + portal.height / 2)
await page.waitForTimeout(120)
await page.locator('.contact-actions button').focus()
await page.locator('.contact-actions button').click()
results.desktop.cta = await page.evaluate(() => ({
  trackerActive: document.querySelector('.pointer-tracker').dataset.active,
  focused: document.activeElement === document.querySelector('.contact-actions button'),
  copied: document.querySelector('.contact-actions button').classList.contains('is-copied'),
  mailHref: document.querySelector('.contact-actions a').getAttribute('href'),
}))
await page.screenshot({ path: 'qa/stage3-contact-passive-1440x900.png' })

await setProgress(page, 'observe', 0.58)
await page.mouse.move(700, 420)
await page.evaluate(() => window.dispatchEvent(new Event('blur')))
await page.waitForTimeout(100)
results.desktop.blurReset = await page.locator('.pointer-tracker').getAttribute('data-active')
results.desktop.visibilityReset = await page.evaluate(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
  document.dispatchEvent(new Event('visibilitychange'))
  const active = document.querySelector('.pointer-tracker').dataset.active
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
  document.dispatchEvent(new Event('visibilitychange'))
  return active
})
await page.mouse.move(710, 430)

await page.evaluate(() => { window.__longTasks.length = 0 })
for (let step = 0; step < 18; step += 1) {
  await page.mouse.move(120 + (step % 9) * 145, 180 + (step % 3) * 210)
  await page.mouse.wheel(0, step % 2 ? 55 : -40)
}
await page.waitForTimeout(180)

results.desktop.frameTiming = await page.evaluate(() => new Promise((resolve) => {
  const samples = []
  let previous = performance.now()
  const sample = (now) => {
    samples.push(now - previous)
    previous = now
    if (samples.length < 120) requestAnimationFrame(sample)
    else {
      const sorted = [...samples].sort((a, b) => a - b)
      resolve({ averageMs: samples.reduce((sum, value) => sum + value, 0) / samples.length, p95Ms: sorted[Math.floor(sorted.length * .95)] })
    }
  }
  requestAnimationFrame(sample)
}))
results.desktop.runtime = await page.evaluate(() => ({
  interactionLongTasks: window.__longTasks,
  listenerStats: window.__listenerStats,
}))
await page.setViewportSize({ width: 1280, height: 720 })
await page.waitForTimeout(120)
results.desktop.resized = await basicMetrics(page)
await desktopContext.close()

const compactContext = await browser.newContext({ viewport: { width: 1366, height: 768 } })
await instrument(compactContext)
const compactPage = await compactContext.newPage()
attachErrors(compactPage, 'compact')
await gotoSite(compactPage)
await compactPage.evaluate(() => { window.__longTasks.length = 0 })
await setProgress(compactPage, 'align', 0.55)
await compactPage.mouse.move(680, 390)
await compactPage.mouse.wheel(0, 300)
await compactPage.mouse.wheel(0, -180)
results.compact = await basicMetrics(compactPage)
results.compact.errors = await compactPage.evaluate(() => window.__longTasks)
await compactContext.close()

const touchContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
await instrument(touchContext)
const touchPage = await touchContext.newPage()
attachErrors(touchPage, 'touch')
await gotoSite(touchPage)
await setProgress(touchPage, 'observe', 0.58)
results.touch = await basicMetrics(touchPage)
await touchPage.screenshot({ path: 'qa/stage3-touch-390x844.png' })
await touchContext.close()

const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await instrument(reducedContext)
const reducedPage = await reducedContext.newPage()
attachErrors(reducedPage, 'reduced')
await gotoSite(reducedPage)
await reducedPage.mouse.move(720, 450)
await reducedPage.waitForTimeout(100)
results.reduced = await basicMetrics(reducedPage)
results.reduced.trackerActive = await reducedPage.locator('.pointer-tracker').getAttribute('data-active')
await reducedContext.close()

console.log(JSON.stringify(results, null, 2))
await browser.close()
