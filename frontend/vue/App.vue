<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { toCard } from '../../exercises/Q04.ts';
import BaseButton from './components/BaseButton.vue';
import BaseField from './components/BaseField.vue';
import BaseInput from './components/BaseInput.vue';
import BaseSelect from './components/BaseSelect.vue';
import BaseTextarea from './components/BaseTextarea.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import StatusTag from './components/StatusTag.vue';
import TicketListRow from './components/TicketListRow.vue';
import {
  ACTOR_NAMES,
  CATEGORY_LABELS,
  SAMPLE_TICKETS,
  type TicketCategory,
  type WorkTicket,
} from './data/sampleTickets.ts';

type View = 'list' | 'form' | 'detail' | 'components';
type LoadState = 'loading' | 'ready' | 'error';
type SubmitState = 'idle' | 'submitting' | 'success' | 'error';
type StatusFilter = 'all' | 'open' | 'in_progress' | 'resolved';
type SortKey = 'updated_desc' | 'id_asc';

const PAGE_SIZE_OPTIONS = [
  { value: '5', label: '5 条' },
  { value: '10', label: '10 条' },
  { value: '20', label: '20 条' },
];

const view = ref<View>('list');
const loadState = ref<LoadState>('loading');
const submitState = ref<SubmitState>('idle');

const tickets = ref<WorkTicket[]>([]);
const selectedId = ref('');
const detailNotice = ref('');

const search = ref('');
const statusFilter = ref<StatusFilter>('all');
const sortKey = ref<SortKey>('updated_desc');
const page = ref(1);
const pageSize = ref('5');

const form = reactive({
  title: '',
  category: 'support' as TicketCategory,
  description: '',
});
const touched = reactive({ title: false, description: false });
const attempted = ref(false);
const simulateSubmitFailure = ref(false);
const submitError = ref('');

const confirmOpen = ref(false);
const mainRef = ref<HTMLElement | null>(null);
const applyingRoute = ref(false);
const failNextLoad = ref(false);

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'open', label: '待处理' },
  { value: 'in_progress', label: '处理中' },
  { value: 'resolved', label: '已解决' },
];

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'updated_desc', label: '最近更新' },
  { value: 'id_asc', label: '编号升序' },
];

const categoryOptions = [
  { value: 'support', label: '技术支持' },
  { value: 'billing', label: '账务' },
  { value: 'other', label: '其他' },
];

const navItems: { view: View; label: string; shortLabel: string }[] = [
  { view: 'list', label: '工单列表', shortLabel: '列表' },
  { view: 'form', label: '新建工单', shortLabel: '新建' },
  { view: 'components', label: '控件参考', shortLabel: '控件' },
];

const pageSizeNumber = computed(() => Number(pageSize.value));
const selectedTicket = computed(
  () => tickets.value.find((ticket) => ticket.id === selectedId.value) ?? null,
);
const selectedCard = computed(() =>
  selectedTicket.value ? toCard(selectedTicket.value) : null,
);
const sampleTicket = computed(
  () =>
    tickets.value.find((ticket) => ticket.id === 'TCK-0020') ??
    tickets.value[0] ??
    null,
);

const filteredTickets = computed(() => {
  const keyword = search.value.trim().toLowerCase();
  const matches = tickets.value.filter((ticket) => {
    const matchesText =
      keyword.length === 0 ||
      `${ticket.id} ${ticket.title}`.toLowerCase().includes(keyword);
    const matchesStatus =
      statusFilter.value === 'all' || ticket.status === statusFilter.value;
    return matchesText && matchesStatus;
  });
  return [...matches].sort((left, right) => {
    if (sortKey.value === 'id_asc') return left.id.localeCompare(right.id);
    return (
      right.updatedAt.localeCompare(left.updatedAt) ||
      right.id.localeCompare(left.id)
    );
  });
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredTickets.value.length / pageSizeNumber.value)),
);
const pagedTickets = computed(() => {
  const current = Math.min(page.value, totalPages.value);
  const start = (current - 1) * pageSizeNumber.value;
  return filteredTickets.value.slice(start, start + pageSizeNumber.value);
});

