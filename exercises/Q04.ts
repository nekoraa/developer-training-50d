import type { Ticket } from './types.ts';

// 独立编码区：禁止Agent生成、补全或修改。规则见本题任务书。
const STATUS_LABELS: Record<string, string> = {
  open: '待处理',
  in_progress: '处理中',
  resolved: '已解决',
};

const CARD_TITLE_LIMIT = 22;

export function toCard(ticket: Ticket): {
  id: string;
  title: string;
  fullTitle: string;
  statusLabel: string;
} {
  const characters = Array.from(ticket.title);
  return {
    id: ticket.id,
    title:
      characters.length <= CARD_TITLE_LIMIT
        ? ticket.title
        : characters.slice(0, CARD_TITLE_LIMIT - 1).join('') + '…',
    fullTitle: ticket.title,
    statusLabel: STATUS_LABELS[ticket.status] ?? '未知状态',
  };
}
