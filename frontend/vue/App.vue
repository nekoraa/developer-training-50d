<script setup lang="ts">
/**
 * 工单工作台。
 *
 * 三段视图：列表 / 详情 / 新建。详情与表单都是「列表之上的一层」，
 * 选中态只保存工单 **id**，不保存对象 —— 这样列表因搜索、筛选或排序而重排时，
 * 详情仍然按 id 找到同一张工单，不会跟着下标漂移。
 *
 * 数据来源：课程样例数据（`frontend/static/demo-data.js` 补充到 20 条），
 * 不接服务端接口，接口联调在 Q09。
 */
import { computed, onMounted, ref, watch } from 'vue';
import AppButton from './components/AppButton.vue';
import AppInput from './components/AppInput.vue';
import AppSelect from './components/AppSelect.vue';
import TicketList from './components/TicketList.vue';
import TicketForm from './components/TicketForm.vue';
import TicketDetail from './components/TicketDetail.vue';
import ComponentGallery from './components/ComponentGallery.vue';
import { loadTickets, SAMPLE_COUNT } from './state/dataset';
import type {
  FormPhase,
  ListPhase,
  PageSize,
  TicketDraft,
  TicketView,
} from './state/types';
import { toCard } from '../../exercises/Q04.ts';
import { toggleSelection } from '../../exercises/Q05.ts';

type View = 'list' | 'detail' | 'create';

const params = new URLSearchParams(window.location.search);
const simulateLoadFailure = params.get('simulate') === 'fail';
/** 数据规模开关：`?count=200` 用于复现「工单增多后列表变慢」并测量开销。 */
const dataCount = Number(params.get('count')) || undefined;
const simulateSubmitFailure = params.get('submit') === 'fail';
const initialView = (
  params.get('view') === 'gallery' ? 'gallery' : 'list'
) as 'gallery' | View;

const view = ref<'gallery' | View>(initialView);

// ── 数据与列表状态 ──
const all = ref<TicketView[]>([]);
const listPhase = ref<ListPhase>('loading');
const listError = ref('');
const query = ref('');
const statusFilter = ref<'all' | 'open' | 'in_progress' | 'resolved'>('all');
const page = ref(1);
const pageSize = ref<PageSize>(5);

// ── 选中与详情 ──
const selectedId = ref<string | null>(null);

// ── 批量选择：上限与超限提示 ──
const SELECT_LIMIT = 5;
const selectedIds = ref<string[]>([]);
const selectNotice = ref('');

// ── 新建表单 ──
const formPhase = ref<FormPhase>('editing');
const submitError = ref('');

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'open', label: '待处理' },
  { value: 'in_progress', label: '处理中' },
  { value: 'resolved', label: '已解决' },
];

const pageSizeOptions = [
  { value: '5', label: '每页 5 条' },
  { value: '10', label: '每页 10 条' },
  { value: '20', label: '每页 20 条' },
];

/** 过滤 + 排序：按创建时间倒序，同时间按 id 字典倒序（与接口口径一致）。 */
const filtered = computed(() => {
  const text = query.value.trim().toLowerCase();
  const rows = all.value.filter((ticket) => {
    if (statusFilter.value !== 'all' && ticket.status !== statusFilter.value)
      return false;
    if (!text) return true;
    return (
      ticket.id.toLowerCase().includes(text) ||
      ticket.title.toLowerCase().includes(text)
    );
  });
  return [...rows].sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filtered.value.length / pageSize.value)),
);

/** 当前页的记录；页码超界时返回空数组，不偷偷改页码。 */
const pageItems = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return filtered.value.slice(start, start + pageSize.value);
});

/** 列表行：展示模型由 toCard 生成，附加排序与展示需要的字段。 */
const rows = computed(() =>
  pageItems.value.map((ticket) => {
    const card = toCard(ticket);
    return {
      id: card.id,
      title: card.title,
      fullTitle: card.fullTitle,
      statusLabel: card.statusLabel,
      status: ticket.status,
      ownerName: ticket.ownerName,
      createdAt: ticket.createdAt,
    };
  }),
);

/**
 * 详情按 id 从**全量数据**里找，而不是从当前页或过滤结果里找。
 * 这是「列表重排后详情仍指向原工单」的关键。
 */
const selected = computed<TicketView | null>(() => {
  if (!selectedId.value) return null;
  return all.value.find((ticket) => ticket.id === selectedId.value) ?? null;
});

