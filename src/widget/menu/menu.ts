import { getCategories } from '@/api/products-api';
import { el } from '@/helpers/el';
import type { UrlPath } from '@/routing/routes';
import type { Category } from '@/types/product.types';

export function CategoryDrawer(navigate: (path: UrlPath) => void): HTMLElement {
  let isOpen = false;
  let isLoaded = false;

  const listContainer = el(
    'div',
    { className: 'flex flex-col gap-1 p-3 overflow-y-auto h-[calc(100%-60px)]' },
    el('p', { className: 'text-sm text-gray-400 p-3' }, 'Loading categories...'),
  );

  function setOpen(nextState: boolean): void {
    isOpen = nextState;
    overlay.classList.toggle('hidden', !isOpen);
    window.dispatchEvent(new CustomEvent('app:drawer-state', { detail: isOpen }));

    if (isOpen && !isLoaded) {
      loadCategories();
    }
  }

  async function loadCategories(): Promise<void> {
    try {
      const categories = await getCategories();
      isLoaded = true;

      const selectCategory = (slug: string | null): void => {
        setOpen(false);
        navigate('/');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('app:category-select', { detail: slug }));
        }, 0);
      };

      const allItem = el(
        'button',
        {
          type: 'button',
          className:
            'w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#a73afd] hover:bg-[#f3e8ff] transition-colors cursor-pointer',
          onclick: () => selectCategory(null),
        },
        'All products',
      );

      const categoryButtons = categories.map((cat: Category) =>
        el(
          'button',
          {
            type: 'button',
            className:
              'w-full text-left px-3.5 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-[#f3e8ff] hover:text-[#a73afd] capitalize transition-colors cursor-pointer',
            onclick: () => selectCategory(cat.slug),
          },
          cat.name,
        ),
      );

      listContainer.replaceChildren(allItem, ...categoryButtons);
    } catch {
      listContainer.replaceChildren(
        el('p', { className: 'text-sm text-red-500 p-3' }, 'Failed to load categories'),
      );
    }
  }

  const panel = el(
    'aside',
    {
      className: 'w-72 sm:w-80 h-full bg-white shadow-2xl flex flex-col',
      onclick: (e: MouseEvent) => e.stopPropagation(),
    },
    el(
      'div',
      { className: 'flex items-center justify-between px-4 py-4 border-b border-gray-100' },
      el('h2', { className: 'text-lg font-bold text-gray-900' }, 'Catalog'),
      el(
        'button',
        {
          type: 'button',
          className:
            'w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer',
          onclick: () => setOpen(false),
        },
        '✕',
      ),
    ),
    listContainer,
  );

  const overlay = el(
    'div',
    {
      className: 'hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-[1px] pt-[68px]',
      onclick: () => setOpen(false),
    },
    panel,
  );

  window.addEventListener('app:drawer-toggle', (e: Event) => {
    setOpen((e as CustomEvent<boolean>).detail);
  });

  return overlay;
}
