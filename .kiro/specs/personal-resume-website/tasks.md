# 实现计划：个人简历网站

## 概述

基于原生 HTML、CSS、JavaScript 构建纯静态个人简历网站，部署至 GitHub Pages。按以下顺序逐步实现：项目结构与基础样式 → 各页面区块 → 导航交互 → GitHub API 集成 → 测试。

## 任务

- [x] 1. 搭建项目结构与全局样式
  - 创建 `index.html`，包含四个区块的 HTML 骨架（`#hero`、`#about`、`#projects`、`#contact`）及 `<nav>` 元素
  - 创建 `css/main.css`，定义 CSS Custom Properties（颜色、字体、留白变量），引入 Google Fonts Inter 和 Font Awesome CDN
  - 创建 `css/layout.css`，实现移动优先的响应式断点（768px、1024px）
  - 创建 `css/components.css`，预留组件样式占位
  - 创建 `js/nav.js` 和 `js/projects.js` 空文件，在 `index.html` 底部引入
  - _需求：1.1、6.2、7.1、7.4_

- [x] 2. 实现 Hero 区块
  - [x] 2.1 编写 Hero 区块 HTML 与 CSS
    - 在 `index.html` 中填充 Hero 区块内容：姓名、职位头衔、个人介绍、行动按钮、GitHub/LinkedIn 图标链接
    - 在 `css/components.css` 中实现 Hero 样式，高度设为 `100vh`，内容垂直居中
    - 添加 CSS `@keyframes` 渐入动画（`opacity: 0→1`，`translateY(20px)→0`），页面加载后自动触发
    - _需求：2.1、2.2、2.3、2.4、2.5_

- [x] 3. 实现 About 区块
  - [x] 3.1 编写 About 区块 HTML 与 CSS
    - 在 `index.html` 中填充 About 区块内容：个人介绍文字（≥50字）、技能标签列表、头像图片（含 `onerror` SVG 回退）
    - 在 `css/layout.css` 中实现响应式布局：`≥768px` 左右两栏，`<768px` 单列垂直
    - 技能标签使用 Flexbox `flex-wrap` 自动换行
    - _需求：3.1、3.2、3.3、3.4、3.5_

- [x] 4. 实现 Contact 区块与页脚
  - [x] 4.1 编写 Contact 区块 HTML 与 CSS
    - 在 `index.html` 中填充 Contact 区块：`mailto:` 邮件链接、`tel:` 电话链接、社交平台图标链接（`target="_blank" rel="noopener noreferrer"`）、版权声明
    - 在 `css/components.css` 中添加 Contact 区块样式
    - _需求：5.1、5.2、5.3、5.4_

- [x] 5. 实现导航组件（nav.js）
  - [x] 5.1 实现 `initNav`、`toggleMobileMenu`、`scrollToSection`
    - 在 `nav.js` 中实现汉堡菜单点击切换 `nav--open` CSS 类
    - 实现导航链接点击后平滑滚动至目标区块，移动端自动关闭菜单
    - 在 `css/components.css` 中实现汉堡菜单折叠/展开动画，`<768px` 时显示汉堡图标
    - _需求：1.2、1.3、1.5、1.6_

  - [x] 5.2 实现 `updateActiveNavItem`（IntersectionObserver）
    - 使用 `IntersectionObserver` 监听四个区块可见性，更新激活导航项的高亮样式
    - 确保同一时刻只有一个导航项处于激活状态
    - _需求：1.4_

  - [ ]* 5.3 为导航组件编写属性测试
    - **属性 1：导航链接跳转正确性**
    - **验证需求：1.3**
    - **属性 2：滚动时导航高亮正确性**
    - **验证需求：1.4**

  - [ ]* 5.4 为导航组件编写单元测试（`tests/unit/nav.test.js`）
    - 测试导航固定定位样式（需求 1.2）
    - 测试移动端汉堡菜单可见性（需求 1.5）
    - 测试点击汉堡菜单后导航链接展开（需求 1.6）
    - _需求：1.2、1.5、1.6_

