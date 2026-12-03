<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import BaseButton from './components/BaseButton.vue';
import BaseField from './components/BaseField.vue';
import BaseInput from './components/BaseInput.vue';
import BaseSelect from './components/BaseSelect.vue';
import BaseTextarea from './components/BaseTextarea.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import StatusTag from './components/StatusTag.vue';
import TicketListRow from './components/TicketListRow.vue';

type View = 'list' | 'form' | 'detail' | 'components';
type Status = 'open' | 'in_progress' | 'resolved';

type Ticket = {
  id: string;
  title: string;
  status: Status;
  assignee: string;
  updatedAt: string;
  category: string;
  owner: string;
  description: string;
};

const tickets = ref<Ticket[]>([
  {
    id: 'TCK-0001',
    title: '登录页面无法显示',
    status: 'open',
    assignee: '未分配',
    updatedAt: '01-02 09:00',
    category: '技术支持',
    owner: '林晓',
    description: '打开页面后一直停留在加载状态，刷新浏览器后仍未恢复，希望确认处理方式。',
  },
  {
    id: 'TCK-0002',
    title: '账单金额核对',
    status: 'in_progress',
    assignee: '许言',
    updatedAt: '01-02 08:45',
    category: '账务',
    owner: '周宁',
    description: '上月账单中的服务数量与后台记录不一致，需要核对后说明差异原因。',
  },
  {
    id: 'TCK-0003',
    title:
      '资料更新后的显示问题：这是一条很长的标题，用于检查列表在窄屏下是否仍能看到状态和查看入口，以及详情能否完整读取标题',
    status: 'resolved',
    assignee: '陈禾',
    updatedAt: '01-01 17:20',
    category: '技术支持',
    owner: '林晓',
    description:
      '更新资料后，列表中的标题被截断，希望确认详情是否能读到全文。连续字符串检查：' +
      'A'.repeat(90) +
      '。刷新后显示仍然存在。',
  },
  {
    id: 'TCK-0004',
    title: '批量导出时字段顺序咨询',
    status: 'open',
    assignee: '未分配',
    updatedAt: '01-01 16:10',
    category: '其他',
    owner: '周宁',
    description: '导出的字段顺序和页面表格不一致，想确认是否可以在下一次导出时固定顺序。',
  },
  {
    id: 'TCK-0005',
    title: '消息通知重复提示',
    status: 'in_progress',
    assignee: '许言',
    updatedAt: '01-01 15:30',
    category: '技术支持',
    owner: '林晓',
    description: '同一条工单在短时间内连续出现三次通知，希望确认通知的触发条件。',
  },
  {
    id: 'TCK-0006',
    title: '设备绑定后无法同步',
    status: 'resolved',
    assignee: '陈禾',
    updatedAt: '01-01 14:05',
    category: '其他',
    owner: '周宁',
    description: '重新绑定设备后状态没有同步，等待一段时间后恢复，需要记录可能的原因。',
  },
]);

const currentView = ref<View>('list');
const selectedId = ref(tickets.value[0].id);
const search = ref('');
const statusFilter = ref('all');

const selectedTicket = computed(
  () =>
    tickets.value.find((ticket) => ticket.id === selectedId.value) ??
    tickets.value[0],
);

const filteredTickets = computed(() => {
  const keyword = search.value.trim().toLowerCase();
  return tickets.value.filter((ticket) => {
    const matchesText =
      keyword.length === 0 ||
      `${ticket.id} ${ticket.title}`.toLowerCase().includes(keyword);
    const matchesStatus =
      statusFilter.value === 'all' || ticket.status === statusFilter.value;
    return matchesText && matchesStatus;
  });
});

const navItems: { view: View; label: string; shortLabel: string }[] = [
  { view: 'list', label: '工单列表', shortLabel: '列表' },
  { view: 'form', label: '新建工单', shortLabel: '新建' },
  { view: 'detail', label: '工单详情', shortLabel: '详情' },
  { view: 'components', label: '控件与状态', shortLabel: '控件' },
];

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'open', label: '待处理' },
  { value: 'in_progress', label: '处理中' },
  { value: 'resolved', label: '已解决' },
];

