(() => {
    if (!Lendora.token() || String(Lendora.role()).toLowerCase() !== "admin") {
        location.replace("index.html");
        return;
    }

    const $ = id => document.getElementById(id);

    const investorId = new URLSearchParams(location.search).get("id");

    $("admin-email").textContent = Lendora.email();

    $("logout").addEventListener("click", () => {
        Lendora.clearSession();
        location.href = "index.html";
    });

    const showMessage = (message, type = "") => {
        $("reset-message").textContent = message;
        $("reset-message").className = `message ${type}`;
    };

    async function loadInvestor() {
        if (!investorId || !/^\d+$/.test(investorId)) {
            showMessage("A valid investor ID is required.", "error");
            $("reset-password-form").classList.add("hidden");
            return;
        }

        $("investor-id").textContent = investorId;

        $("back-to-investor").href =
            `admin-investor-details.html?id=${investorId}`;

        try {
            const investor = await Lendora.get(
                `/api/investment/admin/investors/${investorId}`
            );

            $("investor-email").textContent = investor.email;

        } catch (error) {
            showMessage(error.message, "error");
            $("reset-password-form").classList.add("hidden");
        }
    }

    $("reset-password-form").addEventListener("submit", async event => {
        event.preventDefault();

        const form = new FormData(event.currentTarget);
        const password = form.get("temporaryPassword");
        const confirmation = form.get("confirmPassword");

        if (password.length < 8) {
            showMessage("The password must contain at least 8 characters.", "error");
            return;
        }

        if (password !== confirmation) {
            showMessage("The passwords do not match.", "error");
            return;
        }

        const button = event.currentTarget.querySelector("button[type='submit']");
        button.disabled = true;
        button.textContent = "Resetting...";

        try {
            const result = await Lendora.post(
                `/api/investment/admin/investors/${investorId}/reset-password`,
                { temporaryPassword: password }
            );

            showMessage(
                result.message || "Investor password reset successfully.",
                "success"
            );

            event.currentTarget.reset();

        } catch (error) {
            showMessage(error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Reset password";
        }
    });

    loadInvestor();
})();