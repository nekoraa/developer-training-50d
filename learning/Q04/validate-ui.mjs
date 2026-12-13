import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = 'http://127.0.0.1:4780/vue.html';
const widths = [320, 390, 768, 1440];
const views = ['list', 'form', 'detail', 'components'];
const shots = 'learning/Q04/screenshots/final';
const logDir = 'learning/Q04/logs';

await fs.mkdir(shots, { recursive: true });
await fs.mkdir(logDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const results = [];

async function waitReady() {
  await page.locator('.ticket-row').first().waitFor({ timeout: 5000 });
}

async function fullShot(path, target = page) {
  const style = await target.addStyleTag({
    content:
      '.topbar{position:static!important}' +
      '.mobile-nav{display:none!important}' +
      '.action-bar{position:static!important}',
  });
  await target.screenshot({ path, fullPage: true });
  await style.evaluate((element) => element.remove());
}

async function openView(view) {
  if (view === 'detail') {
    await page.goto(`${base}?view=detail&id=TCK-0018`);
    await page.locator('.detail__title').waitFor();
    return;
  }
  const desktop = page.locator(`[data-nav="${view}"]`).first();
  const mobile = page.locator(`[data-nav="mobile-${view}"]`).first();
  if (view === 'list') {
    await page.goto(base);
    await waitReady();
    return;
  }
  if (await desktop.isVisible()) await desktop.click();
  else await mobile.click();
  await page.waitForTimeout(80);
}

async function measure(width, view) {
  return page.evaluate(
    ({ width, view }) => {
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
      const rows = [...document.querySelectorAll('.ticket-row')].filter(visible);
      const detailTitle = document.querySelector('.detail__title');
      const detailDescription = document.querySelector('.detail__description');
      const actionBar = document.querySelector('.action-bar');
      const mobileNav = document.querySelector('.mobile-nav');
      const rect = (element) => {
        if (!element) return null;
        const value = element.getBoundingClientRect();
        return {
          top: Math.round(value.top),
          bottom: Math.round(value.bottom),
          left: Math.round(value.left),
          right: Math.round(value.right),
          width: Math.round(value.width),
          height: Math.round(value.height),
        };
      };
      return {
        width,
        view,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        h1: heading?.textContent?.trim() ?? null,
        minButtonHeight: targets.length
          ? Math.min(...targets.map((item) => item.height))
          : null,
        smallButtons: targets.filter((item) => item.height < 44),
        rowCount: rows.length,
        title: detailTitle?.textContent?.trim() ?? null,
        titleLength: detailTitle
          ? Array.from(detailTitle.textContent.trim()).length
          : null,
        titleOverflow: detailTitle
          ? detailTitle.scrollWidth > detailTitle.clientWidth + 1
          : null,
        descriptionLength: detailDescription
          ? Array.from(detailDescription.textContent.trim()).length
          : null,
        descriptionOverflow: detailDescription
          ? detailDescription.scrollWidth > detailDescription.clientWidth + 1
          : null,
        actionBar: rect(actionBar),
        mobileNav: rect(mobileNav),
      };
    },
    { width, view },
  );
}

// 四宽度截图与基础测量。
for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of views) {
    await openView(view);
    await fullShot(`${shots}/${width}-${view}.png`);
    if (view === 'list' && (width === 390 || width === 1440)) {
      await page.screenshot({ path: `${shots}/${width}-list-viewport.png` });
    }
    if (width <= 390) {
      await page.screenshot({
        path: `${shots}/${width}-${view}-viewport.png`,
      });
    }
    results.push(await measure(width, view));
  }
}

// 加载状态。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.getByText('正在加载工单').waitFor({ timeout: 3000 });
const loading = await measure(390, 'list-loading');
await page.screenshot({ path: `${shots}/390-loading.png` });

