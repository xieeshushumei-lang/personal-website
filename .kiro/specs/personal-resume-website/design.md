# 技术设计文档：个人简历网站

## 概述

本项目是一个纯静态个人简历网站，使用原生 HTML、CSS 和 JavaScript 构建，部署至 GitHub Pages。网站包含四个垂直排列的区块：Hero（首页）、About（关于我）、Projects（项目展示）、Contact（联系我）。项目数据通过 GitHub REST API 动态拉取，支持响应式布局（375px / 768px / 1280px 断点），采用简约（Minimalist）视觉风格。

**技术选型理由：**
- 纯静态方案：零服务端依赖，完全兼容 GitHub Pages 免费托管
- 原生 JS（无框架）：减少构建复杂度，降低首屏加载体积
- CSS Custom Properties + Flexbox/Grid：实现主题化与响应式，无需预处理器
- GitHub REST API v3（无需认证）：公开仓库数据免费获取，匿名请求限额 60次/小时

---

## 架构

网站采用单页多区块（Single Page, Multi-Section）架构，所有内容在同一 HTML 文件中，通过锚点导航在区块间跳转。

```mermaid
graph TD
    A[index.html] --> B[nav.js - 导航控制]
    A --> C[projects.js - GitHub API]
    A --> D[main.css - 全局样式]
    B --> E[汉堡菜单 / 平滑滚动 / 高亮激活]
    C --> F[GitHub REST API v3]
    F -->|成功| G[渲染项目卡片]
    F -->|失败| H[显示错误 + 重试按钮]
    F -->|加载中| I[Skeleton Loading]
```

**文件结构：**

```
/
├── index.html          # 主页面，包含所有区块的 HTML 骨架
├── css/
│   ├── main.css        # 全局样式、CSS 变量、排版
│   ├── layout.css      # 响应式布局（Flexbox/Grid）
│   └── components.css  # 组件样式（卡片、按钮、标签、Skeleton）
├── js/
│   ├── nav.js          # 导航：汉堡菜单、平滑滚动、滚动高亮
│   └── projects.js     # GitHub API 请求、卡片渲染、错误处理
└── assets/
    └── avatar.jpg      # 个人头像（或占位图）
```

---

## 组件与接口

### 1. 导航组件（Navigation）

**职责：** 固定顶部导航，管理汉堡菜单状态、平滑滚动、滚动激活高亮。

**接口（nav.js）：**

```javascript
// 初始化导航，绑定所有事件
function initNav(): void

// 切换汉堡菜单展开/折叠状态
function toggleMobileMenu(): void

// 根据当前滚动位置更新激活的导航项
function updateActiveNavItem(): void

// 平滑滚动至目标区块
function scrollToSection(sectionId: string): void
```

**状态：**
- `isMenuOpen: boolean` — 移动端菜单是否展开
- `activeSection: string` — 当前激活区块的 ID

**交互逻辑：**
- 使用 `IntersectionObserver` 监听各区块可见性，触发导航高亮更新
- 汉堡菜单点击后切换 `nav--open` CSS 类，通过 CSS transition 控制展开动画
- 点击导航链接后，移动端自动关闭菜单

---

### 2. 项目展示组件（Projects）

**职责：** 调用 GitHub API 获取仓库列表，渲染项目卡片，处理加载/错误状态。

**接口（projects.js）：**

```javascript
// 初始化项目区块，触发 API 请求
function initProjects(githubUsername: string): void

// 调用 GitHub API 获取仓库列表
async function fetchRepositories(username: string): Promise<Repository[]>

// 对仓库列表排序并截取前 N 个
function filterAndSort(repos: Repository[], maxCount: number): Repository[]

// 将仓库数据渲染为 DOM 卡片
function renderCards(repos: Repository[]): void

// 显示 Skeleton Loading 占位
function showSkeleton(count: number): void

// 显示错误状态与重试按钮
function showError(message: string, retryFn: Function): void
```

**GitHub API 端点：**

```
GET https://api.github.com/users/{username}/repos?per_page=100&sort=updated
```

响应后在客户端按 `stargazers_count` 降序排序，取前 12 条。

---

### 3. Hero 区块

纯静态 HTML + CSS，无 JS 逻辑。页面加载后通过 CSS `@keyframes` 触发渐入动画（`opacity: 0 → 1`，`transform: translateY(20px) → 0`）。

---

### 4. About 区块

纯静态 HTML + CSS，无 JS 逻辑。技能标签通过 HTML 硬编码，使用 Flexbox `flex-wrap` 实现自动换行。

---

### 5. Contact 区块

纯静态 HTML，邮件链接使用 `mailto:` 协议，电话链接使用 `tel:` 协议，社交链接使用 `target="_blank" rel="noopener noreferrer"`。

---

## 数据模型

### Repository（GitHub API 响应子集）

