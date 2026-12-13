/*
 * Q03 界面检查脚本。
 * 先在仓库根目录运行 node tools/test-server.mjs，再运行：
 *   node learning/Q03/validate-ui.mjs
 * 截图写入 learning/Q03/screenshots/final，结果写入 learning/Q03/logs。
 */
import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = 'http://127.0.0.1:4780/vue.html';
const widths = [320, 390, 768, 1440];
const views = ['list', 'form', 'detail', 'components'];
const screenshotDir = 'learning/Q03/screenshots/final';
const logDir = 'learning/Q03/logs';

await fs.mkdir(screenshotDir, { recursive: true });
await fs.mkdir(logDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const results = [];

async function openView(view) {
  const desktop = page.locator(`[data-nav="${view}"]`).first();
  const mobile = page.locator(`[data-nav="mobile-${view}"]`).first();
  if (await desktop.isVisible()) await desktop.click();
  else await mobile.click();
  await page.waitForTimeout(50);
}

async function measure(width, view) {
  const data = await page.evaluate(() => {
    const visible = (element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const buttons = [...document.querySelectorAll('button')].filter(visible);
    const targets = buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        text: (button.textContent ?? '').trim().slice(0, 16),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    });
    const heading = [...document.querySelectorAll('h1')].find(visible);
    const visibleRows = [...document.querySelectorAll('.ticket-row')].filter(visible);
    const row = visibleRows[0];
    const longRow = visibleRows.find((item) =>
      item.textContent?.includes('资料更新后的显示问题'),
    );
    const detailTitle = document.querySelector(
      'section[aria-labelledby="detail-title"] .detail__title',
    );
    const detailDescription = document.querySelector(
      'section[aria-labelledby="detail-title"] .detail__description',
    );
    const fill = (element) => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    };
    const title = longRow?.querySelector('.ticket-row__title');
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      h1: heading?.textContent?.trim() ?? null,
      h1Visible: Boolean(heading),
      minButtonHeight: targets.length
        ? Math.min(...targets.map((item) => item.height))
        : null,
      smallButtons: targets.filter((item) => item.height < 44),
      rowCount: visibleRows.length,
      firstRow: fill(row),
      detailTitle: fill(detailTitle),
      detailTitleOverflow: detailTitle
        ? detailTitle.scrollWidth > detailTitle.clientWidth + 1
        : null,
      detailTextLength: detailTitle?.textContent?.trim().length ?? null,
      detailDescriptionOverflow: detailDescription
        ? detailDescription.scrollWidth > detailDescription.clientWidth + 1
        : null,
      longTitle: fill(title),
      longTitleClipped: title ? title.scrollHeight > title.clientHeight + 1 : null,
      longStatus: fill(longRow?.querySelector('.ui-tag')),
      longAction: fill(longRow?.querySelector('.ticket-row__open')),
      searchInput: fill(document.querySelector('#ticket-search')),
      statusSelect: fill(document.querySelector('#status-filter')),
      disabledButtons: document.querySelectorAll(
        'section[aria-labelledby="components-title"] button:disabled',
      ).length,
      disabledInputs: document.querySelectorAll(
        'section[aria-labelledby="components-title"] input:disabled',
      ).length,
    };
  });
  return { width, view, ...data };
}

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base);
  for (const view of views) {
    await openView(view);
    await page.screenshot({
      path: `${screenshotDir}/${width}-${view}.png`,
      fullPage: true,
    });
    if (view === 'list' && (width === 390 || width === 1440)) {
      await page.screenshot({
        path: `${screenshotDir}/${width}-list-viewport.png`,
      });
    }
    results.push(await measure(width, view));
  }
}

await page.setViewportSize({ width: 390, height: 900 });
await page.goto(base);
for (let index = 0; index < 4; index += 1) {
  await page.keyboard.press('Tab');
}
const keyboardFocus = await page.evaluate(() => {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement)) return null;
  const style = getComputedStyle(element);
  return {
    tag: element.tagName,
    text: (element.textContent ?? '').trim().slice(0, 20),
    outlineWidth: style.outlineWidth,
    outlineStyle: style.outlineStyle,
  };
});

await page.setViewportSize({ width: 390, height: 900 });
await page.goto(base);
await openView('form');
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(80);
const formEmpty = await page.evaluate(() => ({
  titleInvalid: document
    .querySelector('#ticket-title-input')
    ?.getAttribute('aria-invalid'),
  errors: [...document.querySelectorAll('.ui-error')]
    .filter((item) => item.getBoundingClientRect().height > 0)
    .map((item) => item.textContent?.trim()),
}));
await page.fill('#ticket-title-input', '标题'.repeat(31));
await page.fill('#ticket-description-input', '内容');
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(80);
const formTooLong = await page.evaluate(() => ({
  titleInvalid: document
    .querySelector('#ticket-title-input')
    ?.getAttribute('aria-invalid'),
  titleError: document.querySelector('#ticket-title-input-error')?.textContent?.trim(),
}));
await page.fill('#ticket-title-input', '登录页面无法显示');
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(80);
const formBusy = await page.evaluate(() => {
  const button = document.querySelector('[data-testid="ticket-submit"]');
  return {
    ariaBusy: button?.getAttribute('aria-busy'),
    disabled: button?.disabled,
    text: button?.textContent?.trim(),
  };
});
await page.waitForTimeout(800);
const formDone = await page.evaluate(() => ({
  ariaBusy: document
    .querySelector('[data-testid="ticket-submit"]')
    ?.getAttribute('aria-busy'),
  notice: document.querySelector('[role="status"]')?.textContent?.trim(),
}));

