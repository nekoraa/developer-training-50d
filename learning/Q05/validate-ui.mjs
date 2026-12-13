import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = 'http://127.0.0.1:4780/vue.html';
const widths = [320, 390, 768, 1440];
const views = ['list', 'form', 'detail', 'components'];
const shots = 'learning/Q05/screenshots/after';
const logDir = 'learning/Q05/logs';

await fs.mkdir(shots, { recursive: true });
await fs.mkdir(logDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const results = [];

async function ready() {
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
  if (view === 'list') {
    await page.goto(base);
    await ready();
    return;
  }
  const desktop = page.locator(`[data-nav="${view}"]`).first();
  const mobile = page.locator(`[data-nav="mobile-${view}"]`).first();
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
        const style = getComputedStyle(button);
        return {
          text: (button.textContent ?? '').trim().slice(0, 16),
          height: Math.round(rect.height),
          radius: style.borderRadius,
        };
      });
      const heading = [...document.querySelectorAll('h1')].find(visible);
      const rows = [...document.querySelectorAll('.ticket-row')].filter(visible);
      const detailTitle = document.querySelector('.detail__title');
      const detailDescription = document.querySelector('.detail__description');
      const sampleNote = document.querySelector('.sample-note');
      return {
        width,
        view,
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        h1: heading?.textContent?.trim() ?? null,
        minButtonHeight: targets.length
          ? Math.min(...targets.map((item) => item.height))
          : null,
        radii: [...new Set(targets.map((item) => item.radius))].sort(),
        smallButtons: targets.filter((item) => item.height < 44),
        rowCount: rows.length,
        rowButtons: rows.reduce(
          (sum, row) => sum + row.querySelectorAll('button').length,
          0,
        ),
        tabbableRowButtons: rows.reduce(
          (sum, row) =>
            sum +
            [...row.querySelectorAll('button')].filter(
              (button) => button.tabIndex >= 0,
            ).length,
          0,
        ),
        sampleNote: sampleNote?.textContent?.trim() ?? null,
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
      };
    },
    { width, view },
  );
}

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  for (const view of views) {
    await openView(view);
    await fullShot(`${shots}/${width}-${view}.png`);
    if (width <= 390) {
      await page.screenshot({ path: `${shots}/${width}-${view}-viewport.png` });
    }
    results.push(await measure(width, view));
  }
}

// 详情直接打开时的样例说明。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?view=detail&id=TCK-0018`);
await page.locator('.detail__title').waitFor();
const directDetail = await page.evaluate(() => ({
  hasSampleText: document.body.innerText.includes('样例数据'),
  note: document.querySelector('.sample-note')?.textContent?.trim(),
  titleLength: Array.from(
    document.querySelector('.detail__title')?.textContent?.trim() ?? '',
  ).length,
}));
await page.screenshot({ path: `${shots}/390-detail-direct.png` });

// 加载失败的恢复路径。
await page.goto(base);
await ready();
await page.getByRole('button', { name: '演示请求失败' }).click();
await page.getByText('工单加载失败').waitFor();
const loadFailure = await page.evaluate(() => ({
  text: document.querySelector('.state-panel')?.textContent?.trim(),
  actions: [...document.querySelectorAll('.state-panel button')].map(
    (button) => button.textContent?.trim(),
  ),
  rows: document.querySelectorAll('.ticket-row').length,
}));
await page.screenshot({ path: `${shots}/390-load-failed.png` });
await page.getByRole('button', { name: '重试' }).click();
await ready();
const loadRecovered = await page.evaluate(() => ({
  heading: [...document.querySelectorAll('h1')]
    .find((element) => element.getBoundingClientRect().height > 0)
    ?.textContent?.trim(),
  rows: document.querySelectorAll('.ticket-row').length,
}));

// 320 px 无结果与分页。
await page.setViewportSize({ width: 320, height: 700 });
await page.goto(base);
await ready();
await page.locator('[data-testid="ticket-search"]').fill('没有这条工单');
await page.getByText('没有符合条件的工单').waitFor();
const empty320 = await page.evaluate(() => {
  const quick = [...document.querySelectorAll('.page-heading__actions button')].find(
    (button) => button.textContent?.trim() === '清除筛选',
  );
  const quickRect = quick?.getBoundingClientRect();
  const emptyButton = document.querySelector('.empty-state button');
  return {
    quickClear: quickRect
      ? {
          top: Math.round(quickRect.top),
          bottom: Math.round(quickRect.bottom),
          visible: quickRect.top >= 0 && quickRect.bottom <= innerHeight,
        }
      : null,
    emptyButtonTop: emptyButton
      ? Math.round(emptyButton.getBoundingClientRect().top)
      : null,
    viewport: innerHeight,
  };
});
await page.screenshot({ path: `${shots}/320-empty.png` });