```typescript
interface Repository {
  id: number;                    // 仓库唯一 ID
  name: string;                  // 仓库名称
  description: string | null;    // 仓库描述（可为空）
  html_url: string;              // GitHub 仓库页面 URL
  stargazers_count: number;      // Star 数量
  language: string | null;       // 主要编程语言（可为空）
  fork: boolean;                 // 是否为 Fork 仓库
}
```

**过滤规则：** 排除 `fork: true` 的仓库（可选，根据用户偏好配置），按 `stargazers_count` 降序，取前 12 条。

### ProjectCard（渲染用数据）

```typescript
interface ProjectCard {
  name: string;
  description: string;    // 若 API 返回 null，显示默认文案"暂无描述"
  url: string;
  stars: number;
  language: string;       // 若 API 返回 null，显示"Unknown"
}
```

### AppState（运行时状态）

```typescript
type LoadingState = 'idle' | 'loading' | 'success' | 'error';

interface AppState {
  projects: {
    status: LoadingState;
    data: Repository[];
    error: string | null;
  };
  nav: {
    isMenuOpen: boolean;
    activeSection: string;
  };
}
```

---

## 响应式断点设计

| 断点 | 范围 | 项目网格 | About 布局 |
|------|------|----------|------------|
| Mobile | < 768px | 1 列 | 单列垂直 |
| Tablet | 768px – 1023px | 2 列 | 左右两栏 |
| Desktop | ≥ 1024px | 3 列 | 左右两栏 |

CSS 断点使用 `min-width` 媒体查询（移动优先）：

```css
/* 默认：Mobile */
.projects-grid { grid-template-columns: 1fr; }

/* Tablet */
@media (min-width: 768px) {
  .projects-grid { grid-template-columns: repeat(2, 1fr); }
}

/* Desktop */
@media (min-width: 1024px) {
  .projects-grid { grid-template-columns: repeat(3, 1fr); }
}
```

---

## 视觉设计规范

```css
:root {
  /* 主色（不超过两种） */
  --color-primary: #2563EB;      /* 蓝色，用于按钮、链接、高亮 */
  --color-secondary: #1E293B;    /* 深色，用于标题文字 */

  /* 中性色背景 */
  --color-bg: #FFFFFF;
  --color-bg-alt: #F8FAFC;       /* 交替区块背景 */
  --color-text: #475569;         /* 正文文字 */
  --color-border: #E2E8F0;

  /* 排版 */
  --font-heading: 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;   /* 单一字体族，通过字重区分层次 */

  /* 留白 */
  --section-padding: 80px 0;
}
```

字体通过 Google Fonts CDN 引入，图标使用 Font Awesome CDN（均为外部 CDN，符合静态部署要求）。

---

## 错误处理

| 场景 | 处理方式 |
|------|----------|
| GitHub API 网络请求失败 | 显示错误提示文案 + 重试按钮，点击重试重新调用 `fetchRepositories` |
| GitHub API 返回非 2xx 状态码 | 同上，错误文案包含状态码信息 |
| GitHub API 速率限制（403/429） | 显示"请求过于频繁，请稍后再试"提示 |
| 仓库描述为 null | 显示默认文案"暂无描述" |
| 仓库语言为 null | 显示"Unknown" |
| 头像图片加载失败 | CSS `onerror` 回退至 SVG 占位图 |

**重试策略：** 手动重试（用户点击按钮），不做自动重试，避免在速率限制场景下加重问题。


---

## 正确性属性（Correctness Properties）

*属性（Property）是在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### 属性 1：导航链接跳转正确性

*对于任意*导航链接，点击该链接后，页面应滚动至其对应的目标区块（即目标区块进入视口）。

**验证需求：1.3**

---

### 属性 2：滚动时导航高亮正确性

*对于任意*页面区块，当该区块在视口中占主导可见位置时，导航栏中对应该区块的导航项应处于激活（高亮）状态，且其他导航项不应同时处于激活状态。

**验证需求：1.4**

---

### 属性 3：项目排序与数量限制

*对于任意*包含若干仓库的列表，经过 `filterAndSort` 处理后：
1. 结果数量不超过 12 个
2. 相邻项满足 `repos[i].stargazers_count >= repos[i+1].stargazers_count`（降序）

**验证需求：4.2**

---

### 属性 4：项目卡片渲染完整性

*对于任意*合法的 `Repository` 对象，`renderCards` 生成的卡片 HTML 应同时满足：
1. 包含仓库名称文本
2. 包含描述文本（若原始描述为 null，则显示默认文案"暂无描述"）
3. 包含编程语言文本（若原始语言为 null，则显示"Unknown"）
4. 包含 Star 数量文本
5. 包含 `href` 等于 `html_url` 的链接，且该链接具有 `target="_blank"` 属性

**验证需求：4.3, 4.4**

---

### 属性 5：区块留白满足最低要求

*对于任意*页面主要区块（Hero、About、Projects、Contact），其计算后的垂直 padding（`padding-top` 或 `padding-bottom`）不应小于 80px。

**验证需求：6.3**

---

### 属性 6：标题与正文字号比例

