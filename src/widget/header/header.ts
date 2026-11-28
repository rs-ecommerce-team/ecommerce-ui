import { el } from '@/helpers/el';

export type HeaderUser = {
  username: string;
  firstName?: string;
} | null;

export function Header(): HTMLElement {
  let isDrawerOpen = false;
  let cartCount = 0;
  let currentUser: HeaderUser = null;

  const logoBtn = el(
    'button',
    {
      type: 'button',
      className:
        'text-2xl sm:text-3xl font-extrabold tracking-tight text-white hover:opacity-90 transition-opacity cursor-pointer select-none',
      onclick: () => {
        searchInput.value = '';
        window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/' }));
        window.dispatchEvent(new CustomEvent('app:category-select', { detail: null }));
      },
    },
    'RsShop',
  );

  const burgerIcon = el('span', { className: 'text-2xl leading-none' }, '☰');
  const burgerBtn = el(
    'button',
    {
      type: 'button',
      ariaLabel: 'Open category menu',
      className:
        'w-11 h-11 flex items-center justify-center rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex-shrink-0',
      onclick: () => {
        isDrawerOpen = !isDrawerOpen;
        burgerIcon.textContent = isDrawerOpen ? '✕' : '☰';
        window.dispatchEvent(new CustomEvent('app:drawer-toggle', { detail: isDrawerOpen }));
      },
    },
    burgerIcon,
  );

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Find on RsShop',
    className:
      'w-full h-11 pl-4 pr-24 rounded-2xl bg-white text-gray-900 placeholder-gray-400 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-white/60 shadow-inner',
  });

  const searchBtn = el(
    'button',
    {
      type: 'submit',
      className:
        'absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] text-white text-sm font-semibold transition-colors cursor-pointer',
    },
    'Search',
  );

  const searchForm = el(
    'form',
    {
      className: 'relative flex-1 max-w-3xl',
      onsubmit: (e: Event) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/' }));
        window.dispatchEvent(new CustomEvent('app:search', { detail: query }));
      },
    },
    searchInput,
    searchBtn,
  );

  const userSlot = el('div', { className: 'flex items-center' });

  function renderUserSlot(): void {
    if (!currentUser) {
      const loginBtn = el(
        'button',
        {
          type: 'button',
          className:
            'flex flex-col items-center justify-center px-2.5 py-1 rounded-xl text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer',
          onclick: () =>
            window.dispatchEvent(new CustomEvent('app:auth-open', { detail: 'login' })),
        },
        el('span', { className: 'text-xl leading-none mb-0.5' }, '👤'),
        el('span', { className: 'text-xs font-medium' }, 'Lg in'),
      );
      userSlot.replaceChildren(loginBtn);
      return;
    }

    const displayName = currentUser.firstName || currentUser.username;
    const profileControls = el(
      'div',
      { className: 'flex items-center gap-2' },
      el(
        'button',
        {
          type: 'button',
          className:
            'flex flex-col items-center justify-center px-2.5 py-1 rounded-xl text-white hover:bg-white/10 transition-colors cursor-pointer',
          onclick: () =>
            window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/profile' })),
        },
        el('span', { className: 'text-xl leading-none mb-0.5' }, '💜'),
        el('span', { className: 'text-xs font-semibold max-w-[80px] truncate' }, displayName),
      ),
      el(
        'button',
        {
          type: 'button',
          title: 'Выйти',
          className:
            'px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs cursor-pointer',
          onclick: () => window.dispatchEvent(new CustomEvent('app:logout')),
        },
        'Выйти',
      ),
    );
    userSlot.replaceChildren(profileControls);
  }

  renderUserSlot();

  const cartBadge = el(
    'span',
    {
      className:
        'hidden absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#cb11ab] border border-white text-white text-[11px] font-bold flex items-center justify-center',
    },
    '0',
  );

  const cartBtn = el(
    'button',
    {
      type: 'button',
      className:
        'relative flex flex-col items-center justify-center px-2.5 py-1 rounded-xl text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer',
      onclick: () => window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/cart' })),
    },
    cartBadge,
    el('span', { className: 'text-xl leading-none mb-0.5' }, '🛒'),
    el('span', { className: 'text-xs font-medium' }, 'Cart'),
  );

  window.addEventListener('app:drawer-state', (e: Event) => {
    isDrawerOpen = (e as CustomEvent<boolean>).detail;
    burgerIcon.textContent = isDrawerOpen ? '✕' : '☰';
  });

  window.addEventListener('app:cart-count-update', (e: Event) => {
    cartCount = (e as CustomEvent<number>).detail;
    cartBadge.textContent = String(cartCount);
    cartBadge.classList.toggle('hidden', cartCount <= 0);
  });

  window.addEventListener('app:auth-change', (e: Event) => {
    currentUser = (e as CustomEvent<HeaderUser>).detail;
    renderUserSlot();
  });

  return el(
    'header',
    {
      className:
        'sticky top-0 z-40 w-full bg-gradient-to-r from-[#cb11ab] via-[#8b1497] to-[#481173] shadow-md',
    },
    el(
      'div',
      {
        className:
          'max-w-[1440px] mx-auto px-3 sm:px-6 py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 sm:gap-5',
      },
      el('div', { className: 'flex items-center gap-3' }, burgerBtn, logoBtn),
      el(
        'div',
        { className: 'order-3 md:order-2 w-full md:flex-1 flex justify-center' },
        searchForm,
      ),
      el(
        'div',
        { className: 'order-2 md:order-3 flex items-center gap-1 sm:gap-2' },
        userSlot,
        cartBtn,
      ),
    ),
  );
}