// 请求失败与重试。
await waitReady();
await page.getByRole('button', { name: '演示请求失败' }).click();
await page.getByText('工单加载失败').waitFor({ timeout: 3000 });
const loadFailure = await page.evaluate(() => ({
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  alert: document.querySelector('[role="alert"]')?.textContent?.trim(),
}));
await page.screenshot({ path: `${shots}/390-load-failed.png` });
await page.getByRole('button', { name: '重试' }).click();
await waitReady();
const retryRecovered = (await page.locator('.ticket-row').count()) === 5;

// 无结果。
await page.locator('[data-testid="ticket-search"]').fill('不存在的工单关键字');
await page.getByText('没有符合条件的工单').waitFor();
const emptyState = await page.evaluate(() => ({
  text: document.querySelector('.empty-state')?.textContent?.trim(),
  rows: [...document.querySelectorAll('.ticket-row')].filter(
    (element) => element.getBoundingClientRect().height > 0,
  ).length,
}));
await page.screenshot({ path: `${shots}/390-empty.png` });

// 搜索、状态筛选与分页。
await page.locator('[data-testid="ticket-search"]').fill('');
await page.waitForTimeout(80);
const pageState = await page.evaluate(() => ({
  rows: document.querySelectorAll('.ticket-row').length,
  footer: document.querySelector('.list-footer')?.textContent?.trim(),
}));
await page.getByRole('button', { name: '下一页' }).click();
await page.waitForTimeout(80);
const nextPageState = await page.evaluate(() => ({
  rows: document.querySelectorAll('.ticket-row').length,
  footer: document.querySelector('.list-footer')?.textContent?.trim(),
  firstTitle: document.querySelector('.ticket-row__title')?.textContent?.trim(),
}));
await page.locator('[data-testid="ticket-search"]').fill('TCK-0018');
await page.waitForTimeout(120);
const searchState = await page.evaluate(() => ({
  rows: document.querySelectorAll('.ticket-row').length,
  footer: document.querySelector('.list-footer')?.textContent?.trim(),
  url: location.href,
}));
const searchTitle = await page
  .locator('.ticket-row__title')
  .first()
  .textContent();
await page.locator('[data-testid="ticket-search"]').fill('');
await page.locator('[data-testid="ticket-status-filter"]').selectOption('resolved');
await page.waitForTimeout(120);
const statusState = await page.evaluate(() => ({
  rows: document.querySelectorAll('.ticket-row').length,
  footer: document.querySelector('.list-footer')?.textContent?.trim(),
  tags: [...document.querySelectorAll('.ticket-row .ui-tag')].map((element) =>
    element.textContent?.trim(),
  ),
}));

// 长标题、连续英文和 1000 字描述。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?q=TCK-0018`);
await waitReady();
const listLongTitle = await page.evaluate(() => {
  const button = document.querySelector('.ticket-row__title');
  return {
    text: button?.textContent?.trim(),
    length: button ? Array.from(button.textContent.trim()).length : null,
    clipped: button ? button.scrollHeight > button.clientHeight + 1 : null,
    titleAttrLength: button?.getAttribute('title')?.length ?? null,
  };
});
await page.locator('.ticket-row__title').first().click();
await page.locator('.detail__title').waitFor();
const longDetail390 = await measure(390, 'detail-0018');
const longDetailUrl = page.url();
await fullShot(`${shots}/390-detail-long.png`);
await page.reload();
await page.locator('.detail__title').waitFor();
const reloadKeptDetail = await page.evaluate(() => ({
  url: location.href,
  titleLength: Array.from(
    document.querySelector('.detail__title')?.textContent?.trim() ?? '',
  ).length,
}));

await page.setViewportSize({ width: 1440, height: 900 });
await fullShot(`${shots}/1440-detail-long.png`);