const titleError = computed(() => {
  if (!attempted.value && !touched.title) return '';
  const length = charCount(form.title.trim());
  if (length === 0) return '请输入标题。';
  if (length > 60) return '标题最多 60 个字符。';
  return '';
});
const descriptionError = computed(() => {
  if (!attempted.value && !touched.description) return '';
  const length = charCount(form.description.trim());
  if (length === 0) return '请输入问题描述。';
  if (length > 1000) return '描述最多 1000 个字符。';
  return '';
});

function charCount(value: string) {
  return [...value].length;
}

function cardOf(ticket: WorkTicket) {
  return toCard(ticket);
}

function assigneeName(ticket: WorkTicket) {
  return ticket.assigneeId
    ? (ACTOR_NAMES[ticket.assigneeId] ?? '未分配')
    : '未分配';
}

function ownerName(ticket: WorkTicket) {
  return ticket.ownerId ? (ACTOR_NAMES[ticket.ownerId] ?? '未知') : '未知';
}

function formatTime(value: string) {
  return value.slice(5, 16).replace('T', ' ');
}

function formatDate(value: string) {
  return value.slice(0, 16).replace('T', ' ');
}

function readRoute() {
  applyingRoute.value = true;
  const params = new URLSearchParams(window.location.search);
  const nextView = params.get('view');
  view.value =
    nextView === 'form' || nextView === 'detail' || nextView === 'components'
      ? nextView
      : 'list';
  selectedId.value = params.get('id') ?? '';
  search.value = params.get('q') ?? '';
  const nextStatus = params.get('status');
  statusFilter.value =
    nextStatus === 'open' ||
    nextStatus === 'in_progress' ||
    nextStatus === 'resolved'
      ? nextStatus
      : 'all';
  sortKey.value = params.get('sort') === 'id_asc' ? 'id_asc' : 'updated_desc';
  const nextPage = Number(params.get('page'));
  page.value =
    Number.isInteger(nextPage) && nextPage >= 1 && nextPage <= 100000
      ? nextPage
      : 1;
  const nextSize = params.get('size');
  pageSize.value = ['5', '10', '20'].includes(nextSize ?? '')
    ? String(nextSize)
    : '5';
  void nextTick(() => {
    applyingRoute.value = false;
  });
}

function writeRoute(mode: 'push' | 'replace') {
  const params = new URLSearchParams();
  if (view.value !== 'list') params.set('view', view.value);
  if (view.value === 'detail' && selectedId.value)
    params.set('id', selectedId.value);
  if (search.value.trim()) params.set('q', search.value.trim());
  if (statusFilter.value !== 'all') params.set('status', statusFilter.value);
  if (sortKey.value !== 'updated_desc') params.set('sort', sortKey.value);
  if (page.value > 1) params.set('page', String(page.value));
  if (pageSize.value !== '5') params.set('size', pageSize.value);
  const query = params.toString();
  const url = window.location.pathname + (query ? `?${query}` : '');
  window.history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', url);
}

function focusMain() {
  void nextTick(() => mainRef.value?.focus());
}

function go(next: View) {
  view.value = next;
  writeRoute('push');
  focusMain();
}

function openTicket(id: string) {
  selectedId.value = id;
  view.value = 'detail';
  detailNotice.value = '';
  writeRoute('push');
  focusMain();
}

function goPage(next: number) {
  page.value = Math.min(Math.max(1, next), totalPages.value);
  writeRoute('replace');
}

function clearFilters() {
  search.value = '';
  statusFilter.value = 'all';
  sortKey.value = 'updated_desc';
  page.value = 1;
  writeRoute('replace');
}

async function loadTickets() {
  loadState.value = 'loading';
  await new Promise((resolve) => window.setTimeout(resolve, 420));
  if (failNextLoad.value) {
    failNextLoad.value = false;
    tickets.value = [];
    loadState.value = 'error';
    return;
  }
  tickets.value = SAMPLE_TICKETS.map((ticket) => ({ ...ticket }));
  loadState.value = 'ready';
}

async function reloadTickets() {
  failNextLoad.value = false;
  await loadTickets();
}

async function demoLoadFailure() {
  failNextLoad.value = true;
  await loadTickets();
}

