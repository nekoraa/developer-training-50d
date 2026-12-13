<script setup lang="ts">
/**
 * 控件示例页：用于在 320 / 390 / 768 / 1440 四个宽度下检查控件的
 * 尺寸、间距、焦点、错误、禁用与长文本表现。
 *
 * 本页只展示控件，不含业务逻辑；正式的列表、新建与详情在 Q04 接入。
 */
import { ref } from 'vue';
import AppButton from './AppButton.vue';
import AppInput from './AppInput.vue';
import AppSelect from './AppSelect.vue';
import StatusTag from './StatusTag.vue';
import ConfirmDialog from './ConfirmDialog.vue';

const titleInput = ref('打印机在打印时频繁卡纸');
const descriptionInput = ref(
  '三楼东侧那台打印机，连续打印十几页就会卡住，取纸后能继续，但很快又卡。已经换过一包新纸，问题依然存在。',
);
const emptyInput = ref('');
const dialogOpen = ref(false);
const dialogBusy = ref(false);

const searchInput = ref('');
const statusFilter = ref('all');
const actorFilter = ref('user-01');

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'open', label: '待处理' },
  { value: 'in_progress', label: '处理中' },
  { value: 'resolved', label: '已解决' },
];

const actorOptions = [
  { value: 'user-01', label: 'user-01' },
  { value: 'staff-01', label: 'staff-01' },
  { value: 'manager-01', label: 'manager-01' },
];

const longTitle =
  '三号楼东侧走廊尽头那台多功能打印机在连续打印超过十五页之后会反复出现卡纸现象，取出纸张后可以继续打印但很快再次卡住';
const longToken = 'A'.repeat(120);

function openDialog() {
  dialogOpen.value = true;
}

function closeDialog() {
  dialogOpen.value = false;
}

function confirmDialog() {
  dialogBusy.value = true;
  window.setTimeout(() => {
    dialogBusy.value = false;
    dialogOpen.value = false;
  }, 900);
}
</script>

<template>
  <header class="app-header">
    <h1 class="app-header__title">协作工单工作台</h1>
    <div class="app-header__actions">
      <AppButton label="新建工单" variant="primary" />
    </div>
  </header>

  <div class="app-shell">
    <aside class="app-sidebar">
      <nav aria-label="主导航">
        <ul class="app-nav">
          <li>
            <a class="app-nav__link app-nav__link--current" href="#">工单</a>
          </li>
          <li>
            <a class="app-nav__link" href="#">控件示例</a>
          </li>
        </ul>
      </nav>
    </aside>

    <main class="app-main">
      <section class="panel">
        <h2 class="panel__title">筛选区</h2>
        <div class="filters">
          <AppInput
            label="搜索"
            v-model="searchInput"
            placeholder="按工单编号或标题搜索"
          />
          <AppSelect label="状态" v-model="statusFilter" :options="statusOptions" />
          <AppSelect label="角色" v-model="actorFilter" :options="actorOptions" />
        </div>
      </section>

      <section class="panel">
        <h2 class="panel__title">按钮</h2>
        <div class="row">
          <AppButton label="主操作" variant="primary" />
          <AppButton label="次操作" variant="secondary" />
          <AppButton label="删除工单" variant="danger" />
          <AppButton label="不可用" variant="primary" disabled />
          <AppButton label="保存" variant="primary" busy />
        </div>
      </section>

      <section class="panel">
        <h2 class="panel__title">输入控件</h2>
        <div class="form">
          <AppInput label="标题" v-model="titleInput" :maxlength="60" hint="最多 60 个字符" />
          <AppInput label="描述" v-model="descriptionInput" multiline :rows="4" :maxlength="1000" />
          <AppInput
            label="分类"
            v-model="emptyInput"
            invalid
            error="请选择分类后再提交"
            hint="必填"
          />
          <AppInput label="处理人（禁用）" v-model="emptyInput" disabled hint="分配后由管理者修改" />
        </div>
      </section>

      <section class="panel">
        <h2 class="panel__title">状态标签</h2>
        <div class="row">
          <StatusTag status="open" />
          <StatusTag status="in_progress" />
          <StatusTag status="resolved" />
          <StatusTag status="unknown" />
        </div>
      </section>

      <section class="panel">
        <h2 class="panel__title">列表行与长文本</h2>
        <div class="stack">
          <article class="ticket-row">
            <div class="ticket-row__body">
              <h3 class="ticket-row__title" :title="longTitle">{{ longTitle }}</h3>
              <p class="ticket-row__meta muted">user-01 · 2026-11-30</p>
            </div>
            <div class="ticket-row__side">
              <StatusTag status="in_progress" />
              <AppButton label="进入详情" variant="secondary" />
            </div>
          </article>

          <article class="ticket-row">
            <div class="ticket-row__body">
              <h3 class="ticket-row__title" :title="longToken">{{ longToken }}</h3>
              <p class="ticket-row__meta muted">user-02 · 2026-11-29</p>
            </div>
            <div class="ticket-row__side">
              <StatusTag status="open" />
              <AppButton label="进入详情" variant="secondary" />
            </div>
          </article>

          <p class="muted">
            加载中、无结果与请求失败的反馈在 Q04 接入接口后实现。
          </p>
        </div>
      </section>

      <section class="panel">
        <h2 class="panel__title">确认弹窗</h2>
        <div class="form__actions">
          <AppButton label="删除工单" variant="danger" @click="openDialog" />
        </div>
        <p class="muted">按 Escape 也可关闭，关闭后焦点回到这个按钮。</p>
      </section>
    </main>
  </div>

  <ConfirmDialog
    :open="dialogOpen"
    :busy="dialogBusy"
    title="删除这张工单？"
    message="删除后所有角色都无法再查看该工单及其处理记录，且没有恢复入口。"
    confirm-label="确认删除"
    @confirm="confirmDialog"
    @cancel="closeDialog"
  />
</template>

<style scoped>
/* 筛选区：桌面三列并排 */
.filters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-3);
}

.ticket-row {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
}

.ticket-row__body {
  flex: 1 1 auto;
  min-width: 0; /* 关键：允许收缩，长标题不撑破行 */
}

.ticket-row__title {
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 列表最多两行，全文在详情里读 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  font-size: var(--font-body);
  font-weight: 600;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.ticket-row__meta {
  margin: var(--space-1) 0 0;
  font-size: var(--font-body);
}

.ticket-row__side {
  display: flex;
  flex: 0 0 auto; /* 状态与操作不被长标题挤掉 */
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

@media (max-width: 767px) {
  /* 反馈「手机筛选区挤占内容」的调整：
     搜索独占一行，状态与角色两列并排，避免三个控件挤在 105px 里截断文字 */
  .filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filters > :first-child {
    grid-column: 1 / -1;
  }

  /* 手机：改成卡片纵向排列，字段与行为保持一致 */
  .ticket-row {
    flex-direction: column;
  }

  .ticket-row__side {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