- [x] 6. 检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

- [x] 7. 实现 GitHub API 集成（projects.js）
  - [x] 7.1 实现 `fetchRepositories` 与 `filterAndSort`
    - 在 `projects.js` 中实现 `fetchRepositories`：调用 `GET /users/{username}/repos?per_page=100&sort=updated`
    - 实现 `filterAndSort`：按 `stargazers_count` 降序排序，取前 12 条
    - _需求：4.1、4.2_

  - [ ]* 7.2 为 `filterAndSort` 编写属性测试（`tests/property/projects.property.test.js`）
    - **属性 3：项目排序与数量限制**
    - **验证需求：4.2**

  - [x] 7.3 实现 `showSkeleton`、`renderCards`、`showError`
    - 实现 `showSkeleton`：渲染指定数量的 Skeleton Loading 占位卡片
    - 实现 `renderCards`：将 `Repository[]` 渲染为项目卡片 DOM，处理 `null` 描述（显示"暂无描述"）和 `null` 语言（显示"Unknown"）
    - 实现 `showError`：显示错误提示文案和重试按钮，点击重试重新调用 `fetchRepositories`
    - 实现 `initProjects`：串联以上函数，管理 `LoadingState` 状态流转
    - _需求：4.3、4.4、4.5、4.6_

  - [ ]* 7.4 为 `renderCards` 编写属性测试
    - **属性 4：项目卡片渲染完整性**
    - **验证需求：4.3、4.4**

  - [ ]* 7.5 为项目组件编写单元测试（`tests/unit/projects.test.js`）
    - 测试 API 失败时显示错误 UI 和重试按钮（需求 4.5）
    - 测试 API 请求中显示 Skeleton Loading（需求 4.6）
    - _需求：4.5、4.6_

- [x] 8. 实现响应式网格布局与视觉规范
  - [x] 8.1 完善项目网格响应式布局与全站视觉细节
    - 在 `css/layout.css` 中实现 `.projects-grid`：`<768px` 单列、`768px–1023px` 两列、`≥1024px` 三列
    - 确保各区块 `padding-top` 和 `padding-bottom` 不小于 80px（使用 `--section-padding` 变量）
    - 确保标题字号不小于正文字号的 1.5 倍
    - 为按钮、链接、卡片添加 `hover` 状态视觉反馈
    - _需求：4.7、4.8、4.9、6.1、6.2、6.3、6.4、6.5、6.6_

  - [ ]* 8.2 为样式规范编写属性测试（`tests/property/styles.property.test.js`）
    - **属性 5：区块留白满足最低要求**
    - **验证需求：6.3**
    - **属性 6：标题与正文字号比例**
    - **验证需求：6.5**

  - [ ]* 8.3 编写 Contact 区块单元测试（`tests/unit/contact.test.js`）
    - 测试邮件链接 `href` 以 `mailto:` 开头（需求 5.1）
    - 测试电话链接 `href` 以 `tel:` 开头（需求 5.2）
    - 测试外部资源通过 CDN 引入（需求 7.4）
    - _需求：5.1、5.2、7.4_

- [ ] 9. 配置测试框架
  - 初始化 `package.json`，安装 Vitest、fast-check、@testing-library/dom 开发依赖
  - 创建 `vitest.config.js`，配置 jsdom 测试环境
  - 创建 `tests/` 目录结构（`unit/`、`property/`）
  - _需求：7.1_

- [x] 10. 最终检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户确认。

## 备注

- 标有 `*` 的子任务为可选项，可跳过以加快 MVP 交付
- 每个任务均引用了对应的需求条款，便于追溯
- 属性测试使用 fast-check，每个属性最少运行 100 次迭代
- 单元测试与属性测试互补，分别覆盖具体示例和普遍性质
