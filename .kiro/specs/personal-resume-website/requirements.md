# 需求文档

## 简介

个人简历网站，用于展示个人信息、技能、项目经历和联系方式。网站包含四个核心页面区块：首页（Hero）、关于我、项目展示、联系我。支持响应式布局，能在手机端和桌面端良好显示。项目数据通过 GitHub API 自动拉取，网站部署至 GitHub Pages。

---

## 词汇表

- **Website**：个人简历网站整体
- **Hero_Section**：首页区块，展示姓名、职位、简短介绍和行动按钮
- **About_Section**：关于我区块，展示个人详细介绍和技能列表
- **Projects_Section**：项目展示区块，展示从 GitHub 拉取的项目卡片
- **Contact_Section**：联系我区块，展示联系方式和社交链接
- **GitHub_API**：GitHub 提供的 REST API，用于获取用户仓库信息
- **Project_Card**：单个项目的展示卡片，包含项目名、描述、语言、Star 数等信息
- **Responsive_Layout**：响应式布局，根据屏幕宽度自动调整页面结构
- **Navigation**：顶部导航栏，提供各区块的快速跳转链接

---

## 需求

### 需求 1：页面整体结构与导航

**用户故事：** 作为访客，我希望通过顶部导航栏快速跳转到各个区块，以便高效浏览简历内容。

#### 验收标准

1. THE Website SHALL 包含首页、关于我、项目展示、联系我四个区块，并按此顺序垂直排列。
2. THE Navigation SHALL 固定在页面顶部，在页面滚动时始终可见。
3. WHEN 用户点击导航链接，THE Navigation SHALL 以平滑滚动方式跳转至对应区块。
4. WHILE 用户滚动页面，THE Navigation SHALL 高亮显示当前所在区块对应的导航项。
5. WHEN 页面宽度小于 768px，THE Navigation SHALL 折叠为汉堡菜单图标。
6. WHEN 用户点击汉堡菜单图标，THE Navigation SHALL 展开显示所有导航链接。

---

### 需求 2：首页区块（Hero Section）

**用户故事：** 作为访客，我希望在进入网站时第一眼看到简洁有力的个人介绍，以便快速了解网站主人是谁。

#### 验收标准

1. THE Hero_Section SHALL 占满浏览器视口高度（100vh）。
2. THE Hero_Section SHALL 展示姓名、职位头衔和一段简短的个人介绍文字。
3. THE Hero_Section SHALL 包含至少一个行动按钮，点击后跳转至关于我或项目展示区块。
4. THE Hero_Section SHALL 包含指向 GitHub 和 LinkedIn 的社交链接图标。
5. WHEN 页面加载完成，THE Hero_Section SHALL 以渐入动画方式展示主要内容。

---

### 需求 3：关于我区块（About Section）

**用户故事：** 作为访客，我希望了解网站主人的背景、技能和经历，以便评估其专业能力。

#### 验收标准

1. THE About_Section SHALL 展示个人详细介绍文字，字数不少于 50 字。
2. THE About_Section SHALL 展示技能列表，每项技能以标签（Tag）形式呈现。
3. THE About_Section SHALL 展示一张个人头像或占位图片。
4. WHEN 页面宽度大于等于 768px，THE About_Section SHALL 以左右两栏布局展示图片和文字内容。
5. WHEN 页面宽度小于 768px，THE About_Section SHALL 以单列垂直布局展示内容。

---

### 需求 4：项目展示区块（Projects Section）

**用户故事：** 作为访客，我希望看到网站主人的 GitHub 项目列表，以便了解其实际开发能力和作品。

#### 验收标准

1. WHEN 页面加载，THE Projects_Section SHALL 调用 GitHub API 获取指定用户的公开仓库列表。
2. THE Projects_Section SHALL 按 Star 数量降序排列展示项目，最多显示 12 个。
3. THE Project_Card SHALL 展示项目名称、描述、主要编程语言和 Star 数量。
4. THE Project_Card SHALL 包含指向对应 GitHub 仓库页面的链接，点击后在新标签页打开。
5. IF GitHub_API 请求失败，THEN THE Projects_Section SHALL 显示错误提示信息，并提供重试按钮。
6. WHILE GitHub_API 请求进行中，THE Projects_Section SHALL 显示加载占位动画（Skeleton Loading）。
7. WHEN 页面宽度大于等于 1024px，THE Projects_Section SHALL 以三列网格布局展示项目卡片。
8. WHEN 页面宽度在 768px 至 1023px 之间，THE Projects_Section SHALL 以两列网格布局展示项目卡片。
9. WHEN 页面宽度小于 768px，THE Projects_Section SHALL 以单列布局展示项目卡片。

---

### 需求 5：联系我区块（Contact Section）

**用户故事：** 作为访客，我希望能方便地找到联系网站主人的方式，以便进行合作或沟通。

#### 验收标准

1. THE Contact_Section SHALL 展示电子邮件地址，点击后触发系统邮件客户端。
2. THE Contact_Section SHALL 展示电话号码 [phone_number]，点击后触发系统拨号功能。
3. THE Contact_Section SHALL 展示 GitHub、LinkedIn 等社交平台的链接图标。
4. THE Contact_Section SHALL 包含版权声明文字，显示在页面底部。

---

### 需求 6：响应式设计与视觉风格

**用户故事：** 作为访客，我希望在手机、平板和桌面设备上都能获得良好的浏览体验，以便随时随地查看简历。

#### 验收标准

1. THE Website SHALL 在宽度为 375px、768px、1280px 的视口下正常显示，无内容溢出或布局错乱。
2. THE Responsive_Layout SHALL 使用 CSS Flexbox 或 Grid 实现，不依赖固定像素宽度布局。
3. THE Website SHALL 采用简约（Minimalist）视觉风格，各区块使用充足留白（padding 不少于 80px），避免视觉元素堆砌。
4. THE Website SHALL 使用克制的色彩搭配，全站主色不超过两种，辅以中性色（灰白系）作为背景色，保持整体色调统一。
5. THE Website SHALL 使用不超过两种字体，标题字号不小于正文字号的 1.5 倍，通过字重和字号建立清晰的排版层次。
6. THE Website SHALL 为可交互元素（按钮、链接、卡片）提供 hover 状态的视觉反馈。
7. THE Website SHALL 在 Lighthouse 可访问性评分中达到 80 分及以上。

---

### 需求 7：GitHub Pages 部署

**用户故事：** 作为开发者，我希望网站能通过 GitHub Pages 免费托管并公开访问，以便分享给他人。

#### 验收标准

1. THE Website SHALL 由纯静态文件（HTML、CSS、JavaScript）构成，无需服务端运行环境。
2. THE Website SHALL 可通过将代码推送至 GitHub 仓库的 `gh-pages` 分支或 `main` 分支的 `/docs` 目录完成部署。
3. THE Website SHALL 在部署后通过 `https://{username}.github.io/{repo-name}/` 格式的 URL 正常访问。
4. IF 网站使用了外部字体或图标库，THEN THE Website SHALL 通过 CDN 引入，确保静态部署环境下可用。