function resetForm() {
  form.title = '';
  form.category = 'support';
  form.description = '';
  touched.title = false;
  touched.description = false;
  attempted.value = false;
  submitError.value = '';
  submitState.value = 'idle';
}

async function submitForm() {
  if (submitState.value === 'submitting') return;
  attempted.value = true;
  submitError.value = '';
  if (titleError.value || descriptionError.value) {
    submitError.value = '请修正标出的字段后再提交。';
    await nextTick();
    const target = titleError.value
      ? document.getElementById('ticket-title-input')
      : document.getElementById('ticket-description-input');
    target?.focus();
    return;
  }

  submitState.value = 'submitting';
  await new Promise((resolve) => window.setTimeout(resolve, 650));
  if (simulateSubmitFailure.value) {
    submitState.value = 'error';
    submitError.value =
      '提交失败，请检查网络后重试。已填写的内容仍然保留。';
    return;
  }
  const nextNumber =
    tickets.value.reduce(
      (max, ticket) => Math.max(max, Number(ticket.id.slice(4)) || 0),
      0,
    ) + 1;
  const now = new Date().toISOString();
  const created: WorkTicket = {
    id: `TCK-${String(nextNumber).padStart(4, '0')}`,
    title: form.title.trim(),
    status: 'open',
    category: form.category,
    priority: 'normal',
    ownerId: 'user-01',
    assigneeId: null,
    createdAt: now,
    updatedAt: now,
    version: 1,
    archived: false,
    description: form.description.trim(),
  };
  tickets.value = [created, ...tickets.value];
  detailNotice.value = `工单 ${created.id} 已创建（样例数据，刷新后恢复）。`;
  submitState.value = 'success';
  resetForm();
  selectedId.value = created.id;
  view.value = 'detail';
  writeRoute('push');
  focusMain();
}

function setPageSize(value: string) {
  pageSize.value = value;
}

watch([search, statusFilter, sortKey, pageSize], () => {
  if (applyingRoute.value || loadState.value !== 'ready') return;
  page.value = 1;
  writeRoute('replace');
});

watch(totalPages, (value) => {
  if (page.value > value) {
    page.value = value;
    if (!applyingRoute.value) writeRoute('replace');
  }
});