await page.goto(`${base}?view=detail&id=TCK-0019`);
await page.locator('.detail__title').waitFor();
const englishDetail = await measure(1440, 'detail-0019');
await fullShot(`${shots}/1440-detail-english.png`);

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?view=detail&id=TCK-0020`);
await page.locator('.detail__title').waitFor();
const longDescription390 = await measure(390, 'detail-0020');
await fullShot(`${shots}/390-detail-1000.png`);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(100);
await page.screenshot({ path: `${shots}/390-detail-1000-bottom.png` });
await page.setViewportSize({ width: 1440, height: 900 });
const longDescription1440 = await measure(1440, 'detail-0020');
await fullShot(`${shots}/1440-detail-1000.png`);

// 排序变化后仍按工单编号打开。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?view=detail&id=TCK-0018&sort=id_asc&size=10`);
await page.locator('.detail__title').waitFor();
const deepLinkSorted = await page.evaluate(() => ({
  url: location.href,
  titleLength: Array.from(
    document.querySelector('.detail__title')?.textContent?.trim() ?? '',
  ).length,
  hasId: location.search.includes('id=TCK-0018'),
}));
await page.getByRole('button', { name: '返回列表' }).first().click();
await waitReady();
await page.locator('[data-testid="ticket-sort"]').selectOption('id_asc');
await page.locator('[data-testid="ticket-search"]').fill('TCK-0018');
await page.waitForTimeout(150);
const sortedList = await page.evaluate(() => ({
  rowId: document.querySelector('.ticket-row')?.getAttribute('data-ticket-id'),
  url: location.href,
}));
await page.locator('.ticket-row__title').first().click();
await page.locator('.detail__title').waitFor();
const sortedDetailId = await page.evaluate(() =>
  document.querySelector('.detail__title')?.textContent?.includes('窄屏'),
);

// 手机底部操作条与表单反馈。
await page.goto(`${base}?view=detail&id=TCK-0020`);
await page.locator('.detail__title').waitFor();
const mobileActions = await page.evaluate(() => {
  const bar = document.querySelector('.action-bar');
  const nav = document.querySelector('.mobile-nav');
  const buttons = [...document.querySelectorAll('.action-bar button')];
  const barRect = bar.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  return {
    bar: {
      top: Math.round(barRect.top),
      bottom: Math.round(barRect.bottom),
      left: Math.round(barRect.left),
      right: Math.round(barRect.right),
    },
    navTop: Math.round(navRect.top),
    buttons: buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        text: button.textContent?.trim(),
        top: Math.round(rect.top),
        bottom: Math.round(rect.bottom),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
      };
    }),
    withinViewport: buttons.every((button) => {
      const rect = button.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.right <= innerWidth + 1 &&
        rect.bottom <= innerHeight + 1
      );
    }),
    noOverlap: Math.abs(barRect.bottom - navRect.top) <= 1,
  };
});
await page.screenshot({ path: `${shots}/390-detail-actions.png` });

await page.goto(`${base}?view=detail`);
await page.getByText('缺少工单编号').waitFor();
const missingId = await page.evaluate(() => ({
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  text: document.querySelector('.state-panel')?.textContent?.trim(),
}));
await page.screenshot({ path: `${shots}/390-detail-missing-id.png` });

await page.goto(`${base}?view=detail&id=TCK-9999`);
await page.getByText('未找到工单 TCK-9999').waitFor();
const missingTicket = await page.evaluate(() => ({
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  text: document.querySelector('.state-panel')?.textContent?.trim(),
}));
await page.screenshot({ path: `${shots}/390-detail-not-found.png` });

