(() => {
  const API_BASE = "http://127.0.0.1:8000";
  const TOKEN_KEY = "auth_token";
  const USER_KEY = "auth_username";
  const LANG_KEY = "auth_language";

  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    location.href = "/static/login.html";
    return;
  }

  const originalFetch = window.fetch.bind(window);
  const withAuth = (input, init = {}) => {
    const url = typeof input === "string" ? input : (input?.url || "");
    const headers = new Headers(init.headers || {});
    if (url.startsWith(API_BASE) || url.startsWith("/api/") || url.startsWith("/register") || url.startsWith("/analyze_face")) {
      headers.set("Authorization", `Bearer ${localStorage.getItem(TOKEN_KEY) || ""}`);
      init.headers = headers;
    }
    return originalFetch(input, init);
  };
  window.authFetch = withAuth;
  window.fetch = withAuth;

  originalFetch(API_BASE + "/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  })
    .then(r => r.json())
    .then(json => {
      if (json.status !== "success") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(LANG_KEY);
        location.href = "/static/login.html";
        return;
      }

      const nav = document.querySelector("nav .flex.items-center.gap-3");
      if (!nav) return;

      const username = json.data?.username || localStorage.getItem(USER_KEY) || "用户";
      const avatarUrl = json.data?.avatar_url || "";
      const lang = json.data?.language || "zh-CN";
      localStorage.setItem(USER_KEY, username);
      localStorage.setItem(LANG_KEY, lang);

      const avatarEl = document.getElementById("userAvatar");
      if (avatarEl && avatarUrl) avatarEl.src = avatarUrl;
      const userTag = document.createElement("div");
      userTag.id = "userNameTag";
      userTag.className = "px-4 py-1.5 rounded-full bg-teal-50 text-teal-800 text-sm font-bold border border-teal-200";
      userTag.textContent = username;

      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "px-3 py-2 rounded-lg bg-rose-500 text-white text-xs font-semibold";
      logoutBtn.textContent = (lang === "en-US") ? "Sign Out" : "退出登录";
      logoutBtn.onclick = async () => {
        try {
          await originalFetch(API_BASE + "/api/auth/logout", {
            method: "POST",
            headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) || ""}` }
          });
        } catch (_) {}
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(LANG_KEY);
        location.href = "/static/login.html";
      };

      nav.appendChild(userTag);
      nav.appendChild(logoutBtn);
    })
    .catch(() => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(LANG_KEY);
      location.href = "/static/login.html";
    });
})();
