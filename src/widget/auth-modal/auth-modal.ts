import { type AuthUserResponse, loginUser, registerUser } from '@/api/auth-api';
import { el } from '@/helpers/el';
import { store } from '@/store/store';

type AuthMode = 'login' | 'register';

const TOKEN_KEY = 'rsshop_token';
const USER_KEY = 'rsshop_user';

export function AuthModal(): HTMLElement {
  let mode: AuthMode = 'login';
  let isOpen = false;
  let isSubmitting = false;

  const titleEl = el('h2', { className: 'text-2xl font-extrabold text-gray-900' }, 'Log in');
  const subtitleEl = el(
    'p',
    { className: 'text-sm text-gray-500 mt-1' },
    'Sign in to place orders and save favorites',
  );

  const errorBanner = el('div', {
    className:
      'hidden p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs sm:text-sm font-medium',
  });

  const usernameInput = el('input', {
    type: 'text',
    placeholder: 'Username (min 3 chars)',
    className:
      'w-full h-11 px-4 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-[#a73afd] focus:ring-2 focus:ring-[#a73afd]/20',
  });

  const usernameField = el(
    'div',
    { className: 'hidden flex flex-col gap-1' },
    el('label', { className: 'text-xs font-semibold text-gray-700' }, 'Username'),
    usernameInput,
  );

  const emailInput = el('input', {
    type: 'email',
    placeholder: 'example@mail.com',
    className:
      'w-full h-11 px-4 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-[#a73afd] focus:ring-2 focus:ring-[#a73afd]/20',
  });

  const passwordInput = el('input', {
    type: 'password',
    placeholder: 'Password (min 6 chars)',
    className:
      'w-full h-11 px-4 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:border-[#a73afd] focus:ring-2 focus:ring-[#a73afd]/20',
  });

  const submitBtn = el(
    'button',
    {
      type: 'submit',
      className:
        'w-full h-11 mt-2 rounded-xl bg-[#a73afd] hover:bg-[#9328e8] active:scale-[0.99] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-50',
    },
    'Log in',
  );

  const switchText = el('span', { className: 'text-gray-500' }, "Don't have an account?");
  const switchBtn = el(
    'button',
    {
      type: 'button',
      className: 'text-[#a73afd] hover:underline font-semibold ml-1 cursor-pointer',
      onclick: () => setMode(mode === 'login' ? 'register' : 'login'),
    },
    'Sign up',
  );

  function showError(message: string): void {
    errorBanner.textContent = message;
    errorBanner.classList.remove('hidden');
  }

  function clearError(): void {
    errorBanner.textContent = '';
    errorBanner.classList.add('hidden');
  }

  function validateForm(username: string, email: string, password: string): string | null {
    if (mode === 'register' && username.length < 3) {
      return 'Username must be at least 3 characters long';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }

    if (password.length < 6) {
      return 'Password must be at least 6 characters long';
    }

    return null;
  }

  function setMode(nextMode: AuthMode): void {
    mode = nextMode;
    clearError();

    const isRegister = mode === 'register';
    titleEl.textContent = isRegister ? 'Create account' : 'Log in';
    subtitleEl.textContent = isRegister
      ? 'Register a new RsShop account'
      : 'Sign in to place orders and save favorites';
    usernameField.classList.toggle('hidden', !isRegister);
    submitBtn.textContent = isRegister ? 'Sign up' : 'Log in';
    switchText.textContent = isRegister ? 'Already have an account?' : "Don't have an account?";
    switchBtn.textContent = isRegister ? 'Log in' : 'Sign up';
  }

  function setOpen(nextOpen: boolean): void {
    isOpen = nextOpen;
    overlay.classList.toggle('hidden', !isOpen);
    if (isOpen) {
      clearError();
      emailInput.focus();
    }
  }

  function handleAuthSuccess(userData: AuthUserResponse): void {
    localStorage.setItem(TOKEN_KEY, userData.token);
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({ username: userData.name, firstName: userData.firstName }),
    );

    store.setUser({
      id: userData.id,
      username: userData.name,
      email: userData.email,
      token: userData.token,
    });

    window.dispatchEvent(
      new CustomEvent('app:auth-change', {
        detail: { username: userData.name, firstName: userData.firstName },
      }),
    );

    usernameInput.value = '';
    emailInput.value = '';
    passwordInput.value = '';
    setOpen(false);
  }

  const form = el(
    'form',
    {
      className: 'flex flex-col gap-3.5 mt-5',
      novalidate: true,
      onsubmit: async (e: Event) => {
        e.preventDefault();
        if (isSubmitting) return;

        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        const validationError = validateForm(username, email, password);
        if (validationError) {
          showError(validationError);
          return;
        }

        clearError();
        isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Please wait...';

        try {
          const user =
            mode === 'login'
              ? await loginUser(email, password)
              : await registerUser(username, email, password);

          handleAuthSuccess(user);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Authentication failed';
          showError(message);
        } finally {
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = mode === 'login' ? 'Log in' : 'Sign up';
        }
      },
    },
    errorBanner,
    usernameField,
    el(
      'div',
      { className: 'flex flex-col gap-1' },
      el('label', { className: 'text-xs font-semibold text-gray-700' }, 'Email'),
      emailInput,
    ),
    el(
      'div',
      { className: 'flex flex-col gap-1' },
      el('label', { className: 'text-xs font-semibold text-gray-700' }, 'Password'),
      passwordInput,
    ),
    submitBtn,
  );

  const modalCard = el(
    'div',
    {
      className: 'relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl mx-4',
      onclick: (e: MouseEvent) => e.stopPropagation(),
    },
    el(
      'button',
      {
        type: 'button',
        ariaLabel: 'Close modal',
        className:
          'absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer',
        onclick: () => setOpen(false),
      },
      '✕',
    ),
    titleEl,
    subtitleEl,
    form,
    el('div', { className: 'mt-5 text-center text-xs sm:text-sm' }, switchText, switchBtn),
  );

  const overlay = el(
    'div',
    {
      className:
        'hidden fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]',
      onclick: () => setOpen(false),
    },
    modalCard,
  );

  window.addEventListener('app:auth-open', (e: Event) => {
    const requestedMode = (e as CustomEvent<AuthMode>).detail ?? 'login';
    setMode(requestedMode);
    setOpen(true);
  });

  window.addEventListener('app:logout', () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    store.setUser(null);
    window.dispatchEvent(new CustomEvent('app:auth-change', { detail: null }));
  });

  const savedToken = localStorage.getItem(TOKEN_KEY);
  const savedUserRaw = localStorage.getItem(USER_KEY);
  if (savedToken && savedUserRaw) {
    try {
      const parsedUser = JSON.parse(savedUserRaw);
      store.setUser({ ...parsedUser, token: savedToken });
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('app:auth-change', { detail: parsedUser }));
      }, 0);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  return overlay;
}