await page.goto(`${base}?view=form`);
await page.locator('[data-testid="ticket-submit"]').waitFor();
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(120);
const formEmpty = await page.evaluate(() => {
  const field = document.querySelector('#ticket-title-input')?.closest('.ui-field');
  const input = document.querySelector('#ticket-title-input');
  const error = document.querySelector('#ticket-title-input-error');
  return {
    titleInvalid: input?.getAttribute('aria-invalid'),
    describedby: input?.getAttribute('aria-describedby'),
    errors: [...document.querySelectorAll('.ui-error')]
      .filter((element) => element.getBoundingClientRect().height > 0)
      .map((element) => element.textContent?.trim()),
    errorInSameField: Boolean(field && error && field.contains(error)),
    errorBelowInput: Boolean(
      input &&
        error &&
        error.getBoundingClientRect().top >=
          input.getBoundingClientRect().bottom - 1,
    ),
  };
});
await page.screenshot({ path: `${shots}/390-form-errors.png` });
await fullShot(`${shots}/390-form-errors-full.png`);

await page.locator('[data-testid="ticket-title-input"]').fill('标题'.repeat(31));
await page
  .locator('[data-testid="ticket-description-input"]')
  .fill('用于检查标题超长时的字段反馈。');
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(120);
const formTooLong = await page.evaluate(() => ({
  titleError: document
    .querySelector('#ticket-title-input-error')
    ?.textContent?.trim(),
  descriptionError: document
    .querySelector('#ticket-description-input-error')
    ?.textContent?.trim(),
}));

await page
  .locator('[data-testid="ticket-title-input"]')
  .fill('提交失败后保留输入');
await page.locator('.demo-toggle input').check();
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(900);
const formFailed = await page.evaluate(() => ({
  url: location.href,
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  titleValue: document.querySelector('#ticket-title-input')?.value,
  descriptionValue: document.querySelector('#ticket-description-input')?.value,
  alert: [...document.querySelectorAll('[role="alert"]')]
    .map((element) => element.textContent?.trim())
    .filter(Boolean),
  submitDisabled: document
    .querySelector('[data-testid="ticket-submit"]')
    ?.hasAttribute('disabled'),
}));
await fullShot(`${shots}/390-form-submit-failed.png`);
await page.screenshot({
  path: `${shots}/390-form-submit-failed-viewport.png`,
});

await page.locator('.demo-toggle input').uncheck();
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
await fullShot(`${shots}/390-form-submitting.png`);
await page.waitForTimeout(900);
const formSuccess = await page.evaluate(() => ({
  url: location.href,
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  notice: document.querySelector('[role="status"]')?.textContent?.trim(),
  title: document.querySelector('.detail__title')?.textContent?.trim(),
}));
await fullShot(`${shots}/390-form-success-detail.png`);

// 键盘与弹窗。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base);
await waitReady();
for (let index = 0; index < 4; index += 1) await page.keyboard.press('Tab');
const keyboardFocus = await page.evaluate(() => {
  const element = document.activeElement;
  const style = getComputedStyle(element);
  return {
    tag: element?.tagName,
    text: (element?.textContent ?? '').trim().slice(0, 20),
    outlineWidth: style.outlineWidth,
    outlineStyle: style.outlineStyle,
  };
});
await page.locator('.ticket-row__title').first().focus();
await page.keyboard.press('Enter');
await page.locator('.detail__title').waitFor();
const keyboardOpened = page.url().includes('view=detail');

await page.goto(`${base}?view=components`);
await page.waitForTimeout(120);
const dialogTrigger = page.getByRole('button', { name: '打开确认弹窗' });
await dialogTrigger.click();
const dialogOpen = await page.evaluate(
  () => document.querySelector('dialog')?.open ?? false,
);
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
const dialogClosed = await page.evaluate(
  () => !(document.querySelector('dialog')?.open ?? false),
);
const focusReturned = await page.evaluate(() =>
  (document.activeElement?.textContent ?? '').includes('打开确认弹窗'),
);

