import { chromium } from 'playwright';

const url = process.env.SUNSHADE_AUDIT_URL || 'http://localhost:3000/';
const viewports = [
  { name: 'compact', width: 320, height: 568 },
  { name: 'mobile', width: 375, height: 667 },
  { name: 'desktop', width: 1280, height: 800 },
];

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ headless: true, channel });
      } catch {
        // try next channel
      }
    }
    throw err;
  }
}

const browser = await launchBrowser();
const failures = [];

try {
  for (const vp of viewports) {
    const isMobile = vp.width < 768;
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile,
      hasTouch: isMobile,
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => {
      const results = [];
      const controls = Array.from(document.querySelectorAll('button, a, [role="button"]'));
      for (const el of controls) {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (el.scrollWidth > el.clientWidth + 1) {
          results.push({
            tag: el.tagName.toLowerCase(),
            text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
            className: typeof el.className === 'string' ? el.className.slice(0, 80) : '',
          });
        }
      }
      return results;
    });

    for (const item of overflow) {
      failures.push(`[${vp.name}:${vp.width}x${vp.height}] ${item.tag}("${item.text}") scrollWidth=${item.scrollWidth} > clientWidth=${item.clientWidth}`);
    }

    await context.close();
  }
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error('[check-control-overflow] Internal control overflow detected:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log('[check-control-overflow] PASSED: 0 internal button/link overflow defects across 3 viewports.');
