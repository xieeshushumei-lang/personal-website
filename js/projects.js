// projects.js — GitHub API 集成
// 职责：获取仓库列表、渲染项目卡片、处理加载/错误状态

/** @type {'idle'|'loading'|'success'|'error'} */
let loadingState = 'idle';

/**
 * 调用 GitHub API 获取指定用户的公开仓库列表
 * @param {string} username
 * @returns {Promise<Array>}
 */
async function fetchRepositories(username) {
  const url = `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`;
  const response = await fetch(url);

  if (response.status === 403 || response.status === 429) {
    throw { type: 'rate_limit', status: response.status };
  }

  if (!response.ok) {
    throw { type: 'http_error', status: response.status };
  }

  return response.json();
}

/**
 * 按 stargazers_count 降序排序，取前 maxCount 条
 * @param {Array} repos
 * @param {number} maxCount
 * @returns {Array}
 */
function filterAndSort(repos, maxCount = 12) {
  return repos
    .slice()
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, maxCount);
}

/**
 * 在 .projects-grid 中渲染 Skeleton Loading 占位卡片
 * @param {number} count
 */
function showSkeleton(count) {
  const grid = document.querySelector('.projects-grid');
  if (!grid) return;

  const skeletons = Array.from({ length: count }, () => `
    <div class="project-card project-card--skeleton" aria-hidden="true">
      <div class="skeleton skeleton--title"></div>
      <div class="skeleton skeleton--text"></div>
      <div class="skeleton skeleton--text skeleton--short"></div>
      <div class="skeleton skeleton--meta"></div>
    </div>
  `).join('');

  grid.innerHTML = skeletons;
}

/**
 * 将仓库数组渲染为项目卡片 DOM
 * @param {Array} repos
 */
function renderCards(repos) {
  const grid = document.querySelector('.projects-grid');
  if (!grid) return;

  if (repos.length === 0) {
    grid.innerHTML = '<p class="projects-empty">暂无项目数据。</p>';
    return;
  }

  grid.innerHTML = repos.map(repo => {
    const description = repo.description || '暂无描述';
    const language = repo.language || 'Unknown';
    const stars = repo.stargazers_count || 0;

    return `
      <article class="project-card">
        <div class="project-card__body">
          <h3 class="project-card__name">
            <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="project-card__link">
              ${escapeHtml(repo.name)}
            </a>
          </h3>
          <p class="project-card__desc">${escapeHtml(description)}</p>
        </div>
        <div class="project-card__footer">
          <span class="project-card__lang">
            <span class="project-card__lang-dot" aria-hidden="true"></span>
            ${escapeHtml(language)}
          </span>
          <span class="project-card__stars" aria-label="${stars} stars">
            <i class="fas fa-star" aria-hidden="true"></i>
            ${stars}
          </span>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * 显示错误提示和重试按钮
 * @param {string} message
 * @param {Function} retryFn
 */
function showError(message, retryFn) {
  const grid = document.querySelector('.projects-grid');
  if (!grid) return;

  grid.innerHTML = `
    <div class="projects-error" role="alert">
      <p class="error-message">${escapeHtml(message)}</p>
      <button class="btn btn--retry" id="retry-btn">重试</button>
    </div>
  `;

  const retryBtn = grid.querySelector('#retry-btn');
  if (retryBtn && typeof retryFn === 'function') {
    retryBtn.addEventListener('click', retryFn);
  }
}

/**
 * 初始化项目区块，管理 LoadingState 状态流转
 * @param {string} githubUsername
 */
function initProjects(githubUsername) {
  loadingState = 'loading';
  showSkeleton(6);

  const load = () => {
    loadingState = 'loading';
    showSkeleton(6);

    fetchRepositories(githubUsername)
      .then(repos => {
        loadingState = 'success';
        const filtered = filterAndSort(repos, 12);
        renderCards(filtered);
      })
      .catch(err => {
        loadingState = 'error';
        let message;
        if (err && err.type === 'rate_limit') {
          message = '请求过于频繁，请稍后再试。';
          showError(message, null);
        } else if (err && err.type === 'http_error') {
          message = `加载项目失败（HTTP ${err.status}）。`;
          showError(message, load);
        } else {
          message = '加载项目失败，请检查网络连接。';
          showError(message, load);
        }
      });
  };

  load();
}

/**
 * 转义 HTML 特殊字符，防止 XSS
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
