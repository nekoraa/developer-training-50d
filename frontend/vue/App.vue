<script setup lang="ts">
import { ref } from 'vue';
import BaseButton from './components/BaseButton.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import FormField from './components/FormField.vue';
import StatusTag from './components/StatusTag.vue';

const title = '协作工单工作台';
const menuOpen = ref(false);
const confirmOpen = ref(false);
const notice = ref('');
const draft = ref({
  title: '',
  description: '',
});

const tickets = [
  {
    id: 'TCK-0004',
    title: '用于验证长标题时列表操作仍然可见的工单标题示例，请打开详情阅读完整内容',
    owner: '林晓',
    status: 'in_progress',
    description:
      '这是静态原型内容，用于展示详情中的长文本换行与操作布局。原型不会向训练 API 提交或修改数据。',
  },
  {
    id: 'TCK-0005',
    title: '咨询服务时间',
    owner: '周宁',
    status: 'open',
    description: '这是第二条虚构工单，用于预览列表中的短标题。',
  },
];

const selectedTicket = ref(tickets[0]);

function showTicket(ticket: (typeof tickets)[number]) {
  selectedTicket.value = ticket;
  document
    .getElementById('ticket-detail')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeMenu() {
  menuOpen.value = false;
}

function acknowledgeArchive() {
  confirmOpen.value = false;
  notice.value = '这是界面原型，未对工单执行归档。';
}
</script>

<template>
  <header class="topbar">
    <a class="brand" href="#top" @click="closeMenu">{{ title }}</a>
    <BaseButton
      class="menu-toggle"
      variant="secondary"
      :aria-expanded="menuOpen"
      aria-controls="primary-navigation"
      :aria-label="menuOpen ? '关闭导航菜单' : '打开导航菜单'"
      @click="menuOpen = !menuOpen"
    >
      <span aria-hidden="true">{{ menuOpen ? '×' : '☰' }}</span>
    </BaseButton>
  </header>

  <div id="top" class="workspace">
    <aside
      id="primary-navigation"
      class="sidebar"
      :class="{ 'sidebar-open': menuOpen }"
    >
      <nav aria-label="工作台导航">
        <a href="#ticket-list" @click="closeMenu">工单列表</a>
        <a href="#ticket-form" @click="closeMenu">新建表单</a>
        <a href="#ticket-detail" @click="closeMenu">工单详情</a>
        <a href="#control-preview" @click="closeMenu">控件预览</a>
      </nav>
    </aside>

    <main data-testid="app-main" class="page-content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">Q03 · 共用控件与响应式布局</p>
          <h1>{{ title }}</h1>
          <p class="intro">
            静态原型示例：统一按钮、输入、状态和确认弹窗，并检查窄屏下的内容与操作。
          </p>
        </div>
        <BaseButton @click="confirmOpen = true">预览确认弹窗</BaseButton>
      </div>

      <section id="ticket-list" class="panel" aria-labelledby="list-heading">
        <div class="section-heading">
          <div>
            <p class="eyebrow">线框示例 · 列表</p>
            <h2 id="list-heading">工单列表</h2>
          </div>
          <label class="filter-field">
            <span>状态筛选</span>
            <select aria-label="状态筛选">
              <option>全部状态</option>
              <option>待处理</option>
              <option>处理中</option>
              <option>已解决</option>
            </select>
          </label>
        </div>

        <ul class="ticket-list">
          <li v-for="ticket in tickets" :key="ticket.id" class="ticket-row">
            <div class="ticket-copy">
              <p class="ticket-id">{{ ticket.id }} · {{ ticket.owner }}</p>
              <h3 class="ticket-title" :title="ticket.title">
                {{ ticket.title }}
              </h3>
            </div>
            <StatusTag :status="ticket.status" />
            <BaseButton
              variant="secondary"
              @click="showTicket(ticket)"
            >
              查看详情
            </BaseButton>
          </li>
        </ul>
        <p class="helper-text">
          列表标题可截断；详情入口和状态在窄屏下仍保留，操作区不会被长标题挤出。
        </p>
      </section>

      <div class="content-grid">
        <section id="ticket-form" class="panel" aria-labelledby="form-heading">
          <p class="eyebrow">线框示例 · 表单</p>
          <h2 id="form-heading">新建工单</h2>
          <form class="ticket-form" @submit.prevent>
            <FormField
              id="draft-title"
              v-model="draft.title"
              label="标题"
              hint="最多 60 个字符"
              :error="draft.title.trim() ? '' : '请输入工单标题'"
              :maxlength="60"
            />
            <FormField
              id="draft-description"
              v-model="draft.description"
              label="问题描述"
              hint="请描述遇到的问题"
              :maxlength="1000"
              multiline
              :rows="4"
            />
            <label class="form-field" for="draft-category">
              <span class="field-label">分类</span>
              <select id="draft-category" class="control">
                <option value="support">服务支持</option>
                <option value="billing">账单</option>
                <option value="other">其他</option>
              </select>
            </label>
            <div class="button-row">
              <BaseButton type="submit" @click="notice = '原型表单不提交数据。'">
                预览提交
              </BaseButton>
              <BaseButton variant="secondary" @click="draft = { title: '', description: '' }">
                清空示例
              </BaseButton>
            </div>
          </form>
          <p class="helper-text">
            表单只用于预览共用控件，不调用 API；错误和处理中样式由共享控件支持。
          </p>
        </section>

        <section
          id="ticket-detail"
          class="panel detail-panel"
          aria-labelledby="detail-heading"
        >
          <p class="eyebrow">线框示例 · 详情</p>
          <h2 id="detail-heading">工单详情</h2>
          <dl class="detail-list">
            <div>
              <dt>编号</dt>
              <dd>{{ selectedTicket.id }}</dd>
            </div>
            <div>
              <dt>状态</dt>
              <dd><StatusTag :status="selectedTicket.status" /></dd>
            </div>
            <div>
              <dt>标题</dt>
              <dd class="detail-title">{{ selectedTicket.title }}</dd>
            </div>
            <div>
              <dt>描述</dt>
              <dd class="detail-description">
                {{ selectedTicket.description }}
              </dd>
            </div>
          </dl>
          <div class="button-row">
            <BaseButton variant="secondary" @click="showTicket(tickets[0])">
              返回示例工单
            </BaseButton>
            <BaseButton variant="danger" @click="confirmOpen = true">
              预览归档
            </BaseButton>
          </div>
        </section>
      </div>

      <section
        id="control-preview"
        class="panel"
        aria-labelledby="controls-heading"
      >
        <p class="eyebrow">共用控件</p>
        <h2 id="controls-heading">按钮与状态标签</h2>
        <div class="control-examples">
          <div class="control-example">
            <h3>按钮层级</h3>
            <div class="button-row">
              <BaseButton>主要操作</BaseButton>
              <BaseButton variant="secondary">次要操作</BaseButton>
              <BaseButton variant="danger">危险操作</BaseButton>
              <BaseButton disabled>不可用</BaseButton>
            </div>
          </div>
          <div class="control-example">
            <h3>工单状态</h3>
            <div class="button-row">
              <StatusTag status="open" />
              <StatusTag status="in_progress" />
              <StatusTag status="resolved" />
            </div>
          </div>
        </div>
      </section>

      <p v-if="notice" class="prototype-notice" role="status">{{ notice }}</p>
    </main>
  </div>

  <ConfirmDialog
    :open="confirmOpen"
    title="确认归档示例工单？"
    description="这是确认弹窗组件预览。确认后不会修改真实工单或调用 API。"
    confirm-label="确认预览"
    @confirm="acknowledgeArchive"
    @cancel="confirmOpen = false"
  />
</template>
