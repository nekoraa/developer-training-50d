<script setup lang="ts">
/**
 * 新建工单表单。
 *
 * 分工：客户端负责字段校验与草稿维护，提交生命周期由父组件负责（传 phase / submitError 进来）。
 * 这样「提交失败」时草稿不会被清空 —— 失败只改变状态，不动 draft。
 */
import { computed, ref } from 'vue';
import AppButton from './AppButton.vue';
import AppInput from './AppInput.vue';
import AppSelect from './AppSelect.vue';
import type { FieldErrors, FormPhase, TicketDraft } from '../state/types';

const props = defineProps<{
  phase: FormPhase;
  submitError: string;
}>();

const emit = defineEmits<{ submit: [draft: TicketDraft]; cancel: [] }>();

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 1000;

const draft = ref<TicketDraft>({ title: '', description: '', category: '' });
const errors = ref<FieldErrors>({});

const categoryOptions = [
  { value: '', label: '请选择分类' },
  { value: 'support', label: '技术支持' },
  { value: 'billing', label: '账单' },
  { value: 'other', label: '其他' },
];

/** 状态规则：提交中不可重复提交；失败后仍可修改并重新提交。 */
const submitting = computed(() => props.phase === 'submitting');

const titleCount = computed(() => Array.from(draft.value.title.trim()).length);
const descriptionCount = computed(
  () => Array.from(draft.value.description.trim()).length,
);

function validate(): FieldErrors {
  const next: FieldErrors = {};
  const titleLength = Array.from(draft.value.title.trim()).length;
  const descriptionLength = Array.from(draft.value.description.trim()).length;

  if (titleLength < 1) next.title = '请填写标题';
  else if (titleLength > TITLE_MAX) next.title = `标题最多 ${TITLE_MAX} 个字符，当前 ${titleLength}`;

  if (descriptionLength < 1) next.description = '请填写描述';
  else if (descriptionLength > DESCRIPTION_MAX)
    next.description = `描述最多 ${DESCRIPTION_MAX} 个字符，当前 ${descriptionLength}`;

  if (!['support', 'billing', 'other'].includes(draft.value.category))
    next.category = '请选择分类';

  return next;
}

function onSubmit() {
  if (submitting.value) return;
  const found = validate();
  errors.value = found;
  if (Object.keys(found).length > 0) return;
  emit('submit', { ...draft.value });
}

function onCancel() {
  emit('cancel');
}
</script>

<template>
  <section class="panel" aria-labelledby="form-heading">
    <h2 id="form-heading" class="panel__title">新建工单</h2>

    <p v-if="phase === 'error' && submitError" class="banner" role="alert">
      {{ submitError }}（草稿已保留，可直接重新提交）
    </p>

    <form class="form" novalidate @submit.prevent="onSubmit">
      <AppInput
        label="标题"
        v-model="draft.title"
        :maxlength="TITLE_MAX"
        :invalid="Boolean(errors.title)"
        :error="errors.title"
        :hint="`最多 ${TITLE_MAX} 个字符，当前 ${titleCount}`"
        :disabled="submitting"
      />

      <AppInput
        label="描述"
        v-model="draft.description"
        multiline
        :rows="6"
        :maxlength="DESCRIPTION_MAX"
        :invalid="Boolean(errors.description)"
        :error="errors.description"
        :hint="`最多 ${DESCRIPTION_MAX} 个字符，当前 ${descriptionCount}`"
        :disabled="submitting"
      />

      <AppSelect
        label="分类"
        v-model="draft.category"
        :options="categoryOptions"
        :invalid="Boolean(errors.category)"
        :error="errors.category"
        :disabled="submitting"
      />

      <div class="form__actions">
        <AppButton
          label="提交"
          variant="primary"
          type="submit"
          :busy="submitting"
        />
        <AppButton label="取消" variant="secondary" :disabled="submitting" @click="onCancel" />
      </div>
    </form>
  </section>
</template>

<style scoped>
.panel__title {
  margin: 0 0 var(--space-4);
  font-size: var(--font-body);
  font-weight: 700;
}

.banner {
  margin: 0 0 var(--space-4);
  padding: var(--space-3);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-danger);
  overflow-wrap: anywhere;
}

@media (max-width: 767px) {
  /* 手机底部操作可触达：按钮纵向铺满，主操作在最后（拇指更近） */
  .form__actions {
    flex-direction: column;
  }

  .form__actions > * {
    width: 100%;
  }
}
</style>
