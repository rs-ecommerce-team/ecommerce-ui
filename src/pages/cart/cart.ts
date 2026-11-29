import { el } from '@/helpers/el';
import { store } from '@/store/store';
import type { CartItem } from '@/types/store.types';

export function CartPage(): HTMLElement {
  let ordered = false;
  let isOrdering = false;
  const container = el('main', { className: 'max-w-[1200px] mx-auto px-4 py-6' });

  function renderCartItem({ product, quantity }: CartItem): HTMLElement {
    const unitPrice = product.price * (1 - product.discountPercentage / 100);
    const isFav = store.isFavorite(product.id);

    return el(
      'article',
      { className: 'flex gap-4 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm' },
      el('img', {
        src: product.thumbnail,
        alt: product.title,
        className:
          'w-24 h-24 object-contain rounded-xl bg-gray-50 p-2 cursor-pointer flex-shrink-0',
        onclick: () =>
          window.dispatchEvent(
            new CustomEvent('app:navigate', { detail: `/product/${product.id}` }),
          ),
      }),
      el(
        'div',
        { className: 'flex-1 min-w-0 flex flex-col justify-between' },
        el(
          'div',
          {},
          product.brand
            ? el('span', { className: 'text-xs font-bold text-[#a73afd] uppercase' }, product.brand)
            : null,
          el(
            'h3',
            {
              className: 'font-bold text-gray-900 truncate cursor-pointer hover:text-[#a73afd]',
              onclick: () =>
                window.dispatchEvent(
                  new CustomEvent('app:navigate', { detail: `/product/${product.id}` }),
                ),
            },
            product.title,
          ),
          el('p', { className: 'text-xs text-gray-400 mt-0.5' }, `In stock: ${product.stock} pcs`),
        ),
        el(
          'div',
          { className: 'flex items-center gap-3 mt-2' },
          el(
            'button',
            {
              type: 'button',
              title: 'Toggle favorite',
              className: 'text-base cursor-pointer hover:scale-110 transition-transform',
              onclick: () => store.toggleFavorite(product.id),
            },
            isFav ? '💜' : '🤍',
          ),
          el(
            'button',
            {
              type: 'button',
              title: 'Remove item',
              className: 'text-base text-gray-400 hover:text-red-500 cursor-pointer',
              onclick: () => store.removeFromCart(product.id),
            },
            '🗑️',
          ),
        ),
      ),
      el(
        'div',
        { className: 'flex flex-col items-end justify-between' },
        el(
          'div',
          { className: 'text-right' },
          el(
            'div',
            { className: 'text-base sm:text-lg font-extrabold text-[#cb11ab]' },
            `${(unitPrice * quantity).toFixed(2)} $`,
          ),
          product.discountPercentage > 0
            ? el(
                'del',
                { className: 'text-xs text-gray-400' },
                `${(product.price * quantity).toFixed(2)} $`,
              )
            : null,
        ),
        el(
          'div',
          { className: 'flex items-center gap-1.5 border border-gray-200 rounded-xl p-1' },
          el(
            'button',
            {
              type: 'button',
              className: 'w-7 h-7 rounded-lg bg-[#f3e8ff] text-[#a73afd] font-bold cursor-pointer',
              onclick: () => store.updateCartQuantity(product.id, quantity - 1),
            },
            '−',
          ),
          el('span', { className: 'w-6 text-center text-sm font-bold' }, String(quantity)),
          el(
            'button',
            {
              type: 'button',
              disabled: quantity >= product.stock,
              className:
                'w-7 h-7 rounded-lg bg-[#f3e8ff] text-[#a73afd] font-bold disabled:opacity-40 cursor-pointer',
              onclick: () => store.updateCartQuantity(product.id, quantity + 1),
            },
            '+',
          ),
        ),
      ),
    );
  }

  function render(): void {
    const { cart } = store.getState();

    if (cart.length === 0) {
      container.replaceChildren(
        el(
          'div',
          { className: 'max-w-md mx-auto my-12 p-8 rounded-3xl bg-white text-center shadow-sm' },
          el('div', { className: 'text-5xl mb-3' }, ordered ? '🎉' : '🛒'),
          el(
            'h2',
            { className: 'text-xl font-bold text-gray-900 mb-4' },
            ordered ? 'Order placed successfully!' : 'Your cart is empty',
          ),
          el(
            'button',
            {
              type: 'button',
              className:
                'px-6 py-2.5 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] text-white text-sm font-semibold cursor-pointer',
              onclick: () => {
                ordered = false;
                window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/' }));
              },
            },
            'Go to home',
          ),
        ),
      );
      return;
    }

    const totalCount = store.getTotalCartCount();
    const rawTotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const finalTotal = cart.reduce(
      (sum, i) => sum + i.product.price * (1 - i.product.discountPercentage / 100) * i.quantity,
      0,
    );

    const summary = el(
      'aside',
      {
        className:
          'lg:col-span-4 sticky top-24 p-6 rounded-3xl bg-white border border-gray-100 shadow-md flex flex-col gap-3',
      },
      el('h2', { className: 'text-lg font-extrabold text-gray-900' }, 'Summary'),
      el(
        'div',
        { className: 'flex justify-between text-sm text-gray-600' },
        el('span', {}, `Items (${totalCount})`),
        el('span', {}, `${rawTotal.toFixed(2)} $`),
      ),
      el(
        'div',
        { className: 'flex justify-between items-baseline pt-3 border-t border-gray-100' },
        el('span', { className: 'font-bold' }, 'Total'),
        el(
          'span',
          { className: 'text-2xl font-extrabold text-[#cb11ab]' },
          `${finalTotal.toFixed(2)} $`,
        ),
      ),
      el(
        'button',
        {
          type: 'button',
          disabled: isOrdering,
          className:
            'w-full mt-2 py-3 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] text-white font-bold cursor-pointer disabled:opacity-50',
          onclick: () => {
            store.requireAuth(async () => {
              if (isOrdering) return;
              isOrdering = true;
              render();
              try {
                await store.clearCart();
                ordered = true;
              } catch (err) {
                console.error('Order failed:', err);
              } finally {
                isOrdering = false;
                render();
              }
            });
          },
        },
        isOrdering ? 'Processing...' : 'Order',
      ),
    );

    container.replaceChildren(
      el('h1', { className: 'text-2xl font-extrabold text-gray-900 mb-6' }, `Cart (${totalCount})`),
      el(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' },
        el('div', { className: 'lg:col-span-8 flex flex-col gap-3' }, ...cart.map(renderCartItem)),
        summary,
      ),
    );
  }

  store.subscribe(render);
  store.syncCartWithServer();

  return container;
}