*对于任意*区块中的标题元素（`h1`、`h2`、`h3`）与其所在区块的正文元素（`p`），标题的计算字号（`font-size`）不应小于正文计算字号的 1.5 倍。

**验证需求：6.5**

---

## 错误处理

### GitHub API 错误处理流程

```mermaid
flowchart TD
    A[发起 API 请求] --> B{请求结果}
    B -->|成功 2xx| C[解析 JSON 数据]
    B -->|网络错误| E[显示错误 UI]
    B -->|403/429 速率限制| F[显示速率限制提示]
    B -->|其他 4xx/5xx| E
    C --> G[filterAndSort]
    G --> H[renderCards]
    E --> I[显示重试按钮]
    F --> I
    I -->|用户点击重试| A
```

### 错误状态 UI 规范

```html
<!-- 错误状态 -->
<div class="projects-error" role="alert">
  <p class="error-message">加载项目失败，请检查网络连接。</p>
  <button class="btn btn--retry" id="retry-btn">重试</button>
</div>

<!-- Skeleton Loading 状态 -->
<div class="project-card project-card--skeleton" aria-hidden="true">
  <div class="skeleton skeleton--title"></div>
  <div class="skeleton skeleton--text"></div>
  <div class="skeleton skeleton--text skeleton--short"></div>
</div>
```

### 空值处理规范

| 字段 | API 返回值 | 显示值 |
|------|-----------|--------|
| `description` | `null` | "暂无描述" |
| `language` | `null` | "Unknown" |
| `stargazers_count` | `0` | "0 ★" |

---

## 测试策略

### 双轨测试方法

本项目采用**单元测试**与**属性测试**相结合的方式，两者互补：

- **单元测试**：验证具体示例、边界条件和错误场景
- **属性测试**：验证跨所有输入的普遍性质

### 测试工具选型

| 类型 | 工具 | 说明 |
|------|------|------|
| 单元测试 | [Vitest](https://vitest.dev/) | 轻量、零配置，适合纯静态项目 |
| 属性测试 | [fast-check](https://fast-check.io/) | JavaScript 属性测试库，与 Vitest 集成 |
| DOM 测试 | [@testing-library/dom](https://testing-library.com/docs/dom-testing-library/intro/) | 模拟 DOM 交互 |

### 单元测试覆盖范围

重点覆盖以下具体示例和边界条件：

- 页面包含四个区块且顺序正确（需求 1.1）
- 导航元素具有 `position: fixed` 样式（需求 1.2）
- 移动端视口下汉堡菜单可见（需求 1.5）
- 点击汉堡菜单后导航链接展开（需求 1.6）
- Hero 区块高度等于视口高度（需求 2.1）
- API 失败时显示错误 UI 和重试按钮（需求 4.5）
- API 请求中显示 Skeleton Loading（需求 4.6）
- 邮件链接 href 以 `mailto:` 开头（需求 5.1）
- 电话链接 href 以 `tel:` 开头（需求 5.2）
- 外部资源通过 CDN 引入（需求 7.4）

### 属性测试配置

每个属性测试最少运行 **100 次迭代**（fast-check 默认值），通过随机生成输入覆盖边界情况。

每个属性测试必须包含注释标注对应的设计属性：

```javascript
// Feature: personal-resume-website, Property 3: 项目排序与数量限制
test('filterAndSort 对任意仓库列表应返回降序且不超过12个', () => {
  fc.assert(
    fc.property(fc.array(arbitraryRepository), (repos) => {
      const result = filterAndSort(repos, 12);
      // 数量限制
      expect(result.length).toBeLessThanOrEqual(12);
      // 降序排列
      for (let i = 0; i < result.length - 1; i++) {
        expect(result[i].stargazers_count).toBeGreaterThanOrEqual(
          result[i + 1].stargazers_count
        );
      }
    }),
    { numRuns: 100 }
  );
});
```

### 属性测试与设计属性对应关系

| 设计属性 | 测试标签 | 测试目标函数 |
|---------|---------|------------|
| 属性 1 | `Property 1: 导航链接跳转正确性` | `scrollToSection` |
| 属性 2 | `Property 2: 滚动时导航高亮正确性` | `updateActiveNavItem` |
| 属性 3 | `Property 3: 项目排序与数量限制` | `filterAndSort` |
| 属性 4 | `Property 4: 项目卡片渲染完整性` | `renderCards` |
| 属性 5 | `Property 5: 区块留白满足最低要求` | CSS computed styles |
| 属性 6 | `Property 6: 标题与正文字号比例` | CSS computed styles |

### 测试文件结构

```
tests/
├── unit/
│   ├── nav.test.js          # 导航组件单元测试
│   ├── projects.test.js     # 项目组件单元测试
│   └── contact.test.js      # 联系区块单元测试
└── property/
    ├── nav.property.test.js      # 属性 1, 2
    ├── projects.property.test.js # 属性 3, 4
    └── styles.property.test.js   # 属性 5, 6
```