const selectedStatusLabel = computed(() => {
  if (!selected.value) return '';
  return toCard(selected.value).statusLabel;
});

const totalLabel = computed(() => {
  if (listPhase.value !== 'ready') return `样例数据 ${SAMPLE_COUNT} 条`;
  return `共 ${filtered.value.length} 条 · 第 ${page.value} / ${totalPages.value} 页`;
});

async function reload() {
  listPhase.value = 'loading';
  listError.value = '';
  const result = await loadTickets({
    simulateFailure: simulateLoadFailure,
    count: dataCount,
  });
  if (!result.ok) {
    listPhase.value = 'error';
    listError.value = result.message;
    return;
  }
  all.value = result.tickets;
  listPhase.value = result.tickets.length === 0 ? 'empty' : 'ready';
  if (page.value > totalPages.value) page.value = totalPages.value;
}

/** 筛选条件变化后回到第一页，避免停在空页上。 */
watch([query, statusFilter, pageSize], () => {
  page.value = 1;
});

/** 过滤结果为空时把状态切到 empty，非空时回到 ready。 */
watch(filtered, (list) => {
  if (listPhase.value === 'loading' || listPhase.value === 'error') return;
  listPhase.value = list.length === 0 ? 'empty' : 'ready';
});

function openDetail(id: string) {
  selectedId.value = id;
  view.value = 'detail';
}

function closeDetail() {
  view.value = 'list';
}

function startCreate() {
  formPhase.value = 'editing';
  submitError.value = '';
  view.value = 'create';
}

function cancelCreate() {
  view.value = 'list';
}

async function submitDraft(draft: TicketDraft) {
  formPhase.value = 'submitting';
  submitError.value = '';
  await new Promise((resolve) => {
    window.setTimeout(resolve, 320);
  });

  if (simulateSubmitFailure) {
    formPhase.value = 'error';
    submitError.value = '提交失败：样例环境模拟的请求错误。';
    return;
  }

  // 样例数据阶段：本地追加一条，version 从 1 开始，与接口默认值一致
  const nextNumber = all.value.length + 1;
  const now = new Date().toISOString();
  all.value = [
    {
      id: `TCK-${String(nextNumber).padStart(4, '0')}`,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      status: 'open',
      priority: 'normal',
      ownerId: 'user-01',
      ownerName: '林晓',
      assigneeId: null,
      assigneeName: '未分配',
      createdAt: now,
      updatedAt: now,
      version: 1,
      archived: false,
    },
    ...all.value,
  ];
  formPhase.value = 'done';
  page.value = 1;
  statusFilter.value = 'all';
  query.value = '';
  view.value = 'list';
}

function retry() {
  void reload();
}

/**
 * 勾选/取消勾选。选择集合的变化完全交给 toggleSelection 决定，
 * 页面只负责把结果写回并呈现提示 —— 上限规则只有一处定义。
 */
function onToggleSelect(id: string) {
  const result = toggleSelection(selectedIds.value, id, SELECT_LIMIT);
  selectedIds.value = result.ids;
  selectNotice.value =
    result.reason === 'LIMIT'
      ? `最多选择 ${SELECT_LIMIT} 项。请先取消一项，或清空选择后重新挑。`
      : '';
}

function clearSelection() {
  selectedIds.value = [];
  selectNotice.value = '';
}

/** 批量标记已解决：只改选中的那几条，其余保持原样。 */
function resolveSelected() {
  if (selectedIds.value.length === 0) return;
  const picked = new Set(selectedIds.value);
  const now = new Date().toISOString();
  all.value = all.value.map((ticket) =>
    picked.has(ticket.id)
      ? {
          ...ticket,
          status: 'resolved',
          updatedAt: now,
          version: ticket.version + 1,
        }
      : ticket,
  );
  clearSelection();
}

function changePageSize(value: string) {
  pageSize.value = Number(value) as PageSize;
}

onMounted(() => {
  void reload();
});
</script>

