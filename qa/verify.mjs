import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const results = { desktop: {}, mobile: {}, reduced: {}, errors: [] }

async function chapterMetrics(page) {
  return page.evaluate(() => {
    const output = {}
    for (const id of ['observe', 'align', 'evaluate']) {
      const el = document.getElementById(id)
      output[id] = {
        top: el.offsetTop,
        height: el.offsetHeight,
        distance: el.offsetHeight - innerHeight,
      }
    }
    return output
  })
}

async function setChapterProgress(page, id, progress) {
  await page.evaluate(({ id, progress }) => {
    document.documentElement.style.scrollBehavior = 'auto'
    const el = document.getElementById(id)
    scrollTo(0, el.offsetTop + (el.offsetHeight - innerHeight) * progress)
  }, { id, progress })
  await page.waitForTimeout(80)
}

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await desktop.newPage()
page.on('pageerror', (error) => results.errors.push(`desktop pageerror: ${error.message}`))
page.on('console', (message) => { if (message.type() === 'error') results.errors.push(`desktop console: ${message.text()}`) })
await page.goto('http://127.0.0.1:4179', { waitUntil: 'networkidle' })
results.desktop.metrics = await chapterMetrics(page)
results.desktop.overflow = await page.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth }))

const states = [
  ['01-core-entered', 0.2],
  ['01-full-cluster', 0.58],
  ['01-blueprint', 0.78],
  ['01-handoff', 0.95],
]
for (const [name, progress] of states) {
  await setChapterProgress(page, 'observe', progress)
  await page.screenshot({ path: `qa/${name}-1440x900.png`, fullPage: false })
}

await setChapterProgress(page, 'observe', 0.5)
const beforeReverse = await page.locator('.sample-wave').evaluate((el) => getComputedStyle(el).transform)
await setChapterProgress(page, 'observe', 0.46)
const afterReverse = await page.locator('.sample-wave').evaluate((el) => getComputedStyle(el).transform)
await page.waitForTimeout(120)
const afterStop = await page.locator('.sample-wave').evaluate((el) => getComputedStyle(el).transform)
results.desktop.reverse = { beforeReverse, afterReverse, afterStop, stableAfterStop: afterReverse === afterStop }
await setChapterProgress(page, 'align', 0.82)
await page.screenshot({ path: 'qa/02-record-link-1440x900.png', fullPage: false })
await setChapterProgress(page, 'evaluate', 0.47)
await page.screenshot({ path: 'qa/03-record-link-1440x900.png', fullPage: false })
await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0) })
await page.locator('.chapter-rail button').nth(1).click()
await page.waitForTimeout(900)
results.desktop.navigation = await page.evaluate(() => ({ hash: location.hash, scrollY, alignTop: document.getElementById('align').offsetTop }))
await desktop.close()

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
const mobilePage = await mobile.newPage()
mobilePage.on('pageerror', (error) => results.errors.push(`mobile pageerror: ${error.message}`))
mobilePage.on('console', (message) => { if (message.type() === 'error') results.errors.push(`mobile console: ${message.text()}`) })
await mobilePage.goto('http://127.0.0.1:4179', { waitUntil: 'networkidle' })
results.mobile.metrics = await chapterMetrics(mobilePage)
results.mobile.overflow = await mobilePage.evaluate(() => ({ viewport: innerWidth, scrollWidth: document.documentElement.scrollWidth }))
await setChapterProgress(mobilePage, 'observe', 0.58)
await mobilePage.screenshot({ path: 'qa/01-full-cluster-390x844.png', fullPage: false })
await mobile.close()

const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
const reducedPage = await reduced.newPage()
reducedPage.on('pageerror', (error) => results.errors.push(`reduced pageerror: ${error.message}`))
reducedPage.on('console', (message) => { if (message.type() === 'error') results.errors.push(`reduced console: ${message.text()}`) })
await reducedPage.goto('http://127.0.0.1:4179', { waitUntil: 'networkidle' })
results.reduced.metrics = await chapterMetrics(reducedPage)
results.reduced.visible = await reducedPage.evaluate(() => ({
  cluster: getComputedStyle(document.querySelector('.sample-cluster')).display,
  copyOpacity: getComputedStyle(document.querySelector('.observe-copy')).opacity,
  blueprint: getComputedStyle(document.querySelector('.observe-blueprint')).display,
}))
await reduced.close()

console.log(JSON.stringify(results, null, 2))
await browser.close()
