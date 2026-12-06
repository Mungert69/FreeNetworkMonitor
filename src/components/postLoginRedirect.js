const POST_LOGIN_REDIRECT_KEY = 'postLoginRedirect';
const POST_LOGIN_REDIRECT_TTL_MS = 60 * 60 * 1000;

// Only allow same-site relative paths so a crafted link cannot turn the
// login proxy into an open redirect. Backslashes and control characters are
// rejected because browsers can normalise them into another origin.
export function getSafeRedirect(value) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(value)
  ) {
    return null;
  }

  return value;
}

export function setPostLoginRedirect(value) {
  const redirect = getSafeRedirect(value);
  if (!redirect) {
    return null;
  }

  try {
    sessionStorage.setItem(
      POST_LOGIN_REDIRECT_KEY,
      JSON.stringify({ path: redirect, savedAt: Date.now() }),
    );
    return redirect;
  } catch {
    return null;
  }
}

export function takePostLoginRedirect() {
  try {
    const stored = sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
    sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored);
    if (
      !parsed ||
      typeof parsed.savedAt !== 'number' ||
      Date.now() - parsed.savedAt > POST_LOGIN_REDIRECT_TTL_MS
    ) {
      return null;
    }

    return getSafeRedirect(parsed.path);
  } catch {
    return null;
  }
}
