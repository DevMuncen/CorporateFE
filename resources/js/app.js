import 'preline';
import axios from 'axios';

window.axios = axios;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

import './modal-picker';
import './alert';

// Global Toast Notification Helper
window.showToast = function(message, type = 'success') {
    if (window.Alert && typeof window.Alert.toast === 'function') {
        return window.Alert.toast(message, type);
    }
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-rose-600' : 'bg-blue-600');
    toast.className = `fixed bottom-5 right-5 z-[100] flex items-center px-4 py-3 rounded-lg shadow-xl text-white text-sm font-medium transition-opacity duration-300 ${bgClass}`;
    toast.innerHTML = `
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${type === 'success' ? 'M5 13l4 4L19 7' : 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'}"></path>
        </svg>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
};

// Global formatCurrency Helper (IDR)
window.formatCurrency = function(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
};

// Universal Sidebar Toggle Helper
window.toggleAnySidebar = function(e) {
    if (e) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    }
    const sidebar = document.getElementById('application-sidebar-brand');
    const pageWrapper = document.querySelector('.page-wrapper');
    if (!sidebar) return;

    // Clean up any stray backdrops or body locks
    document.querySelectorAll('.hs-overlay-backdrop').forEach(el => el.remove());
    document.body.classList.remove('overflow-hidden');
    document.body.style.overflow = '';

    const isDesktop = window.innerWidth >= 1280;
    if (isDesktop) {
        sidebar.classList.remove('hidden');
        sidebar.classList.remove('open', 'opened', 'hs-overlay-open');

        const isCollapsed = sidebar.classList.contains('desktop-sidebar-collapsed');
        if (isCollapsed) {
            sidebar.classList.remove('desktop-sidebar-collapsed');
            sidebar.style.transform = '';
            if (pageWrapper) {
                pageWrapper.style.marginLeft = '';
                pageWrapper.style.width = '';
            }
        } else {
            sidebar.classList.add('desktop-sidebar-collapsed');
            sidebar.style.transform = 'translateX(-100%)';
            if (pageWrapper) {
                pageWrapper.style.marginLeft = '0px';
                pageWrapper.style.width = '100%';
            }
        }
    } else {
        if (window.HSOverlay) {
            const isOpened = sidebar.classList.contains('open') || sidebar.classList.contains('hs-overlay-open');
            if (isOpened) {
                window.HSOverlay.close(sidebar);
            } else {
                sidebar.classList.remove('hidden');
                window.HSOverlay.open(sidebar);
            }
        } else {
            sidebar.classList.toggle('-translate-x-full');
            sidebar.classList.toggle('translate-x-0');
        }
    }
};
window.toggleDesktopSidebar = window.toggleAnySidebar;

// Desktop breakpoint safeguard on window resize
window.addEventListener('resize', () => {
    const sidebar = document.getElementById('application-sidebar-brand');
    const pageWrapper = document.querySelector('.page-wrapper');
    if (!sidebar) return;

    if (window.innerWidth >= 1280) {
        sidebar.classList.remove('hidden');
        sidebar.classList.remove('open', 'opened', 'hs-overlay-open');
        document.querySelectorAll('.hs-overlay-backdrop').forEach(el => el.remove());
        document.body.classList.remove('overflow-hidden');
        document.body.style.overflow = '';

        if (!sidebar.classList.contains('desktop-sidebar-collapsed')) {
            sidebar.style.transform = '';
            if (pageWrapper) {
                pageWrapper.style.marginLeft = '';
                pageWrapper.style.width = '';
            }
        }
    }
});

// Global safeguard against Preline backdrop locking screens on any device or viewport
function cleanupAllBackdrops() {
    const backdrops = document.querySelectorAll('.hs-overlay-backdrop, [data-hs-overlay-backdrop-template], .hs-overlay-backdrop-open');
    if (backdrops.length > 0) {
        backdrops.forEach(el => el.remove());
    }
    if (!document.querySelector('.has-modal-open') && !document.querySelector('[id^="modal-"]:not([style*="display: none"]):not(.hidden)')) {
        document.body.classList.remove('overflow-hidden');
        document.body.style.overflow = '';
    }
}

window.cleanupAllBackdrops = cleanupAllBackdrops;
window.addEventListener('resize', cleanupAllBackdrops);
window.addEventListener('click', () => setTimeout(cleanupAllBackdrops, 20));
setInterval(cleanupAllBackdrops, 500);

// MutationObserver to automatically and immediately remove any injected hs-overlay-backdrop
const backdropObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
        for (const node of m.addedNodes) {
            if (node.nodeType === 1) {
                if (node.classList?.contains('hs-overlay-backdrop') || node.hasAttribute?.('data-hs-overlay-backdrop-template')) {
                    node.remove();
                    cleanupAllBackdrops();
                }
            }
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    if (window.HSStaticMethods) {
        window.HSStaticMethods.autoInit();
    }
    cleanupAllBackdrops();
    if (document.body) {
        backdropObserver.observe(document.body, { childList: true, subtree: true });
    }

    // Explicit Dark / Light Mode Toggle Handlers
    const darkBtn = document.getElementById('dark-layout');
    const lightBtn = document.getElementById('light-layout');

    function applyThemeMode(mode) {
        const html = document.documentElement;
        if (mode === 'dark') {
            html.classList.add('dark');
            html.classList.remove('light');
            localStorage.setItem('hs_theme', 'dark');
            if (darkBtn) {
                darkBtn.classList.add('hidden');
                darkBtn.classList.remove('flex');
            }
            if (lightBtn) {
                lightBtn.classList.remove('hidden');
                lightBtn.classList.add('flex');
            }
        } else {
            html.classList.remove('dark');
            html.classList.add('light');
            localStorage.setItem('hs_theme', 'light');
            if (lightBtn) {
                lightBtn.classList.add('hidden');
                lightBtn.classList.remove('flex');
            }
            if (darkBtn) {
                darkBtn.classList.remove('hidden');
                darkBtn.classList.add('flex');
            }
        }
    }

    const currentTheme = localStorage.getItem('hs_theme') === 'dark' || document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    applyThemeMode(currentTheme);

    if (darkBtn) {
        darkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            applyThemeMode('dark');
        });
    }
    if (lightBtn) {
        lightBtn.addEventListener('click', (e) => {
            e.preventDefault();
            applyThemeMode('light');
        });
    }
});

window.paginateArray = function (items, page = 1, perPage = 15) {
    const list = Array.isArray(items) ? items : [];
    const total = list.length;
    const size = Math.max(1, Number(perPage) || 15);
    const lastPage = Math.max(1, Math.ceil(total / size));
    const currentPage = Math.min(Math.max(1, Number(page) || 1), lastPage);
    const start = (currentPage - 1) * size;
    return {
        items: list.slice(start, start + size),
        meta: {
            current_page: currentPage,
            last_page: lastPage,
            per_page: size,
            total,
            from: total === 0 ? 0 : start + 1,
            to: total === 0 ? 0 : Math.min(start + size, total),
        },
    };
};

window.renderTablePagination = function (containerOrId, meta, onPageChange, itemLabel = 'data') {
    const container = typeof containerOrId === 'string' ? document.getElementById(containerOrId) : containerOrId;
    if (!container || !meta) return;
    const total = Number(meta.total ?? 0);
    const perPage = Number(meta.per_page ?? 15);
    const currentPage = Number(meta.current_page ?? 1);
    const lastPage = Math.max(1, Number(meta.last_page ?? Math.ceil(total / perPage)) || 1);
    const from = meta.from ?? (total === 0 ? 0 : (currentPage - 1) * perPage + 1);
    const to = meta.to ?? (total === 0 ? 0 : Math.min(currentPage * perPage, total));
    const pages = [];
    for (let p = 1; p <= lastPage; p++) {
        if (p === 1 || p === lastPage || Math.abs(p - currentPage) <= 1) pages.push(p);
        else if (pages[pages.length - 1] !== '...') pages.push('...');
    }
    container.innerHTML = `
        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <div>Menampilkan <span class="font-semibold text-slate-800 dark:text-slate-200">${from}–${to}</span> dari <span class="font-semibold text-slate-800 dark:text-slate-200">${total}</span> ${itemLabel}</div>
            <div class="inline-flex items-center gap-1 flex-wrap">
                <button type="button" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium">Prev</button>
                ${pages.map(p => p === '...' ? '<span class="px-1.5 text-slate-400">...</span>' : `<button type="button" data-page="${p}" class="px-2.5 py-1 rounded-lg border font-semibold ${p === currentPage ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50'}">${p}</button>`).join('')}
                <button type="button" data-page="${currentPage + 1}" ${currentPage >= lastPage ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium">Next</button>
            </div>
        </div>
    `;
    container.querySelectorAll('button[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
            const p = Number(btn.getAttribute('data-page'));
            if (!btn.disabled && p >= 1 && p <= lastPage && p !== currentPage && typeof onPageChange === 'function') onPageChange(p);
        });
    });
};
