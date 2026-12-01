(() => {
  const cfg = window.LENDORA_CONFIG || {};
  const base = String(cfg.API_BASE_URL || "").replace(/\/$/, "");
  window.Lendora = {
    base,
    tokenKey: "lendoraInvestmentToken",
    roleKey: "lendoraInvestmentRole",
    emailKey: "lendoraInvestmentEmail",
    setSession(token, role, email) {
      sessionStorage.setItem(this.tokenKey, token);
      sessionStorage.setItem(this.roleKey, role);
      sessionStorage.setItem(this.emailKey, email || "");
    },
    clearSession() {
      [this.tokenKey, this.roleKey, this.emailKey].forEach(k => sessionStorage.removeItem(k));
    },
    token() { return sessionStorage.getItem(this.tokenKey); },
    role() { return sessionStorage.getItem(this.roleKey); },
    email() { return sessionStorage.getItem(this.emailKey) || ""; },
    async request(path, options = {}) {
      if (!base || base.includes("YOUR-LENDORA-API-HOST")) throw new Error("Set API_BASE_URL in js/config.js to your deployed Lendora API address first.");
      const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
      if (options.auth !== false && this.token()) headers.Authorization = `Bearer ${this.token()}`;
      const response = await fetch(`${base}${path}`, { ...options, headers });
      const raw = await response.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
      if (!response.ok) {
        const message = data && typeof data === "object" ? (data.message || data.title || `Request failed (${response.status})`) : (data || `Request failed (${response.status})`);
        if (response.status === 401) this.clearSession();
        throw new Error(message);
      }
      return data;
    },
    async get(path) { return this.request(path); },
    async post(path, body, auth = true) { return this.request(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body), auth }); },
    async put(path, body) { return this.request(path, { method: "PUT", body: JSON.stringify(body) }); }
  };
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  document.addEventListener("click", e => {
    const close = e.target.closest("[data-close]");
    if (close) document.getElementById(close.dataset.close)?.classList.add("hidden");
  });
})();
