import { el } from '@/helpers/el';
import { Header } from '@/widget/header';
import type { UrlPath } from '@/routing/routes';
import { CategoryDrawer } from '@/widget/menu/menu';
import { AuthModal } from '@/widget/auth-modal/auth-modal';

export function createMainLayout(
  navigate: (path: UrlPath) => void,
  main: HTMLElement,
): HTMLDivElement {
  const header = Header(navigate);
  const drawer = CategoryDrawer(navigate);
  const authModal = AuthModal();
  const root = el(
    'div',
    { className: 'min-h-screen flex flex-col bg-gray-50/50' },
    header,
    drawer,
    authModal,
    main,
  );

  return root;
}
