import { toggleSelection } from '../../exercises/Q05.ts';

const [limitText = '2', selectedText = 'a,b', clicked = 'c'] =
  process.argv.slice(2);
const limit = Number(limitText);
const ids = selectedText ? selectedText.split(',').filter(Boolean) : [];

if (!Number.isInteger(limit) || limit < 1) {
  console.error('用法：node learning/Q05/demo-toggle.mjs <上限> <已选id逗号分隔> <点击id>');
  process.exit(1);
}

const result = toggleSelection(ids, clicked, limit);
console.log(
  JSON.stringify(
    { input: { ids, clicked, limit }, result },
    null,
    2,
  ),
);