onMounted(() => {
  readRoute();
  window.addEventListener('popstate', readRoute);
  void loadTickets();
});
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <button type="button" class="brand" data-nav="list" @click="go('list')">
        <span class="brand__mark" aria-hidden="true">协</span>
        <span>协作工单</span>
      </button>
      <nav class="side-nav" aria-label="主导航">
        <button
          v-for="item in navItems"
          :key="item.view"
          type="button"
          class="side-nav__item"
          :data-nav="item.view"
          :aria-current="view === item.view ? 'page' : undefined"
          @click="go(item.view)"
        >
          {{ item.label }}
        </button>
      </nav>
      <p class="side-note">课程原型<br />样例数据，不连接教学接口</p>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <span class="topbar__title">工作台</span>
        <span class="topbar__role">教学角色：用户</span>
      </header>

      <main
        ref="mainRef"
        class="content"
        :class="{ 'content--with-actions': view === 'form' || view === 'detail' }"
        tabindex="-1"
      >
        <section
          v-if="loadState === 'loading'"
          class="ui-panel state-panel"
          role="status"
          aria-live="polite"
        >
          <span class="loading-spinner" aria-hidden="true"></span>
          <h1>正在加载工单</h1>
          <p class="muted">正在读取本地样例数据，请稍候。</p>
          <div class="skeleton-list" aria-hidden="true">
            <span v-for="index in 3" :key="index" class="skeleton-row"></span>
          </div>
        </section>

        <section
          v-else-if="loadState === 'error'"
          class="ui-panel state-panel"
          role="alert"
        >
          <h1>工单加载失败</h1>
          <p class="muted">
            样例数据没有加载成功，请检查后重试。
          </p>
          <div class="ui-actions state-panel__actions">
            <BaseButton variant="primary" @click="reloadTickets">
              重试
            </BaseButton>
          </div>
        </section>

        <template v-else>
          <section v-if="view === 'list'" aria-labelledby="list-title">
            <div class="page-heading">
              <div class="page-heading__text">
                <p class="eyebrow">WORKBENCH</p>
                <h1 id="list-title">工单列表</h1>
                <p class="muted">查看、搜索和跟进你的问题</p>
              </div>
              <div class="page-heading__actions">
                <BaseButton
                  v-if="filteredTickets.length === 0"
                  variant="quiet"
                  @click="clearFilters"
                >
                  清除筛选
                </BaseButton>
                <BaseButton
                  variant="primary"
                  data-testid="new-ticket"
                  @click="go('form')"
                >
                  ＋ 新建工单
                </BaseButton>
              </div>
            </div>

            <div class="sample-banner">
              <p>
                <strong>样例数据</strong>
                当前 20 条虚构工单，只保存在页面内，刷新后恢复；未连接教学接口。
              </p>
              <div class="sample-banner__actions">
                <BaseButton variant="quiet" @click="reloadTickets">
                  重新加载
                </BaseButton>
                <BaseButton variant="quiet" @click="demoLoadFailure">
                  演示请求失败
                </BaseButton>
              </div>
            </div>

            <div class="ui-panel">
              <form class="filters" @submit.prevent>
                <BaseField
                  id="filter-search"
                  label="搜索工单"
                  class="filters__search"
                >
                  <BaseInput
                    id="filter-search"
                    v-model="search"
                    type="search"
                    placeholder="输入工单编号或标题"
                    data-testid="ticket-search"
                  />
                </BaseField>
                <BaseField id="filter-status" label="状态">
                  <BaseSelect
                    id="filter-status"
                    v-model="statusFilter"
                    :options="statusOptions"
                    data-testid="ticket-status-filter"
                  />
                </BaseField>
                <BaseField id="filter-sort" label="排序">
                  <BaseSelect
                    id="filter-sort"
                    v-model="sortKey"
                    :options="sortOptions"
                    data-testid="ticket-sort"
                  />
                </BaseField>
              </form>

              <div class="list-heading" aria-hidden="true">
                <span>工单</span>
                <span>状态</span>
                <span>负责人</span>
                <span>更新时间</span>
                <span>操作</span>
              </div>

              <div
                v-if="pagedTickets.length"
                class="ticket-list"
                data-testid="ticket-list"
              >
                <TicketListRow
                  v-for="ticket in pagedTickets"
                  :key="ticket.id"
                  :id="ticket.id"
                  :title="cardOf(ticket).title"
                  :full-title="cardOf(ticket).fullTitle"
                  :status="ticket.status"
                  :assignee="assigneeName(ticket)"
                  :updated-at="formatTime(ticket.updatedAt)"
                  :data-ticket-id="ticket.id"
                  @open="openTicket(ticket.id)"
                />
              </div>

              <div v-else class="empty-state">
                <p class="empty-state__title">没有符合条件的工单</p>
                <p>可以更换搜索词或状态筛选后重试。</p>
                <BaseButton @click="clearFilters">清除筛选</BaseButton>
              </div>

              <footer v-if="filteredTickets.length" class="list-footer">
                <span>
                  共 {{ filteredTickets.length }} 条 · 第 {{ page }} /
                  {{ totalPages }} 页
                </span>
                <div class="pagination">
                  <label class="page-size" for="page-size">
                    <span class="page-size__label">每页</span>
                    <BaseSelect
                      id="page-size"
                      :model-value="pageSize"
                      :options="PAGE_SIZE_OPTIONS"
                      aria-label="每页条数"
                      @update:model-value="setPageSize"
                    />
                  </label>
                  <BaseButton
                    :disabled="page <= 1"
                    aria-label="上一页"
                    @click="goPage(page - 1)"
                  >
                    上一页
                  </BaseButton>
                  <BaseButton
                    :disabled="page >= totalPages"
                    aria-label="下一页"
                    @click="goPage(page + 1)"
                  >
                    下一页
                  </BaseButton>
                </div>
              </footer>
            </div>
          </section>

          <section v-else-if="view === 'form'" aria-labelledby="form-title">
            <div class="page-heading">
              <div class="page-heading__text">
                <button type="button" class="back-link" @click="go('list')">
                  ← 返回列表
                </button>
                <h1 id="form-title">新建工单</h1>
                <p class="muted">
                  当前使用样例数据；提交后只保存在本次页面，刷新后恢复。
                </p>
              </div>
            </div>

            <form
              class="ui-panel editor"
              novalidate
              @submit.prevent="submitForm"
            >
              <BaseField
                id="ticket-title-input"
                label="标题"
                required
                :error="titleError"
                help="最多 60 个字符"
              >
                <BaseInput
                  id="ticket-title-input"
                  v-model="form.title"
                  placeholder="简要描述遇到的问题"
                  :invalid="Boolean(titleError)"
                  :describedby="
                    titleError
                      ? 'ticket-title-input-error'
                      : 'ticket-title-input-help'
                  "
                  data-testid="ticket-title-input"
                  @blur="touched.title = true"
                />
              </BaseField>

              <BaseField id="ticket-category-input" label="分类" required>
                <BaseSelect
                  id="ticket-category-input"
                  v-model="form.category"
                  :options="categoryOptions"
                  data-testid="ticket-category-input"
                />
              </BaseField>

              <BaseField
                id="ticket-description-input"
                label="问题描述"
                required
                :error="descriptionError"
                help="最多 1000 个字符，不填写真实个人信息"
              >
                <BaseTextarea
                  id="ticket-description-input"
                  v-model="form.description"
                  placeholder="说明操作步骤、预期结果和实际情况"
                  :invalid="Boolean(descriptionError)"
                  :describedby="
                    descriptionError
                      ? 'ticket-description-input-error'
                      : 'ticket-description-input-help'
                  "
                  data-testid="ticket-description-input"
                  @blur="touched.description = true"
                />
              </BaseField>

              <p class="char-count muted">
                标题 {{ charCount(form.title) }}/60，描述
                {{ charCount(form.description) }}/1000
              </p>

              <label class="demo-toggle">
                <input v-model="simulateSubmitFailure" type="checkbox" />
                演示：让本次提交失败
              </label>

              <p
                v-if="submitState === 'error'"
                class="ui-state ui-state--error"
                role="alert"
              >
                {{ submitError }}
              </p>

              <div class="action-bar action-bar--form">
                <BaseButton @click="go('list')">取消</BaseButton>
                <BaseButton
                  variant="primary"
                  type="submit"
                  :busy="submitState === 'submitting'"
                  data-testid="ticket-submit"
                >
                  提交工单
                </BaseButton>
              </div>
            </form>
          </section>

          <section
            v-else-if="view === 'detail'"
            aria-labelledby="detail-title"
          >
            <div class="page-heading">
              <div class="page-heading__text">
                <button type="button" class="back-link" @click="go('list')">
                  ← 返回列表
                </button>
                <h1 id="detail-title">工单详情</h1>
                <p class="muted sample-note">
                  样例数据 · 不连接教学接口，刷新后恢复初始记录。
                </p>
              </div>
            </div>

            <div v-if="!selectedId" class="ui-panel state-panel">
              <h2>缺少工单编号</h2>
              <p class="muted">请从列表选择一条工单，或使用带编号的链接打开。</p>
              <BaseButton variant="primary" @click="go('list')">
                返回列表
              </BaseButton>
            </div>

            <div
              v-else-if="!selectedTicket"
              class="ui-panel state-panel"
              role="alert"
            >
              <h2>未找到工单 {{ selectedId }}</h2>
              <p class="muted">这条记录不存在，可能已经归档或链接有误。</p>
              <BaseButton variant="primary" @click="go('list')">
                返回列表
              </BaseButton>
            </div>

            <template v-else>
              <p v-if="detailNotice" class="ui-state" role="status">
                {{ detailNotice }}
              </p>

              <article class="ui-panel detail">
                <div class="detail__meta">
                  <span>{{ selectedTicket.id }}</span>
                  <StatusTag :status="selectedTicket.status" />
                </div>
                <h2 class="detail__title" data-testid="ticket-detail">
                  {{ selectedCard?.fullTitle }}
                </h2>
                <p class="detail__description">
                  {{ selectedTicket.description }}
                </p>

                <dl class="detail__facts">
                  <div>
                    <dt>分类</dt>
                    <dd>{{ CATEGORY_LABELS[selectedTicket.category] }}</dd>
                  </div>
                  <div>
                    <dt>创建人</dt>
                    <dd>{{ ownerName(selectedTicket) }}</dd>
                  </div>
                  <div>
                    <dt>负责人</dt>
                    <dd>{{ assigneeName(selectedTicket) }}</dd>
                  </div>
                  <div>
                    <dt>创建时间</dt>
                    <dd>{{ formatDate(selectedTicket.createdAt) }}</dd>
                  </div>
                  <div>
                    <dt>更新时间</dt>
                    <dd>{{ formatDate(selectedTicket.updatedAt) }}</dd>
                  </div>
                  <div>
                    <dt>版本</dt>
                    <dd>{{ selectedTicket.version }}</dd>
                  </div>
                </dl>
              </article>

              <div class="action-bar action-bar--detail">
                <BaseButton @click="go('list')">返回列表</BaseButton>
                <BaseButton variant="primary" @click="go('form')">
                  新建工单
                </BaseButton>
              </div>
            </template>
          </section>

          <section v-else aria-labelledby="components-title">
            <div class="page-heading">
              <div class="page-heading__text">
                <p class="eyebrow">DESIGN SYSTEM</p>
                <h1 id="components-title">控件参考</h1>
                <p class="muted">列表、表单和详情使用同一套尺寸、颜色与反馈</p>
              </div>
            </div>

            <div class="ui-panel samples">
              <h2>操作按钮</h2>
              <div class="ui-sample-row">
                <BaseButton variant="primary">主要操作</BaseButton>
                <BaseButton>次要操作</BaseButton>
                <BaseButton variant="danger">危险操作</BaseButton>
                <BaseButton variant="quiet">文字操作</BaseButton>
                <BaseButton disabled>不可操作</BaseButton>
                <BaseButton busy>提交工单</BaseButton>
              </div>

              <h2>状态标签</h2>
              <div class="ui-sample-row">
                <StatusTag status="open" />
                <StatusTag status="in_progress" />
                <StatusTag status="resolved" />
                <StatusTag status="archived" />
              </div>

              <h2>输入控件</h2>
              <BaseField id="sample-title" label="标题" help="最多 60 个字符">
                <BaseInput id="sample-title" model-value="登录页面无法显示" />
              </BaseField>
              <BaseField
                id="sample-invalid"
                label="标题（校验失败）"
                error="请输入 1 至 60 个字符。"
              >
                <BaseInput
                  id="sample-invalid"
                  invalid
                  describedby="sample-invalid-error"
                />
              </BaseField>
              <BaseField id="sample-disabled" label="标题（禁用）">
                <BaseInput
                  id="sample-disabled"
                  model-value="禁用状态不接收输入"
                  disabled
                />
              </BaseField>

              <h2>确认弹窗</h2>
              <div class="ui-sample-row">
                <BaseButton variant="danger" @click="confirmOpen = true">
                  打开确认弹窗
                </BaseButton>
                <span class="muted">
                  支持 Escape 关闭，关闭后焦点回到触发按钮。
                </span>
              </div>

              <h2>长文本</h2>
              <p class="long-text">{{ sampleTicket?.title }}</p>
              <p class="long-text">{{ sampleTicket?.description }}</p>
            </div>
          </section>
        </template>
      </main>
    </div>

    <nav class="mobile-nav" aria-label="手机导航">
      <button
        v-for="item in navItems"
        :key="item.view"
        type="button"
        class="mobile-nav__item"
        :data-nav="`mobile-${item.view}`"
        :aria-current="view === item.view ? 'page' : undefined"
        @click="go(item.view)"
      >
        {{ item.shortLabel }}
      </button>
    </nav>

    <ConfirmDialog
      :open="confirmOpen"
      title="归档这条工单？"
      text="原型操作不会修改教学数据。"
      confirm-label="归档"
      @cancel="confirmOpen = false"
      @confirm="confirmOpen = false"
    />
  </div>
</template>
