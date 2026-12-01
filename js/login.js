(() => {
  let mode = "investor";
  const form = document.getElementById("login-form");
  const msg = document.getElementById("login-message");
  const heading = document.getElementById("login-heading");
  document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
    mode = tab.dataset.mode;
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === tab));
    heading.innerHTML = mode === "investor" ? "<h2>Welcome back</h2><p>Sign in to your investment account.</p>" : "<h2>Administrator access</h2><p>Use your existing Lendora administrator credentials.</p>";
    document.getElementById("login-submit").textContent = mode === "investor" ? "Sign in" : "Sign in as admin";
    msg.textContent = ""; msg.className = "message";
  }));
  form.addEventListener("submit", async e => {
    e.preventDefault(); const button = form.querySelector("button[type=submit]"); button.disabled = true; button.textContent = "Signing in…";
    msg.textContent = ""; msg.className = "message";
    const fd = new FormData(form); const payload = { Email: fd.get("email"), Password: fd.get("password") };
    try {
      if (mode === "investor") {
        const result = await Lendora.post("/api/investment/auth/login", payload, false);
        Lendora.setSession(result.token, "InvestmentInvestor", result.email);
        location.href = "investor.html";
      } else {
        const result = await Lendora.post("/api/auth/login", payload, false);
        if (String(result.role).toLowerCase() !== "admin") throw new Error("This account does not have the Admin role.");
        Lendora.setSession(result.token, result.role, result.email);
        location.href = "admin.html";
      }
    } catch (err) { msg.textContent = err.message; msg.className = "message error"; }
    finally { button.disabled = false; button.textContent = mode === "investor" ? "Sign in" : "Sign in as admin"; }
  });
})();