const categoryOptions = [
  { value: 'support', label: '技术支持' },
  { value: 'billing', label: '账务' },
  { value: 'other', label: '其他' },
];

const form = reactive({
  title: '',
  category: 'support',
  description: '',
});

const errors = reactive({
  title: '',
  description: '',
});

const formBusy = ref(false);
const formNotice = ref('');

const confirmOpen = ref(false);
const detailNotice = ref('');

function go(view: View) {
  currentView.value = view;
}

function openTicket(id: string) {
  selectedId.value = id;
  currentView.value = 'detail';
  detailNotice.value = '';
}

function charCount(value: string) {
  return [...value].length;
}

function validateForm() {
  const titleLength = charCount(form.title.trim());
  const descriptionLength = charCount(form.description.trim());
  errors.title =
    titleLength < 1 || titleLength > 60 ? '请输入 1 至 60 个字符。' : '';
  errors.description =
    descriptionLength < 1 || descriptionLength > 1000
      ? '请输入 1 至 1000 个字符。'
      : '';
  return !errors.title && !errors.description;
}

function submitForm() {
  formNotice.value = '';
  if (!validateForm()) {
    formNotice.value = '请修正标出的字段后再提交。';
    return;
  }

  formBusy.value = true;
  window.setTimeout(() => {
    formBusy.value = false;
    formNotice.value = '原型表单已通过校验；未连接教学接口，没有创建工单。';
  }, 700);
}

