import { getProductById } from '@/api/products-api';
import { el } from '@/helpers/el';
import { store } from '@/store/store';
import type { Review } from '@/types/product.types';

export function ProductPage(params?: Record<string, string>): HTMLElement {
  const productId = params?.id ?? window.location.pathname.split('/').pop() ?? '';
  const container = el(
    'main',
    { className: 'max-w-[1200px] mx-auto px-4 py-6' },
    el('p', { className: 'text-center py-12 text-gray-500' }, 'Loading...'),
  );

  async function init(): Promise<void> {
    try {
      const product = await getProductById(productId);
      const discountedPrice = (product.price * (1 - product.discountPercentage / 100)).toFixed(2);
      const reviews = product.reviews ?? [];
      let qty = store.getCartItemQuantity(product.id);

      const breadcrumbs = el(
        'nav',
        { className: 'flex flex-wrap gap-1.5 text-xs sm:text-sm text-gray-500 mb-6' },
        el(
          'button',
          {
            className: 'hover:text-[#a73afd] cursor-pointer',
            onclick: () => window.dispatchEvent(new CustomEvent('app:navigate', { detail: '/' })),
          },
          'Home',
        ),
        ' / ',
        el('span', { className: 'capitalize' }, product.category),
        product.brand ? ` / ${product.brand}` : null,
        ` / ${product.title}`,
      );

      const specsList: [string, string][] = [
        ['SKU', product.sku || String(product.id)],
        ['Category', product.category],
        ['Weight', `${product.weight} kg`],
        [
          'Dimensions',
          product.dimensions
            ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`
            : '—',
        ],
        ['Warranty', product.warrantyInformation || '—'],
        ['Availability', product.availabilityStatus || 'Available'],
      ];

      const specsTable = el(
        'table',
        { className: 'w-full max-w-md text-sm my-4 border-collapse' },
        el(
          'tbody',
          {},
          ...specsList.map(([label, value]) =>
            el(
              'tr',
              { className: 'border-b border-gray-100' },
              el('td', { className: 'py-2 pr-4 text-gray-400 w-40' }, label),
              el('td', { className: 'py-2 text-gray-800 font-medium' }, value),
            ),
          ),
        ),
      );

      const cartWrap = el('div', { className: 'mt-4 w-full max-w-[240px]' });

      function renderCartBtn(): void {
        if (qty === 0) {
          cartWrap.replaceChildren(
            el(
              'button',
              {
                disabled: product.stock === 0,
                className:
                  product.stock === 0
                    ? 'w-full py-3 rounded-xl bg-gray-200 text-gray-500 font-semibold cursor-not-allowed'
                    : 'w-full py-3 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] text-white font-semibold cursor-pointer',
                onclick: () => {
                  const added = store.tryAddToCart(product);
                  if (!added) return;

                  qty = 1;
                  renderCartBtn();
                },
              },
              product.stock === 0 ? 'Out of stock' : 'Add to cart',
            ),
          );
          return;
        }

        const updateQty = (next: number): void => {
          store.updateCartQuantity(product.id, next);
          qty = store.getCartItemQuantity(product.id);
          renderCartBtn();
        };

        cartWrap.replaceChildren(
          el(
            'div',
            {
              className:
                'flex items-center justify-between border border-[#a73afd] rounded-xl p-1 bg-white',
            },
            el(
              'button',
              {
                className:
                  'w-10 h-9 rounded-lg bg-[#f3e8ff] text-[#a73afd] font-bold cursor-pointer',
                onclick: () => updateQty(qty - 1),
              },
              '−',
            ),
            el('span', { className: 'font-semibold text-sm' }, `${qty} In cart`),
            el(
              'button',
              {
                disabled: qty >= product.stock,
                className:
                  'w-10 h-9 rounded-lg bg-[#f3e8ff] text-[#a73afd] font-bold disabled:opacity-40 cursor-pointer',
                onclick: () => updateQty(qty + 1),
              },
              '+',
            ),
          ),
        );
      }

      renderCartBtn();

      store.subscribe(() => {
        const actualQty = store.getCartItemQuantity(product.id);
        if (actualQty !== qty) {
          qty = actualQty;
          renderCartBtn();
        }
      });

      const reviewsSection = el(
        'section',
        { className: 'mt-10 pt-6 border-t border-gray-200' },
        el('h2', { className: 'text-lg font-bold mb-4' }, `Reviews (${reviews.length})`),
        reviews.length === 0
          ? el('p', { className: 'text-sm text-gray-500' }, 'No reviews yet')
          : el(
              'div',
              { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
              ...reviews.map((rev: Review) =>
                el(
                  'div',
                  { className: 'p-4 rounded-xl bg-gray-50 text-sm' },
                  el(
                    'div',
                    { className: 'flex justify-between font-semibold mb-1' },
                    el('span', {}, rev.reviewerName),
                    el('span', { className: 'text-amber-400' }, `★ ${rev.rating}`),
                  ),
                  el(
                    'div',
                    { className: 'text-xs text-gray-400 mb-2' },
                    new Date(rev.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }),
                  ),
                  el('p', { className: 'text-gray-700' }, rev.comment),
                ),
              ),
            ),
      );

      const mainBlock = el(
        'div',
        { className: 'grid grid-cols-1 md:grid-cols-2 gap-8 items-start' },
        el('img', {
          src: product.images?.[0] || product.thumbnail,
          alt: product.title,
          className: 'w-full aspect-square object-contain rounded-2xl bg-gray-50 p-4',
        }),
        el(
          'div',
          { className: 'flex flex-col' },
          product.brand
            ? el('span', { className: 'text-xs font-bold text-[#a73afd] uppercase' }, product.brand)
            : null,
          el('h1', { className: 'text-2xl font-bold text-gray-900 my-1' }, product.title),
          el(
            'div',
            { className: 'text-sm text-gray-500 mb-4' },
            `★ ${product.rating.toFixed(1)} • ${reviews.length} Reviews`,
          ),
          el(
            'div',
            { className: 'flex items-baseline gap-2.5' },
            el(
              'span',
              { className: 'text-2xl font-extrabold text-[#cb11ab]' },
              `${discountedPrice} $`,
            ),
            el('del', { className: 'text-sm text-gray-400' }, `${product.price} $`),
          ),
          cartWrap,
          specsTable,
          el('h3', { className: 'font-bold text-sm mt-2 mb-1' }, 'Description'),
          el('p', { className: 'text-sm text-gray-600 leading-relaxed' }, product.description),
        ),
      );

      container.replaceChildren(breadcrumbs, mainBlock, reviewsSection);
    } catch {
      container.replaceChildren(
        el('p', { className: 'text-center py-12 text-red-500' }, 'Error loading product'),
      );
    }
  }

  init();
  return container;
}
