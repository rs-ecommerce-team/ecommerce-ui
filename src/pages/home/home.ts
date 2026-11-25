import {
  getCategories,
  getProducts,
  getProductsByCategory,
  searchProducts,
} from '@/api/products-service';
import { el } from '@/helpers/el';
import type { Category, Product } from '@/types/product.types';
import { ProductCard } from './product';

export function HomePage(): HTMLElement {
  let skip = 0;
  const limit = 20;
  let activeCategory: string | null = null;
  let searchQuery = '';

  const categoriesContainer = el('div', { className: 'category-pills' });
  const sectionTitle = el('h2', { className: 'section-title' }, 'Рекомендуем для вас');
  const gridContainer = el('div', { className: 'products-grid' });
  const loadMoreBtn = el(
    'button',
    {
      className: 'load-more-btn hidden',
      onclick: () => loadProducts(true),
    },
    'Показать ещё',
  );

  function renderProducts(products: Product[], append = false): void {
    if (!append) {
      gridContainer.replaceChildren();
    }

    if (products.length === 0 && !append) {
      gridContainer.append(el('p', { className: 'empty-state' }, 'Товары не найдены'));
      return;
    }

    const cards = products.map((product) =>
      ProductCard(product, {
        onAddToCart: (id) => {
          window.dispatchEvent(new CustomEvent('app:cart-add', { detail: id }));
        },
        onCardClick: (id) => {
          window.dispatchEvent(new CustomEvent('app:navigate', { detail: `/product/${id}` }));
        },
      }),
    );

    gridContainer.append(...cards);
  }

  async function loadProducts(append = false): Promise<void> {
    if (!append) {
      skip = 0;
      gridContainer.classList.add('loading');
    }

    try {
      let response;

      if (searchQuery) {
        response = await searchProducts(searchQuery);
        sectionTitle.textContent = `Результаты по запросу «${searchQuery}»`;
        loadMoreBtn.classList.add('hidden');
      } else if (activeCategory) {
        response = await getProductsByCategory(activeCategory);
        sectionTitle.textContent = `Категория: ${activeCategory}`;
        loadMoreBtn.classList.add('hidden');
      } else {
        response = await getProducts(limit, skip);
        sectionTitle.textContent = 'Хиты продаж';
        skip += limit;
        loadMoreBtn.classList.toggle('hidden', skip >= response.total);
      }

      renderProducts(response.products, append);
    } catch (error) {
      console.log(error);
      gridContainer.replaceChildren(el('p', { className: 'error' }, 'Ошибка загрузки товаров'));
    } finally {
      gridContainer.classList.remove('loading');
    }
  }

  async function loadCategories(): Promise<void> {
    const categories = await getCategories();

    const allPill = el(
      'button',
      {
        className: 'pill active',
        onclick: (e: Event) => {
          activeCategory = null;
          searchQuery = '';
          setActivePill(e.currentTarget as HTMLElement);
          loadProducts(false);
        },
      },
      'Все товары',
    );

    const categoryPills = categories.slice(0, 12).map((cat: Category) =>
      el(
        'button',
        {
          className: 'pill',
          onclick: (e: Event) => {
            activeCategory = cat.slug;
            searchQuery = '';
            setActivePill(e.currentTarget as HTMLElement);
            loadProducts(false);
          },
        },
        cat.name,
      ),
    );

    categoriesContainer.replaceChildren(allPill, ...categoryPills);
  }

  function setActivePill(target: HTMLElement): void {
    categoriesContainer.querySelectorAll('.pill').forEach((btn) => btn.classList.remove('active'));
    target.classList.add('active');
  }

  const handleSearchEvent = (event: Event): void => {
    const query = (event as CustomEvent<string>).detail;
    searchQuery = query;
    activeCategory = null;
    loadProducts(false);
  };

  window.addEventListener('app:search', handleSearchEvent);

  loadCategories();
  loadProducts(false);

  return el(
    'div',
    { className: 'home-page' },
    categoriesContainer,
    sectionTitle,
    gridContainer,
    loadMoreBtn,
  );
}