// 200% 缩放等效宽度。
const zoomPage = await browser.newPage({ viewport: { width: 720, height: 900 } });
await zoomPage.goto(base);
await zoomPage.locator('.ticket-row').first().waitFor();
const zoomList = await zoomPage.evaluate(() => ({
  innerWidth: innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
  newTicketVisible: Boolean(
    document.querySelector('[data-testid="new-ticket"]')?.getBoundingClientRect()
      .width,
  ),
}));
await zoomPage.locator('[data-nav="mobile-form"]').click();
const zoomForm = await zoomPage.evaluate(() => {
  const button = document.querySelector('[data-testid="ticket-submit"]');
  const rect = button?.getBoundingClientRect();
  return {
    submitVisible: Boolean(rect?.width),
    inViewport: rect
      ? rect.top >= 0 && rect.bottom <= innerHeight + 1
      : false,
  };
});
await zoomPage.goto(`${base}?view=detail&id=TCK-0020`);
await zoomPage.locator('.detail__title').waitFor();
const zoomDetail = await zoomPage.evaluate(() => {
  const buttons = [...document.querySelectorAll('.action-bar button')];
  return {
    actionButtons: buttons.length,
    withinViewport: buttons.every((button) => {
      const rect = button.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.right <= innerWidth + 1 &&
        rect.bottom <= innerHeight + 1
      );
    }),
  };
});
await fullShot(`${shots}/720-detail-200percent.png`, zoomPage);

const report = {
  checkedAt: new Date().toISOString(),
  viewportResults: results,
  loading,
  loadFailure,
  retryRecovered,
  emptyState,
  listFilters: {
    firstPage: pageState,
    secondPage: nextPageState,
    search: searchState,
    searchTitle,
    status: statusState,
  },
  longContent: {
    listLongTitle,
    longDetail390,
    longDetailUrl,
    reloadKeptDetail,
    englishDetail,
    longDescription390,
    longDescription1440,
  },
  sorting: { deepLinkSorted, sortedList, sortedDetailId },
  mobileActions,
  missingStates: { missingId, missingTicket },
  form: { formEmpty, formTooLong, formFailed, formBusy, formSuccess },
  keyboardFocus,
  keyboardOpened,
  dialog: { dialogOpen, dialogClosed, focusReturned },
  zoom200: { width: 720, list: zoomList, form: zoomForm, detail: zoomDetail },
};

await fs.writeFile(
  `${logDir}/ui-validation.json`,
  JSON.stringify(report, null, 2),
  'utf8',
);

const lines = [`检查时间：${report.checkedAt}`];
for (const item of results) {
  lines.push(
    `${item.width}px ${item.view}: h1=${item.h1} 横向溢出=${item.scrollWidth - item.innerWidth} ` +
      `最小按钮高度=${item.minButtonHeight} 小按钮=${item.smallButtons.length} ` +
      `列表行=${item.rowCount} 详情标题长度=${item.titleLength ?? '-'} ` +
      `详情描述长度=${item.descriptionLength ?? '-'} 标题溢出=${item.titleOverflow ?? '-'} ` +
      `描述溢出=${item.descriptionOverflow ?? '-'}`,
  );
}
lines.push(
  `加载态：${loading.h1}，失败态：${JSON.stringify(loadFailure)}，重试恢复=${retryRecovered}`,
);
lines.push(`空态：${JSON.stringify(emptyState)}`);
lines.push(`筛选与分页：${JSON.stringify(report.listFilters)}`);
lines.push(`长内容：${JSON.stringify(report.longContent)}`);
lines.push(`排序定位：${JSON.stringify(report.sorting)}`);
lines.push(`手机底部操作：${JSON.stringify(mobileActions)}`);
lines.push(`缺失状态：${JSON.stringify(report.missingStates)}`);
lines.push(`表单：${JSON.stringify(report.form)}`);
lines.push(`键盘：${JSON.stringify(keyboardFocus)}，Enter 打开详情=${keyboardOpened}`);
lines.push(`弹窗：${JSON.stringify(report.dialog)}`);
lines.push(`200% 等效宽度：${JSON.stringify(report.zoom200)}`);
await fs.writeFile(`${logDir}/ui-validation.txt`, lines.join('\n'), 'utf8');
console.log(lines.join('\n'));

await browser.close();
