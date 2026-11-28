import { getProducts, getProductsByCategory, searchProducts } from '@/api/products-api';
import { el } from '@/helpers/el';
import type { Product } from '@/types/product.types';
import { ProductCard } from './product';

export function HomePage(): HTMLElement {
  let skip = 0;
  const limit = 24;
  let activeCategory: string | null = null;
  let searchQuery = '';

  const sectionTitle = el(
    'h2',
    { className: 'text-xl sm:text-2xl font-bold text-gray-900 mb-5' },
    'All products',
  );

  const gridContainer = el('div', {
    className:
      'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8',
  });

  const loadMoreBtn = el(
    'button',
    {
      type: 'button',
      className:
        'hidden mx-auto mt-8 px-6 py-2.5 rounded-xl bg-[#f3e8ff] hover:bg-[#e9d5ff] text-[#a73afd] font-semibold text-sm transition-colors cursor-pointer',
      onclick: () => loadProducts(true),
    },
    'Show more',
  );

  function renderProducts(products: Product[], append = false): void {
    if (!append) {
      gridContainer.replaceChildren();
    }

    if (products.length === 0 && !append) {
      gridContainer.append(
        el(
          'p',
          { className: 'col-span-full text-center py-12 text-gray-500 text-base' },
          'No products found',
        ),
      );
      return;
    }

    const cards = products.map((product) =>
      ProductCard(
        product,
        { cartQuantity: 0, isFavorite: false },
        {
          onAddToCart: (id) => {
            window.dispatchEvent(new CustomEvent('app:cart-add', { detail: id }));
          },
          onUpdateQuantity: (id, quantity) => {
            window.dispatchEvent(new CustomEvent('app:cart-update', { detail: { id, quantity } }));
          },
          onToggleFavorite: (id) => {
            window.dispatchEvent(new CustomEvent('app:favorite-toggle', { detail: id }));
          },
          onCardClick: (id) => {
            window.dispatchEvent(new CustomEvent('app:navigate', { detail: `/product/${id}` }));
          },
        },
      ),
    );

    gridContainer.append(...cards);
  }

  async function loadProducts(append = false): Promise<void> {
    if (!append) {
      skip = 0;
      gridContainer.classList.add('opacity-50', 'pointer-events-none');
    }

    try {
      let response;

      if (searchQuery) {
        response = await searchProducts(searchQuery);
        sectionTitle.textContent = `Search results for «${searchQuery}»`;
        loadMoreBtn.classList.add('hidden');
      } else if (activeCategory) {
        response = await getProductsByCategory(activeCategory);
        sectionTitle.textContent = `Catgory: ${activeCategory}`;
        loadMoreBtn.classList.add('hidden');
      } else {
        response = await getProducts(limit, skip);
        sectionTitle.textContent = 'All products';
        skip += limit;
        loadMoreBtn.classList.toggle('hidden', skip >= response.total);
      }

      renderProducts(response.products, append);
    } catch (error) {
      console.error(error);
      gridContainer.replaceChildren(
        el(
          'p',
          { className: 'col-span-full text-center py-12 text-red-500' },
          'Unable to load products. Try again.',
        ),
      );
    } finally {
      gridContainer.classList.remove('opacity-50', 'pointer-events-none');
    }
  }

  const handleSearchEvent = (event: Event): void => {
    const query = (event as CustomEvent<string>).detail;
    searchQuery = query;
    activeCategory = null;
    loadProducts(false);
  };

  const handleCategoryEvent = (event: Event): void => {
    const categorySlug = (event as CustomEvent<string | null>).detail;
    activeCategory = categorySlug;
    searchQuery = '';
    loadProducts(false);
  };

  window.addEventListener('app:search', handleSearchEvent);
  window.addEventListener('app:category-select', handleCategoryEvent);

  loadProducts(false);

  return el(
    'main',
    { className: 'max-w-[1440px] mx-auto px-3 sm:px-6 py-6 flex flex-col' },
    sectionTitle,
    gridContainer,
    loadMoreBtn,
  );
}