<template>
  <ComponentGallery v-if="view === 'gallery'" />

  <template v-else>
    <header class="app-header">
      <h1 class="app-header__title">协作工单工作台</h1>
      <p class="sample-badge">样例数据 · {{ SAMPLE_COUNT }} 条</p>
      <div class="app-header__actions">
        <AppButton
          label="新建工单"
          variant="primary"
          :disabled="view === 'create'"
          @click="startCreate"
        />
      </div>
    </header>

    <div class="app-shell">
      <aside class="app-sidebar">
        <nav aria-label="主导航">
          <ul class="app-nav">
            <li>
              <a
                class="app-nav__link"
                :class="{ 'app-nav__link--current': view !== 'create' }"
                href="#"
                @click.prevent="view = 'list'"
              >
                工单
              </a>
            </li>
            <li>
              <a class="app-nav__link" href="?view=gallery">控件示例</a>
            </li>
          </ul>
        </nav>
      </aside>

      <main class="app-main">
        <!-- 新建 -->
        <TicketForm
          v-if="view === 'create'"
          :phase="formPhase"
          :submit-error="submitError"
          @submit="submitDraft"
          @cancel="cancelCreate"
        />

        <!-- 详情 -->
        <TicketDetail
          v-else-if="view === 'detail'"
          :ticket="selected"
          :status-label="selectedStatusLabel"
          @close="closeDetail"
        />

        <!-- 列表 -->
        <template v-else>
          <section class="panel">
            <h2 class="panel__title">筛选</h2>
            <div class="filters">
              <AppInput
                label="搜索"
                v-model="query"
                placeholder="按编号或标题搜索"
                hint="输入即时生效"
              />
              <AppSelect label="状态" v-model="statusFilter" :options="statusOptions" />
              <AppSelect
                label="每页条数"
                :model-value="String(pageSize)"
                :options="pageSizeOptions"
                @update:model-value="changePageSize"
              />
            </div>
          </section>

          <!-- 批量操作栏：选择上限 5，超限时给出可读提示 -->
          <section v-if="listPhase === 'ready'" class="batch" aria-label="批量操作">
            <p class="batch__count">
              已选 <strong>{{ selectedIds.length }}</strong> / {{ SELECT_LIMIT }} 项
            </p>
            <div class="batch__actions">
              <AppButton
                label="批量标记已解决"
                variant="primary"
                :disabled="selectedIds.length === 0"
                @click="resolveSelected"
              />
              <AppButton
                label="清空选择"
                variant="secondary"
                :disabled="selectedIds.length === 0"
                @click="clearSelection"
              />
            </div>
            <p v-if="selectNotice" class="batch__notice" role="status">
              {{ selectNotice }}
            </p>
          </section>

          <TicketList
            :phase="listPhase"
            :rows="rows"
            :error-message="listError"
            :total-label="totalLabel"
            :selected-ids="selectedIds"
            @open="openDetail"
            @retry="retry"
            @toggle="onToggleSelect"
          />

          <nav v-if="listPhase === 'ready'" class="pager" aria-label="分页">
            <AppButton
              label="上一页"
              variant="secondary"
              :disabled="page <= 1"
              @click="page = Math.max(1, page - 1)"
            />
            <p class="pager__text">第 {{ page }} / {{ totalPages }} 页</p>
            <AppButton
              label="下一页"
              variant="secondary"
              :disabled="page >= totalPages"
              @click="page = Math.min(totalPages, page + 1)"
            />
          </nav>
        </template>
      </main>
    </div>
  </template>
</template>

<style scoped>
.sample-badge {
  margin: 0 0 0 var(--space-3);
  padding: 0 var(--space-2);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-control);
  color: var(--color-muted);
  font-size: var(--font-body);
  white-space: nowrap;
}

.panel__title {
  margin: 0 0 var(--space-3);
  font-size: var(--font-body);
  font-weight: 700;
}

.filters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.batch {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-3);
  margin-bottom: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
}

.batch__count {
  margin: 0;
  color: var(--color-muted);
}

.batch__count strong {
  color: var(--color-text);
}

.batch__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-left: auto;
}

.batch__notice {
  flex: 1 1 100%;
  margin: 0;
  color: var(--color-danger);
}

.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.pager__text {
  margin: 0;
  color: var(--color-muted);
}

@media (max-width: 767px) {
  .app-header {
    flex-wrap: wrap;
    padding-top: var(--space-2);
    padding-bottom: var(--space-2);
  }

  .sample-badge {
    margin: 0;
  }

  .app-header__actions {
    width: 100%;
  }

  .app-header__actions > * {
    width: 100%;
  }

  /* 筛选区在手机上改为两列，搜索独占一行（Q03 的结论） */
  .filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filters > :first-child {
    grid-column: 1 / -1;
  }

  .pager {
    justify-content: space-between;
  }
}
</style>