await page.goto(base);
await ready();
await page.locator('.list-footer').scrollIntoViewIfNeeded();
const pagination320 = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('.pagination button')];
  return {
    footerHeight: Math.round(
      document.querySelector('.list-footer')?.getBoundingClientRect().height ?? 0,
    ),
    paginationHeight: Math.round(
      document.querySelector('.pagination')?.getBoundingClientRect().height ?? 0,
    ),
    buttonRows: new Set(
      buttons.map((button) => Math.round(button.getBoundingClientRect().top)),
    ).size,
    labels: buttons.map((button) => button.textContent?.trim()),
  };
});
await page.screenshot({ path: `${shots}/320-pagination.png` });

// 键盘：每行只有一个可 Tab 的入口。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base);
await ready();
const keyboard = await page.evaluate(() => {
  const rows = [...document.querySelectorAll('.ticket-row')];
  return {
    rowCount: rows.length,
    buttonsPerRow: rows.map((row) => row.querySelectorAll('button').length),
    tabbablePerRow: rows.map(
      (row) =>
        [...row.querySelectorAll('button')].filter(
          (button) => button.tabIndex >= 0,
        ).length,
    ),
  };
});
const sequence = [];
for (let index = 0; index < 10; index += 1) {
  await page.keyboard.press('Tab');
  sequence.push(
    await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      text: (document.activeElement?.textContent ?? '').trim().slice(0, 18),
      outline: getComputedStyle(document.activeElement).outlineWidth,
    })),
  );
}
await page.locator('.ticket-row__title').first().focus();
await page.keyboard.press('Enter');
await page.locator('.detail__title').waitFor();
const keyboardOpen = page.url().includes('view=detail');

// 表单校验、提交中、失败与成功。
await page.goto(`${base}?view=form`);
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(120);
const formEmpty = await page.evaluate(() => ({
  titleInvalid: document
    .querySelector('#ticket-title-input')
    ?.getAttribute('aria-invalid'),
  errors: [...document.querySelectorAll('.ui-error')]
    .filter((element) => element.getBoundingClientRect().height > 0)
    .map((element) => element.textContent?.trim()),
  inField: Boolean(
    document
      .querySelector('#ticket-title-input-error')
      ?.closest('.ui-field')
      ?.contains(document.querySelector('#ticket-title-input')),
  ),
}));
await page.screenshot({ path: `${shots}/390-form-errors.png` });

await page.locator('[data-testid="ticket-title-input"]').fill('标题'.repeat(31));
await page
  .locator('[data-testid="ticket-description-input"]')
  .fill('检查标题超长时的反馈。');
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

await page.locator('[data-testid="ticket-title-input"]').fill('验收提交失败');
await page.locator('.demo-toggle input').check();
await page.locator('[data-testid="ticket-submit"]').click();
await page.waitForTimeout(900);
const formFailed = await page.evaluate(() => ({
  url: location.href,
  titleValue: document.querySelector('#ticket-title-input')?.value,
  descriptionValue: document.querySelector('#ticket-description-input')?.value,
  alert: [...document.querySelectorAll('[role="alert"]')]
    .map((element) => element.textContent?.trim())
    .filter(Boolean),
  disabled: document
    .querySelector('[data-testid="ticket-submit"]')
    ?.hasAttribute('disabled'),
}));
await page.screenshot({ path: `${shots}/390-form-submit-failed.png` });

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
await page.screenshot({ path: `${shots}/390-form-submitting.png` });
await page.waitForTimeout(900);
const formSuccess = await page.evaluate(() => ({
  url: location.href,
  notice: document.querySelector('[role="status"]')?.textContent?.trim(),
  title: document.querySelector('.detail__title')?.textContent?.trim(),
}));
await page.screenshot({ path: `${shots}/390-form-success.png` });