function confirmArchive() {
  confirmOpen.value = false;
  detailNotice.value = '原型未连接教学接口，没有修改工单状态。';
}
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
          :aria-current="currentView === item.view ? 'page' : undefined"
          @click="go(item.view)"
        >
          {{ item.label }}
        </button>
      </nav>
      <p class="side-note">课程原型<br />虚构教学数据</p>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <span class="topbar__title">工作台</span>
        <span class="topbar__role">教学角色：用户</span>
      </header>

      <main class="content">
        <section v-show="currentView === 'list'" aria-labelledby="list-title">
          <div class="page-heading">
            <div class="page-heading__text">
              <p class="eyebrow">WORKSPACE</p>
              <h1 id="list-title">工单列表</h1>
              <p class="muted">查看和跟进你的问题</p>
            </div>
            <BaseButton
              variant="primary"
              data-testid="new-ticket"
              @click="go('form')"
            >
              ＋ 新建工单
            </BaseButton>
          </div>

          <div class="ui-panel">
            <form class="filters" @submit.prevent>
              <label class="sr-only" for="ticket-search">搜索工单</label>
              <BaseInput
                id="ticket-search"
                v-model="search"
                type="search"
                placeholder="搜索标题或工单编号"
                data-testid="ticket-search"
              />
              <BaseField id="status-filter" label="状态" class="filters__status">
                <BaseSelect
                  id="status-filter"
                  v-model="statusFilter"
                  :options="statusOptions"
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

            <div v-if="filteredTickets.length" class="ticket-list">
              <TicketListRow
                v-for="ticket in filteredTickets"
                :key="ticket.id"
                :id="ticket.id"
                :title="ticket.title"
                :status="ticket.status"
                :assignee="ticket.assignee"
                :updated-at="ticket.updatedAt"
                @open="openTicket(ticket.id)"
              />
            </div>
            <p v-else class="empty-state">
              没有符合条件的工单，请调整搜索词或状态筛选。
            </p>

            <footer class="list-footer">
              <span>共 {{ filteredTickets.length }} 条</span>
              <div class="pagination">
                <BaseButton disabled aria-label="上一页">←</BaseButton>
                <span>第 1 页</span>
                <BaseButton disabled aria-label="下一页">→</BaseButton>
              </div>
            </footer>
          </div>
        </section>

        <section v-show="currentView === 'form'" aria-labelledby="form-title">
          <div class="page-heading">
            <div class="page-heading__text">
              <button type="button" class="back-link" @click="go('list')">
                ← 返回列表
              </button>
              <h1 id="form-title">新建工单</h1>
              <p class="muted">原型表单，不连接教学接口</p>
            </div>
          </div>

          <form class="ui-panel editor" novalidate @submit.prevent="submitForm">
            <BaseField
              id="ticket-title-input"
              label="标题"
              required
              :error="errors.title"
              help="最多 60 个字符"
            >
              <BaseInput
                id="ticket-title-input"
                v-model="form.title"
                placeholder="简要描述遇到的问题"
                :invalid="Boolean(errors.title)"
                :describedby="
                  errors.title
                    ? 'ticket-title-input-error'
                    : 'ticket-title-input-help'
                "
                data-testid="ticket-title-input"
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
              :error="errors.description"
              help="最多 1000 个字符，不填写真实个人信息"
            >
              <BaseTextarea
                id="ticket-description-input"
                v-model="form.description"
                placeholder="说明操作步骤、预期结果和实际情况"
                :invalid="Boolean(errors.description)"
                :describedby="
                  errors.description
                    ? 'ticket-description-input-error'
                    : 'ticket-description-input-help'
                "
                data-testid="ticket-description-input"
              />
            </BaseField>

            <p class="char-count muted">
              标题 {{ charCount(form.title) }}/60，描述
              {{ charCount(form.description) }}/1000
            </p>

            <p v-if="formNotice" class="ui-state" role="status">
              {{ formNotice }}
            </p>

            <div class="ui-actions">
              <BaseButton @click="go('list')">取消</BaseButton>
              <BaseButton
                variant="primary"
                type="submit"
                :busy="formBusy"
                data-testid="ticket-submit"
              >
                提交工单
              </BaseButton>
            </div>
          </form>
        </section>

        <section v-show="currentView === 'detail'" aria-labelledby="detail-title">
          <div class="page-heading">
            <div class="page-heading__text">
              <button type="button" class="back-link" @click="go('list')">
                ← 返回列表
              </button>
              <h1 id="detail-title">工单详情</h1>
            </div>
            <BaseButton @click="go('form')">编辑样例</BaseButton>
          </div>

          <article class="ui-panel detail">
            <div class="detail__meta">
              <span>{{ selectedTicket.id }}</span>
              <StatusTag :status="selectedTicket.status" />
            </div>
            <h2 class="detail__title">{{ selectedTicket.title }}</h2>
            <p class="detail__description">{{ selectedTicket.description }}</p>

            <dl class="detail__facts">
              <div>
                <dt>分类</dt>
                <dd>{{ selectedTicket.category }}</dd>
              </div>
              <div>
                <dt>创建人</dt>
                <dd>{{ selectedTicket.owner }}</dd>
              </div>
              <div>
                <dt>负责人</dt>
                <dd>{{ selectedTicket.assignee }}</dd>
              </div>
              <div>
                <dt>更新时间</dt>
                <dd>{{ selectedTicket.updatedAt }}</dd>
              </div>
            </dl>

            <p v-if="detailNotice" class="ui-state" role="status">
              {{ detailNotice }}
            </p>

            <div class="ui-actions">
              <BaseButton variant="danger" @click="confirmOpen = true">
                归档样例
              </BaseButton>
              <BaseButton variant="primary" @click="go('form')">
                编辑样例
              </BaseButton>
            </div>
          </article>
        </section>

        <section
          v-show="currentView === 'components'"
          aria-labelledby="components-title"
        >
          <div class="page-heading">
            <div class="page-heading__text">
              <p class="eyebrow">DESIGN SYSTEM</p>
              <h1 id="components-title">控件与状态</h1>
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
              <span class="muted"
                >支持 Escape 关闭，关闭后焦点回到触发按钮。</span
              >
            </div>

            <h2>长文本</h2>
            <p class="long-text">{{ selectedTicket.title }}</p>
            <p class="long-text">{{ selectedTicket.description }}</p>
          </div>
        </section>
      </main>
    </div>

    <nav class="mobile-nav" aria-label="手机导航">
      <button
        v-for="item in navItems"
        :key="item.view"
        type="button"
        class="mobile-nav__item"
        :data-nav="`mobile-${item.view}`"
        :aria-current="currentView === item.view ? 'page' : undefined"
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
      @confirm="confirmArchive"
    />
  </div>
</template>