await page.setViewportSize({ width: 390, height: 900 });
await page.goto(base);
const longRow = page
  .locator('.ticket-row')
  .filter({ hasText: '资料更新后的显示问题' });
await longRow.locator('.ticket-row__open').click();
const longDetail390 = await page.evaluate(() => {
  const title = document.querySelector('.detail__title');
  const description = document.querySelector('.detail__description');
  return {
    titleLength: title?.textContent?.trim().length ?? 0,
    titleOverflow: title ? title.scrollWidth > title.clientWidth + 1 : null,
    descriptionLength: description?.textContent?.trim().length ?? 0,
    descriptionOverflow: description
      ? description.scrollWidth > description.clientWidth + 1
      : null,
  };
});
await page.screenshot({
  path: `${screenshotDir}/390-detail-long.png`,
  fullPage: true,
});
await page.setViewportSize({ width: 1440, height: 900 });
await page.screenshot({
  path: `${screenshotDir}/1440-detail-long.png`,
  fullPage: true,
});

await page.setViewportSize({ width: 390, height: 900 });
await page.goto(base);
await page.fill('#ticket-search', 'TCK-0003');
await page.waitForTimeout(50);
const searchCount = await page.evaluate(
  () =>
    [...document.querySelectorAll('.ticket-row')].filter(
      (item) => item.getBoundingClientRect().height > 0,
    ).length,
);
await page.fill('#ticket-search', '');
await page.selectOption('#status-filter', 'resolved');
await page.waitForTimeout(50);
const statusCount = await page.evaluate(
  () =>
    [...document.querySelectorAll('.ticket-row')].filter(
      (item) => item.getBoundingClientRect().height > 0,
    ).length,
);

await openView('detail');
const archive = page.getByRole('button', { name: '归档样例' }).first();
await archive.click();
const dialogOpen = await page.evaluate(
  () => document.querySelector('dialog')?.open ?? false,
);
await page.screenshot({
  path: `${screenshotDir}/390-dialog.png`,
  fullPage: true,
});
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
const dialogClosed = await page.evaluate(
  () => !(document.querySelector('dialog')?.open ?? false),
);
const focusReturned = await page.evaluate(
  () => (document.activeElement?.textContent ?? '').includes('归档样例'),
);

const zoomPage = await browser.newPage({ viewport: { width: 720, height: 900 } });
await zoomPage.goto(base);
const zoomList = await zoomPage.evaluate(() => ({
  innerWidth: window.innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
  newTicketVisible: Boolean(
    document.querySelector('[data-testid="new-ticket"]')?.getBoundingClientRect()
      .width,
  ),
}));
await zoomPage.locator('[data-nav="mobile-form"]').click();
const zoomForm = await zoomPage.evaluate(() => ({
  submitVisible: Boolean(
    document.querySelector('[data-testid="ticket-submit"]')?.getBoundingClientRect()
      .width,
  ),
}));
await zoomPage.locator('[data-nav="mobile-detail"]').click();
const zoomDetail = await zoomPage.evaluate(() => ({
  archiveVisible: [...document.querySelectorAll('button')].some(
    (button) =>
      button.textContent?.includes('归档样例') &&
      button.getBoundingClientRect().width > 0,
  ),
}));
await zoomPage.screenshot({
  path: `${screenshotDir}/720-detail-200percent.png`,
  fullPage: true,
});

const report = {
  checkedAt: new Date().toISOString(),
  viewportResults: results,
  keyboardFocus,
  formValidation: { formEmpty, formTooLong, formBusy, formDone },
  listFilter: { searchCount, statusCount },
  longDetail390,
  dialog: { dialogOpen, dialogClosed, focusReturned },
  zoom200: { width: 720, list: zoomList, form: zoomForm, detail: zoomDetail },
};

await fs.writeFile(
  `${logDir}/ui-validation.json`,
  JSON.stringify(report, null, 2),
  'utf8',
);

const lines = [];
lines.push(`检查时间：${report.checkedAt}`);
for (const item of results) {
  lines.push(
    `${item.width}px ${item.view}: h1=${item.h1Visible} 横向溢出=${item.scrollWidth - item.innerWidth} ` +
      `最小按钮高度=${item.minButtonHeight} 小按钮=${item.smallButtons.length} ` +
      `长标题宽=${item.longTitle?.width ?? '-'} 列表裁切=${item.longTitleClipped} ` +
      `详情标题溢出=${item.detailTitleOverflow} ` +
      `状态右=${item.longStatus?.right ?? '-'} 操作右=${item.longAction?.right ?? '-'}`,
  );
}
lines.push(`键盘焦点：${JSON.stringify(keyboardFocus)}`);
lines.push(`表单校验：${JSON.stringify(report.formValidation)}`);
lines.push(`列表筛选：${JSON.stringify(report.listFilter)}`);
lines.push(`长标题详情：${JSON.stringify(report.longDetail390)}`);
lines.push(`弹窗：${JSON.stringify(report.dialog)}`);
lines.push(`200% 等效宽度：${JSON.stringify(report.zoom200)}`);
await fs.writeFile(`${logDir}/ui-validation.txt`, lines.join('\n'), 'utf8');
console.log(lines.join('\n'));

await browser.close();