// 手机底部操作条。
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}?view=detail&id=TCK-0020`);
await page.locator('.detail__title').waitFor();
const mobileActions = await page.evaluate(() => {
  const bar = document.querySelector('.action-bar');
  const nav = document.querySelector('.mobile-nav');
  const buttons = [...document.querySelectorAll('.action-bar button')];
  const barRect = bar.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  return {
    barTop: Math.round(barRect.top),
    barBottom: Math.round(barRect.bottom),
    navTop: Math.round(navRect.top),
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
await page.screenshot({ path: `${shots}/390-detail-bottom-actions.png` });
await page.evaluate(() =>
  window.scrollTo(0, document.body.scrollHeight),
);
await page.waitForTimeout(100);
await page.screenshot({ path: `${shots}/390-detail-1000-bottom.png` });

// 弹窗与 200% 等效宽度。
await page.goto(`${base}?view=components`);
await page.getByRole('button', { name: '打开确认弹窗' }).click();
const dialogOpen = await page.evaluate(
  () => document.querySelector('dialog')?.open ?? false,
);
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
const dialog = {
  dialogOpen,
  closed: await page.evaluate(
    () => !(document.querySelector('dialog')?.open ?? false),
  ),
  focusReturned: await page.evaluate(() =>
    (document.activeElement?.textContent ?? '').includes('打开确认弹窗'),
  ),
};

const zoomPage = await browser.newPage({ viewport: { width: 720, height: 900 } });
await zoomPage.goto(base);
await zoomPage.locator('.ticket-row').first().waitFor();
const zoomList = await zoomPage.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth,
  newTicketVisible: Boolean(
    document.querySelector('[data-testid="new-ticket"]')?.getBoundingClientRect()
      .width,
  ),
}));
await zoomPage.locator('[data-nav="mobile-form"]').click();
const zoomForm = await zoomPage.evaluate(() => {
  const rect = document
    .querySelector('[data-testid="ticket-submit"]')
    ?.getBoundingClientRect();
  return {
    visible: Boolean(rect?.width),
    inViewport: rect ? rect.top >= 0 && rect.bottom <= innerHeight + 1 : false,
  };
});
await zoomPage.goto(`${base}?view=detail&id=TCK-0020`);
await zoomPage.locator('.detail__title').waitFor();
const zoomDetail = await zoomPage.evaluate(() => {
  const buttons = [...document.querySelectorAll('.action-bar button')];
  return {
    count: buttons.length,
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
  directDetail,
  loadFailure,
  loadRecovered,
  empty320,
  pagination320,
  keyboard: { ...keyboard, sequence, keyboardOpen },
  form: { formEmpty, formTooLong, formFailed, formBusy, formSuccess },
  mobileActions,
  dialog,
  zoom200: { width: 720, list: zoomList, form: zoomForm, detail: zoomDetail },
};

await fs.writeFile(
  `${logDir}/ui-regression.json`,
  JSON.stringify(report, null, 2),
  'utf8',
);

const lines = [`检查时间：${report.checkedAt}`];
for (const item of results) {
  lines.push(
    `${item.width}px ${item.view}: h1=${item.h1} 横向溢出=${item.scrollWidth - item.innerWidth} ` +
      `最小按钮高度=${item.minButtonHeight} 圆角=${item.radii.join('/')} ` +
      `小按钮=${item.smallButtons.length} 行内按钮=${item.rowButtons} 可Tab=${item.tabbableRowButtons} ` +
      `样例说明=${item.sampleNote ? '有' : '-'} 标题长度=${item.titleLength ?? '-'} ` +
      `描述长度=${item.descriptionLength ?? '-'}`,
  );
}
lines.push(`详情直开：${JSON.stringify(directDetail)}`);
lines.push(`加载失败：${JSON.stringify(loadFailure)}；重试后 ${JSON.stringify(loadRecovered)}`);
lines.push(`320 无结果：${JSON.stringify(empty320)}`);
lines.push(`320 分页：${JSON.stringify(pagination320)}`);
lines.push(`键盘：${JSON.stringify(keyboard)}；顺序 ${JSON.stringify(sequence)}；Enter=${keyboardOpen}`);
lines.push(`表单：${JSON.stringify(report.form)}`);
lines.push(`手机操作条：${JSON.stringify(mobileActions)}`);
lines.push(`弹窗：${JSON.stringify(dialog)}`);
lines.push(`200% 等效宽度：${JSON.stringify(report.zoom200)}`);
await fs.writeFile(`${logDir}/ui-regression.txt`, lines.join('\n'), 'utf8');
console.log(lines.join('\n'));

await browser.close();
