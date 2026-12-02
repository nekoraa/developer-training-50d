# 开发培训任务

本仓库提供工单管理系统的起始工程和任务书。按 [任务目录](course/总览.md) 完成各项工作。Q05、Q10、Q15、Q20 安排现场验收。

## 开始前

1. 先加入公司 GitHub 组织。在培训系统的「我的任务」打开「加入公司的 GitHub 组织」，填写 GitHub 用户名和邮箱，确认后即领取 Q01。
2. 在本仓库点击 **Fork**，将项目复制到自己的 GitHub 账号。克隆自己的 Fork，在本地完成开发。
3. 按任务书新建分支，独立完成核心函数并单独提交。完成工程改动与验证后，将分支推送到自己的 Fork。
4. 向本仓库的 `main` 提交 PR。将 **PR 链接、最终提交 SHA、完成说明、PR 截图和任务要求的验证附件** 交到培训系统。后续任务从自己上一项的通过版本继续。

仓库、分支和截图位置见 [提交指南](course/引导/02_GitHub交付.md)。任务分配、截止时间和审核结果以培训系统为准。

开始写方案前先看 [业务原话练习](course/固定材料/业务原话练习.md)。需要快速做原型时，按 [Vibe Coding 与开发验收](course/规范/Agent协作.md) 把本轮要验证的一小段先跑通。

## 启动与验证工程

使用 Node.js **24.14.0 或更新的 24.x**。先在克隆后的工程目录安装锁定依赖并运行基线检查：

```sh
npm ci
npm run check:base
```

运行服务端基线测试、类型检查和生产构建：

```sh
npm test
npm run typecheck
npm run build
```

启动本地训练服务：

```sh
npm run dev
```

开发服务启动后可打开：

- [Vue 工单入口](http://127.0.0.1:4780/vue.html)：确认 Vue 练习入口可用；工单页面按任务逐步实现。
- [静态练习入口](http://127.0.0.1:4780/)：静态页面入口。
- [本地 API 健康检查](http://127.0.0.1:4781/api/training/health)：应返回 `mode: local-training-only`。

服务只绑定回环地址，使用固定教学身份和本地模拟数据，不提供真实登录认证，也不能部署为生产服务。结束练习时在运行 `npm run dev` 的终端按 `Ctrl+C`。

首次执行浏览器检查前运行 `npx playwright install chromium`。运行自动浏览器检查前请先停止开发服务，以便检查脚本管理自己的服务进程。

完成 Q01 的独立函数、反例和 `learning/Q01/` 记录后，运行任务检查及交付前验证：

```sh
npm run check:task -- Q01
npm test
npm run test:learner
npm run typecheck
npm run build
npm run check:ui -- Q01
```

进入 Q02 时，从 Q01 的最终提交建立任务分支，再修改启动说明并提交：

```sh
git switch feat/q01-requirements-baseline
git switch -c feat/q02-github-delivery
```

完成 Q02 的独立函数、反例和 `learning/Q02/` 记录后，运行：

```sh
npm run check:task -- Q02
npm test
npm run test:learner
npm run typecheck
npm run build
```

检查通过后先审阅 `git diff` 和 `git diff --cached`，再提交并推送分支。发起 PR 时在说明中写明上一项最终提交、本次新增改动和各次检查结果，使分支、完整 SHA 与 Checks 页面能够相互核对。

## 参考资料

- [训练与验收要求](course/规范/训练方式.md)
- [接口与数据规范](course/契约/接口与数据.md)
- [核心函数规范](course/核心编码契约.md)
- [交付记录模板](course/模板/交付模板.md)
- [界面示例](course/reference/示例截图.md)与 [UI 验收标准](course/规范/UI与交互.md)
