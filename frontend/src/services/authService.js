const REMEMBER_PREF_KEY = 'eduverse_remember_pref';

async function parseJsonResponse(response) {
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Authentication request failed.');
  }
  return data;
}

export function getRememberPreference() {
  try {
    const raw = localStorage.getItem(REMEMBER_PREF_KEY);
    if (!raw) return { rememberMe: false, email: '' };
    const parsed = JSON.parse(raw);
    return {
      rememberMe: Boolean(parsed.rememberMe),
      email: typeof parsed.email === 'string' ? parsed.email : '',
    };
  } catch {
    return { rememberMe: false, email: '' };
  }
}

export function saveRememberPreference(rememberMe, email) {
  if (rememberMe) {
    localStorage.setItem(
      REMEMBER_PREF_KEY,
      JSON.stringify({ rememberMe: true, email: email.trim() })
    );
  } else {
    localStorage.removeItem(REMEMBER_PREF_KEY);
  }
}

export const authService = {
  async login({ email, password, rememberMe }) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        email: email.trim(),
        password,
        remember_me: rememberMe,
      }),
    });
    return parseJsonResponse(res);
  },

  async signup({ fullName, email, password, confirmPassword, acceptTerms }) {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
        accept_terms: acceptTerms,
      }),
    });
    return parseJsonResponse(res);
  },

  async getCurrentUser() {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
    });
    return parseJsonResponse(res);
  },

  async logout() {
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    return parseJsonResponse(res);
  },

  async startOAuth(provider) {
    const res = await fetch(`/api/auth/oauth/${provider}/start`, {
      method: 'GET',
      credentials: 'include',
    });
    return parseJsonResponse(res);
  },
};
