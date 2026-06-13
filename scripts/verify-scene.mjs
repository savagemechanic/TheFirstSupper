import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, devices } from 'playwright'

process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'

const targetUrl = process.argv[2] ?? 'http://localhost:5173'
const outputDir = new URL('../test-results/', import.meta.url)

async function measureCanvas(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector('canvas')

    if (!canvas) {
      return { found: false, nonBlankRatio: 0, uniqueColors: 0, width: 0, height: 0 }
    }

    const sample = document.createElement('canvas')
    const width = 96
    const height = 54
    sample.width = width
    sample.height = height

    const context = sample.getContext('2d', { willReadFrequently: true })
    if (!context) {
      return { found: true, nonBlankRatio: 0, uniqueColors: 0, width: canvas.width, height: canvas.height }
    }

    context.drawImage(canvas, 0, 0, width, height)
    const pixels = context.getImageData(0, 0, width, height).data
    let nonBlank = 0
    const colors = new Set()

    for (let index = 0; index < pixels.length; index += 4) {
      const red = pixels[index]
      const green = pixels[index + 1]
      const blue = pixels[index + 2]
      const alpha = pixels[index + 3]
      const luminance = red + green + blue

      if (alpha > 0 && luminance > 18) {
        nonBlank += 1
      }

      colors.add(`${Math.round(red / 16)}-${Math.round(green / 16)}-${Math.round(blue / 16)}`)
    }

    return {
      found: true,
      nonBlankRatio: Number((nonBlank / (width * height)).toFixed(3)),
      uniqueColors: colors.size,
      width: canvas.width,
      height: canvas.height,
    }
  })
}

async function verifyViewport(browser, name, viewport, options = {}) {
  console.log(`verifying ${name}`)
  const context = await browser.newContext({ viewport, ...options })
  const page = await context.newPage()

  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.waitForFunction(() => Boolean(document.querySelector('canvas')), null, {
    timeout: 30000,
  })
  await page.waitForTimeout(7000)

  let metrics = await measureCanvas(page)
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const hasUsableSize = metrics.width > 320 && metrics.height > 240
    const hasPixels = metrics.nonBlankRatio >= 0.2 && metrics.uniqueColors >= 8

    if (hasUsableSize && hasPixels) {
      break
    }

    await page.waitForTimeout(1000)
    metrics = await measureCanvas(page)
  }

  if (!metrics.found || metrics.nonBlankRatio < 0.2 || metrics.uniqueColors < 8) {
    throw new Error(`${name} canvas check failed: ${JSON.stringify(metrics)}`)
  }

  const client = await context.newCDPSession(page)
  const screenshot = await client.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  })
  await writeFile(
    new URL(`first-supper-${name}.png`, outputDir),
    Buffer.from(screenshot.data, 'base64'),
  )
  await context.close()

  return metrics
}

await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch()
try {
  const desktop = await verifyViewport(browser, 'desktop', { width: 1440, height: 950 })
  const mobile = await verifyViewport(browser, 'mobile', devices['iPhone 14'].viewport, {
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })

  console.log(JSON.stringify({ desktop, mobile }, null, 2))
} finally {
  await browser.close()
}
