import { el } from '@/helpers/el';
import { store } from '@/store/store';
import type { Product } from '@/types/product.types';

export type ProductCardActions = {
  onAddToCart: (product: Product) => boolean;
  onUpdateQuantity: (id: number, quantity: number) => void;
  onToggleFavorite: (id: number) => void;
  onCardClick: (id: number) => void;
};

export type ProductCardState = {
  cartQuantity: number;
  isFavorite: boolean;
};

export function ProductCard(
  product: Product,
  initialState: ProductCardState,
  actions: ProductCardActions,
): HTMLElement {
  let { cartQuantity, isFavorite } = initialState;

  const discountedPrice = (product.price * (1 - product.discountPercentage / 100)).toFixed(2);
  const reviewsCount = product.reviews?.length ?? 0;

  const favBtn = el(
    'button',
    {
      type: 'button',
      className:
        'absolute top-2.5 right-2.5 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white shadow-sm transition-colors cursor-pointer',
      title: 'В избранное',
      onclick: (e: MouseEvent): void => {
        e.stopPropagation();
        isFavorite = !isFavorite;
        favBtn.textContent = isFavorite ? '💜' : '🤍';
        actions.onToggleFavorite(product.id);
      },
    },
    isFavorite ? '💜' : '🤍',
  );

  const actionWrap = el('div', { className: 'mt-auto pt-2' });

  function renderActionControl(): void {
    if (cartQuantity <= 0) {
      const addBtn = el(
        'button',
        {
          type: 'button',
          disabled: product.stock === 0,
          className:
            product.stock === 0
              ? 'w-full py-2 px-3 rounded-xl bg-gray-200 text-gray-500 text-sm font-semibold cursor-not-allowed'
              : 'w-full py-2 px-3 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer',
          onclick: (e: MouseEvent): void => {
            e.stopPropagation();
            const added = actions.onAddToCart(product);
            if (!added) return;

            cartQuantity = 1;
            renderActionControl();
          },
        },
        product.stock === 0 ? 'Нет в наличии' : 'В корзину',
      );
      actionWrap.replaceChildren(addBtn);
      return;
    }

    const minusBtn = el(
      'button',
      {
        type: 'button',
        className:
          'w-9 h-8 flex items-center justify-center rounded-lg bg-[#f3e8ff] hover:bg-[#e9d5ff] text-[#a73afd] font-bold text-base cursor-pointer',
        onclick: (e: MouseEvent): void => {
          e.stopPropagation();
          cartQuantity -= 1;
          renderActionControl();
          actions.onUpdateQuantity(product.id, cartQuantity);
        },
      },
      '−',
    );

    const countLabel = el(
      'span',
      { className: 'text-sm font-semibold text-gray-900 select-none' },
      String(cartQuantity),
    );

    const isMax = cartQuantity >= product.stock;
    const plusBtn = el(
      'button',
      {
        type: 'button',
        disabled: isMax,
        className: `w-9 h-8 flex items-center justify-center rounded-lg font-bold text-base ${
          isMax
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-[#f3e8ff] hover:bg-[#e9d5ff] text-[#a73afd] cursor-pointer'
        }`,
        onclick: (e: MouseEvent): void => {
          e.stopPropagation();
          if (isMax) return;
          cartQuantity += 1;
          renderActionControl();
          actions.onUpdateQuantity(product.id, cartQuantity);
        },
      },
      '+',
    );

    const counter = el(
      'div',
      {
        className:
          'flex items-center justify-between w-full border border-[#a73afd]/30 rounded-xl p-0.5 bg-white',
      },
      minusBtn,
      countLabel,
      plusBtn,
    );

    actionWrap.replaceChildren(counter);
  }

  renderActionControl();

  store.subscribe(() => {
    const actualQty = store.getCartItemQuantity(product.id);
    const actualFav = store.isFavorite(product.id);

    if (actualQty !== cartQuantity) {
      cartQuantity = actualQty;
      renderActionControl();
    }
    if (actualFav !== isFavorite) {
      isFavorite = actualFav;
      favBtn.textContent = isFavorite ? '💜' : '🤍';
    }
  });

  return el(
    'article',
    {
      className:
        'group flex flex-col bg-white rounded-2xl p-2.5 transition-shadow hover:shadow-lg cursor-pointer relative',
      onclick: (): void => actions.onCardClick(product.id),
    },
    el(
      'div',
      { className: 'relative aspect-[3/4] w-full rounded-xl bg-gray-100 overflow-hidden mb-2.5' },
      favBtn,
      el('img', {
        src: product.thumbnail,
        alt: product.title,
        loading: 'lazy',
        className:
          'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300',
      }),
      product.discountPercentage > 0 &&
        el(
          'span',
          {
            className:
              'absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md bg-[#cb11ab] text-white text-xs font-bold',
          },
          `-${Math.round(product.discountPercentage)}%`,
        ),
    ),
    el(
      'div',
      { className: 'flex items-baseline gap-2 mb-1' },
      el(
        'span',
        { className: 'text-base sm:text-lg font-extrabold text-[#cb11ab]' },
        `${discountedPrice} $`,
      ),
      product.discountPercentage > 0 &&
        el('del', { className: 'text-xs text-gray-400' }, `${product.price} $`),
    ),
    el(
      'div',
      {
        className: 'text-xs sm:text-sm text-gray-800 truncate mb-1',
        title: `${product.brand ? `${product.brand} / ` : ''}${product.title}`,
      },
      product.brand
        ? el('strong', { className: 'font-semibold text-gray-900' }, `${product.brand} / `)
        : null,
      el('span', { className: 'text-gray-600' }, product.title),
    ),
    el(
      'div',
      { className: 'flex items-center gap-1 text-xs text-gray-500 mb-1' },
      el('span', { className: 'text-amber-400 text-sm' }, '★'),
      el('span', { className: 'font-semibold text-gray-800' }, product.rating.toFixed(1)),
      el('span', {}, `• ${reviewsCount} отзывов`),
    ),
    actionWrap,
  );
}
