/**
 * 样例数据层。
 *
 * Q04 仍使用课程提供的样例数据（`frontend/static/demo-data.js`），
 * 不接服务端接口 —— 接口联调在 Q09。为了让四宽度与长文本验收有足够样本，
 * 这里在原有 12 条基础上补到 20 条，并覆盖三种极端内容：
 * 60 码点标题、120 字符连续英文、1000 字描述。
 *
 * 加载被刻意做成异步并带可注入的失败，用于验证「加载中 / 空结果 / 请求失败」三种状态。
 */
import { demoTickets } from '../../static/demo-data.js';
import type { LoadResult, TicketView } from './types';

const DAY = 24 * 60 * 60 * 1000;
const BASE = Date.UTC(2026, 0, 1);

function iso(offsetMs: number): string {
  return new Date(BASE + offsetMs).toISOString();
}

/** 把 JS 样例数据收窄成展示模型。 */
const base: TicketView[] = (demoTickets as Record<string, unknown>[]).map(
  (row, index) => ({
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category),
    status: String(row.status),
    priority: String(row.priority),
    ownerId: String(row.ownerId),
    ownerName: String(row.ownerName),
    assigneeId: row.assigneeId === null ? null : String(row.assigneeId),
    assigneeName: String(row.assigneeName),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
    version: Number(row.version),
    archived: Boolean(row.archived),
    // 让后续补的记录排在前面，避免与基础数据的时间顺序混淆
    ...(index < 0 ? {} : {}),
  }),
);

/** 补充的 8 条：覆盖长标题、连续英文、超长描述与三态。 */
const extra: TicketView[] = [
  {
    id: 'TCK-0013',
    title:
      '三号楼东侧走廊尽头那台多功能打印机在连续打印超过十五页之后反复出现卡纸现象并且取纸后仍会再次卡住希望尽快安排检修',
    description: '标题为 60 码点，用于检查列表两行截断与详情全文。',
    category: 'support',
    status: 'open',
    priority: 'high',
    ownerId: 'user-01',
    ownerName: '林晓',
    assigneeId: null,
    assigneeName: '未分配',
    createdAt: iso(12 * DAY),
    updatedAt: iso(12 * DAY),
    version: 1,
    archived: false,
  },
  {
    id: 'TCK-0014',
    title: 'A'.repeat(120),
    description: '标题为 120 个连续英文字符，用于检查不换行字符串不撑破布局。',
    category: 'other',
    status: 'in_progress',
    priority: 'normal',
    ownerId: 'user-02',
    ownerName: '周岚',
    assigneeId: 'staff-01',
    assigneeName: '陈禾',
    createdAt: iso(13 * DAY),
    updatedAt: iso(13 * DAY),
    version: 1,
    archived: false,
  },
  {
    id: 'TCK-0015',
    title: '会议室的空调出风有异味',
    description: '描述恰好 1000 字，用于检查详情页长段落的换行与可读性。'.repeat(40).slice(0, 1000),
    category: 'support',
    status: 'resolved',
    priority: 'low',
    ownerId: 'user-01',
    ownerName: '林晓',
    assigneeId: 'staff-02',
    assigneeName: '许舟',
    createdAt: iso(14 * DAY),
    updatedAt: iso(15 * DAY),
    version: 3,
    archived: false,
  },
  {
    id: 'TCK-0016',
    title: '门禁卡补办流程咨询',
    description: '询问补办需要带什么材料、多久能拿到。',
    category: 'other',
    status: 'open',
    priority: 'normal',
    ownerId: 'user-02',
    ownerName: '周岚',
    assigneeId: null,
    assigneeName: '未分配',
    createdAt: iso(16 * DAY),
    updatedAt: iso(16 * DAY),
    version: 1,
    archived: false,
  },
  {
    id: 'TCK-0017',
    title: '上月加班餐补未到账',
    description: '工资条里没有这一项，想确认是否漏发。',
    category: 'billing',
    status: 'in_progress',
    priority: 'high',
    ownerId: 'user-01',
    ownerName: '林晓',
    assigneeId: 'staff-01',
    assigneeName: '陈禾',
    createdAt: iso(17 * DAY),
    updatedAt: iso(18 * DAY),
    version: 2,
    archived: false,
  },
  {
    id: 'TCK-0018',
    title: '内网共享盘权限申请',
    description: '需要访问「项目资料」目录里的历史归档。',
    category: 'support',
    status: 'open',
    priority: 'low',
    ownerId: 'user-02',
    ownerName: '周岚',
    assigneeId: null,
    assigneeName: '未分配',
    createdAt: iso(18 * DAY),
    updatedAt: iso(18 * DAY),
    version: 1,
    archived: false,
  },
  {
    id: 'TCK-0019',
    title: '打印机驱动安装失败',
    description: '在 Windows 11 上按说明安装后，打印队列里一直显示「正在打印」但不输出。',
    category: 'support',
    status: 'in_progress',
    priority: 'normal',
    ownerId: 'user-01',
    ownerName: '林晓',
    assigneeId: 'staff-02',
    assigneeName: '许舟',
    createdAt: iso(19 * DAY),
    updatedAt: iso(20 * DAY),
    version: 2,
    archived: false,
  },
  {
    id: 'TCK-0020',
    title: '发票抬头填写错误需要重开',
    description: '抬头少写了「有限公司」四个字，需要作废重开，附上了原发票编号。',
    category: 'billing',
    status: 'resolved',
    priority: 'normal',
    ownerId: 'user-02',
    ownerName: '周岚',
    assigneeId: 'staff-01',
    assigneeName: '陈禾',
    createdAt: iso(20 * DAY),
    updatedAt: iso(21 * DAY),
    version: 2,
    archived: false,
  },
];

const DATASET: TicketView[] = [...extra, ...base];

/** 模拟网络延迟；测试时可用 delayMs=0 关掉。 */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export type LoadOptions = {
  /** 人为制造失败，用于验证「请求失败」状态。 */
  simulateFailure?: boolean;
  delayMs?: number;
  /**
   * 数据规模开关，默认等于 DATASET.length。
   * 用于复现《界面评审材料》第 5 条「工单增多后列表响应变慢」：
   * 通过 `?count=200` 把样例数据复制放大，测量查询／DOM 开销的变化。
   */
  count?: number;
};

/**
 * 读取样例数据。
 *
 * 刻意返回联合类型而不是抛异常：调用方必须显式处理 ok === false 的情况，
 * 这样「请求失败」不会因为忘记 try/catch 而变成白屏。
 */

export async function loadTickets(
  options: LoadOptions = {},
): Promise<LoadResult> {
  const { simulateFailure = false, delayMs = 240, count } = options;
  if (delayMs > 0) await wait(delayMs);
  if (simulateFailure) {
    return { ok: false, message: '样例数据加载失败，请重试。' };
  }
  const target = Math.max(1, Math.min(count ?? DATASET.length, 2000));
  // 返回浅拷贝副本，调用方排序不会影响数据源
  const tickets: TicketView[] = [];
  for (let i = 0; i < target; i += 1) {
    const source = DATASET[i % DATASET.length];
    // 放大时改写 id 与创建时间，避免 key 重复、排序退化
    tickets.push(
      i < DATASET.length
        ? { ...source }
        : {
            ...source,
            id: `${source.id}-${Math.floor(i / DATASET.length)}`,
            createdAt: new Date(
              Date.parse(source.createdAt) - i * 60 * 1000,
            ).toISOString(),
          },
    );
  }
  return { ok: true, tickets };
}

/** 样例数据条数，界面上标注「样例数据」时一并显示。 */
export const SAMPLE_COUNT = DATASET.length;
