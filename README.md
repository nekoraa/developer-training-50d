# 开发培训任务

本仓库提供工单管理系统的起始工程和任务书。按 [任务目录](course/总览.md) 完成各项工作。Q05、Q10、Q15、Q20 安排现场验收。

## 开始前

1. 先加入公司 GitHub 组织。在培训系统的「我的任务」打开「加入公司的 GitHub 组织」，填写 GitHub 用户名和邮箱，确认后即领取 Q01。
2. 在本仓库点击 **Fork**，将项目复制到自己的 GitHub 账号。克隆自己的 Fork，在本地完成开发。
3. 按任务书新建分支，独立完成核心函数并单独提交。完成工程改动与验证后，将分支推送到自己的 Fork。
4. 向本仓库的 `main` 提交 PR。将 **PR 链接、最终提交 SHA、完成说明、PR 截图和任务要求的验证附件** 交到培训系统。后续任务从自己上一项的通过版本继续。

仓库、分支和截图位置见 [提交指南](course/引导/02_GitHub交付.md)。任务分配、截止时间和审核结果以培训系统为准。

开始写方案前先看 [业务原话练习](course/固定材料/业务原话练习.md)。需要快速做原型时，按 [Vibe Coding 与开发验收](course/规范/Agent协作.md) 把本轮要验证的一小段先跑通。

## 启动工程

使用 Node.js 24.14 或更新的 24.x，在克隆后的工程目录执行以下命令。

```sh
npm ci
npm run check:base
npm test
npm run typecheck
npm run build
npm run dev
```

开发服务启动后，打开 [工单工作台](http://127.0.0.1:4780/vue.html)。起始版本提供 25 条模拟工单、v1 API 和 Vue 入口。

首次执行浏览器检查前运行 `npx playwright install chromium`。运行浏览器检查时请先停止开发服务。

### 启动验证记录（Q01）

2026-11-27 在本次练习环境按上述命令逐条执行，实际结果如下。

| 命令 | 实际结果 |
|---|---|
| `npm ci` | 安装 53 个包，0 个漏洞 |
| `npm run check:base` | 通过：Node.js 24.14.1、20 项任务、121 个文本文件为 UTF-8 |
| `npm test` | 7 个 v1 契约用例全部通过 |
| `npm run typecheck` | 通过；无输出即无类型错误 |
| `npm run build` | 通过；产物输出到 `dist/` |
| `npm run dev` | 4780 提供页面，4781 提供接口，两端口均未占用 |

启动后的入口核对：

- `http://127.0.0.1:4780/vue.html` 返回 200，页面渲染 `h1`；
- `/api/training/health` 返回 `{"data":{"status":"ok","mode":"local-training-only"}}`；
- 以 `X-Training-Actor: user-01` 请求 `/api/training/v1/tickets?pageSize=20`，`meta.total` 为 25 条中的可见子集，返回记录的 `ownerId` 全部等于 `user-01`，证明权限过滤在服务端生效。

本地数据文件位于 `.local/training-data.json`，已被 `.gitignore` 排除，不进入提交。

## 任务分支与提交顺序

每项任务使用任务书指定的分支名，统一格式为 `kind/qNN-slug`：

- `kind` 只能是 `feat`、`fix`、`refactor` 三者之一；
- `qNN` 是两位任务编号，范围 `q01`—`q20`；
- `slug` 以**小写字母**开头，只含小写字母和数字，词段之间用**单个**短横线，不能出现连续横线，不能以横线结尾。

例如 `feat/q01-requirements-baseline`、`fix/q20-api-v2`、`refactor/q10-api-state`。解析规则见 [核心函数规范](course/核心编码契约.md#q02-parsebranch)。

分支名会被 CI 校验：向培训仓库提交训练 PR 时，若分支名与 `course/tasks.json` 中该任务的 `branch` 不一致，工作流会直接报错退出，不会进入后续检查。

一次任务固定两笔提交，**顺序不能颠倒**：

1. **核心函数与自拟反例**：`exercises/Qxx.ts` 与 `tests/learner/qxx.test.mjs`，单独提交，用于独立编码留档；
2. **工程改动与交付记录**：本任务允许改动的文件，加上 `learning/Qxx/`。

每项分支都要从**上一项通过的版本**切出，不在 `main` 上直接开发：

```sh
git switch feat/q01-requirements-baseline
git switch -c feat/q02-github-delivery
```

## 提交审查：PR 的三个页面各看什么

| 页面 | 回答的问题 |
|---|---|
| **Commits** | 这个 PR 里有哪些提交、先后顺序如何、每一笔的 SHA 是什么 |
| **Files changed** | 相对 base 分支的**全部**差异，跨所有提交累计，不是某一笔提交自己的差异 |
| **Checks** | **某一次具体提交**的检查结果 |

三者的口径不同：`Files changed` 按分支累计，而 `Checks` 绑定在具体的提交 SHA 上。PR 顶部显示的检查结果对应当前 HEAD；要查看历史某次提交的结果，需进入该提交自己的 Checks 页面或对应的 workflow run。

`.github/workflows/checks.yml` 在向任务分支 `push` 和发出 `pull_request` 时触发，依次执行基线检查、契约测试、类型检查、构建，以及核心函数与浏览器检查。首次向培训仓库提交 PR 时，GitHub 要求维护者批准后才运行工作流，此时 Checks 显示为「等待批准运行」，属预期状态。

工作流的第一步会把本次实际检查的提交 SHA 与分支名写入 job summary，便于把检查结果和提交对应起来。

## 参考资料

- [训练与验收要求](course/规范/训练方式.md)
- [接口与数据规范](course/契约/接口与数据.md)
- [核心函数规范](course/核心编码契约.md)
- [交付记录模板](course/模板/交付模板.md)
- [界面示例](course/reference/示例截图.md)与 [UI 验收标准](course/规范/UI与交互.md)
