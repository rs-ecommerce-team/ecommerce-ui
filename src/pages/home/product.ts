import { el } from '@/helpers/el';
import type { Product } from '@/types/product.types';

export type ProductCardActions = {
  onAddToCart: (id: number) => void;
  onCardClick: (id: number) => void;
};

export function ProductCard(product: Product, actions: ProductCardActions): HTMLElement {
  const discountedPrice = (product.price * (1 - product.discountPercentage / 100)).toFixed(2);

  return el(
    'article',
    {
      className: 'product-card',
      onclick: (): void => actions.onCardClick(product.id),
    },
    el(
      'div',
      { className: 'product-card__image-wrap' },
      el('img', {
        src: product.thumbnail,
        alt: product.title,
        loading: 'lazy',
        className: 'product-card__img',
      }),
      product.discountPercentage > 0 &&
        el(
          'span',
          { className: 'product-card__badge' },
          `-${Math.round(product.discountPercentage)}%`,
        ),
    ),
    el(
      'div',
      { className: 'product-card__prices' },
      el('span', { className: 'product-card__price-new' }, `${discountedPrice} $`),
      el('del', { className: 'product-card__price-old' }, `${product.price} $`),
    ),
    el(
      'div',
      { className: 'product-card__title' },
      product.brand ? el('strong', {}, `${product.brand} / `) : null,
      product.title,
    ),
    el('div', { className: 'product-card__rating' }, `★ ${product.rating.toFixed(1)}`),
    el(
      'button',
      {
        className: 'product-card__btn',
        onclick: (e: MouseEvent): void => {
          e.stopPropagation(); // не открываем страницу товара при клике на «В корзину»
          actions.onAddToCart(product.id);
        },
      },
      'В корзину',
    ),
  );
}
