// nav.js — 导航组件
// 职责：汉堡菜单、平滑滚动、滚动激活高亮

/** 移动端菜单是否展开 */
let isMenuOpen = false;

/** 当前激活区块的 ID */
let activeSection = '';

/**
 * 切换汉堡菜单展开/折叠状态
 */
function toggleMobileMenu() {
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger-btn');

  isMenuOpen = !isMenuOpen;
  nav.classList.toggle('nav--open', isMenuOpen);
  hamburger.setAttribute('aria-expanded', String(isMenuOpen));
}

/**
 * 平滑滚动至目标区块
 * @param {string} sectionId - 目标区块的 ID（不含 #）
 */
function scrollToSection(sectionId) {
  const target = document.getElementById(sectionId);
  if (!target) return;

  target.scrollIntoView({ behavior: 'smooth' });

  // 移动端自动关闭菜单
  if (isMenuOpen) {
    toggleMobileMenu();
  }
}

/**
 * 使用 IntersectionObserver 监听各区块可见性，更新激活导航项
 */
function updateActiveNavItem() {
  const sections = ['hero', 'about', 'projects', 'contact'];
  const links = document.querySelectorAll('.nav__link');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          activeSection = id;

          // 更新所有导航链接的激活状态
          links.forEach((link) => {
            const isActive = link.dataset.section === id;
            link.classList.toggle('nav__link--active', isActive);
          });
        }
      });
    },
    {
      // 当区块占视口 40% 以上时触发
      threshold: 0.4,
    }
  );

  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

/**
 * 初始化导航，绑定所有事件
 */
function initNav() {
  const hamburger = document.getElementById('hamburger-btn');
  const navLinks = document.querySelectorAll('.nav__link');

  // 汉堡菜单点击事件
  if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
  }

  // 导航链接点击：平滑滚动 + 移动端关闭菜单
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const sectionId = link.dataset.section;
      if (sectionId) {
        e.preventDefault();
        scrollToSection(sectionId);
      }
    });
  });

  // 启动滚动高亮监听
  updateActiveNavItem();
}

// DOM 加载完成后初始化
document.addEventListener('DOMContentLoaded', initNav);
