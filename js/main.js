/**
 * 毛公窑1875 官网交互脚本
 * 功能：移动导航、滚动头部状态、显现动画、返回顶部、平滑锚点
 * 全部使用原生 JS，无外部依赖
 */
(function () {
  'use strict';

  // ---------- 移动端导航 ----------
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const header = document.getElementById('header');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? '关闭菜单' : '打开菜单');
    });

    // 点击导航链接后关闭菜单（含 "联系我们"）
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', '打开菜单');
      });
    });
  }

  // ---------- 滚动时头部样式 & 返回顶部按钮 ----------
  const backToTop = document.getElementById('backToTop');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', y > 600);
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll(); // 初始化

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- 滚动显现动画（IntersectionObserver） ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el, index) {
      // 同一容器内错开出现，形成节奏
      el.style.transitionDelay = (index % 3) * 90 + 'ms';
      observer.observe(el);
    });
  } else {
    // 不支持 IO 的浏览器直接显示
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  // ---------- 优雅降级：锚点平滑滚动（兼容旧浏览器） ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId.length < 2) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', targetId);
    });
  });
})();
