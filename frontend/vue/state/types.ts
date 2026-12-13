/**
 * 页面状态类型：列表、表单、详情三类状态都显式建模，
 * 避免用零散的布尔量拼状态（既容易互相矛盾，也无法穷举）。
 */

/** 列表的五个阶段。idle 只出现在首次加载前，正常流程会立刻进入 loading。 */
export type ListPhase = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

/** 表单的四个阶段。submitting 与 error 相互独立于草稿内容。 */
export type FormPhase = 'editing' | 'submitting' | 'error' | 'done';

/** 单条工单的展示模型（样例数据阶段用到的字段）。 */
export type TicketView = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  ownerId: string;
  ownerName: string;
  assigneeId: string | null;
  assigneeName: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  archived: boolean;
};

/** 表单草稿：与「最近一次保存结果」分开维护，保存失败时草稿不丢。 */
export type TicketDraft = {
  title: string;
  description: string;
  category: string;
};

/** 字段级错误：键为字段名，值为给用户看的说明。 */
export type FieldErrors = Partial<Record<keyof TicketDraft, string>>;

/** 分页参数与结果。 */
export type PageSize = 5 | 10 | 20;

export type ListQuery = {
  text: string;
  status: 'all' | 'open' | 'in_progress' | 'resolved';
  page: number;
  pageSize: PageSize;
};

/** 样例数据层的加载结果：把「成功/失败」也建模成联合类型。 */
export type LoadResult =
  | { ok: true; tickets: TicketView[] }
  | { ok: false; message: string };
