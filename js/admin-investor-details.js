(() => {
    if (!Lendora.token() || String(Lendora.role()).toLowerCase() !== "admin") {
        location.replace("index.html");
        return;
    }

    const $ = id => document.getElementById(id);

    let investors = [];
    let selectedInvestor = null;

    $("admin-email").textContent = Lendora.email();

    $("logout").addEventListener("click", () => {
        Lendora.clearSession();
        location.href = "index.html";
    });

    const escapeHtml = value =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const money = value =>
        new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN"
        }).format(Number(value || 0));

    const formatDate = value =>
        value ? new Date(value).toLocaleString("en-NG") : "—";

    function showMessage(message, type = "") {
        $("page-message").textContent = message;
        $("page-message").className = `message ${type}`;
    }

    function clearMessage() {
        $("page-message").textContent = "";
        $("page-message").className = "message hidden";
    }

    function showInvestorList() {
        $("investor-list-section").classList.remove("hidden");
        $("investor-detail-section").classList.add("hidden");
        $("edit-investor-section").classList.add("hidden");
        selectedInvestor = null;
        clearMessage();
    }

    function showInvestorDetails() {
        $("investor-list-section").classList.add("hidden");
        $("investor-detail-section").classList.remove("hidden");
        clearMessage();
    }

    function renderInvestorList(items) {
        const body = $("investors-table-body");

        if (!items.length) {
            body.innerHTML = `
                <tr><td colspan="6">No investors found.</td></tr>
            `;
            return;
        }

        body.innerHTML = items.map(investor => `
            <tr>
                <td>${escapeHtml(investor.fullName || "Profile incomplete")}</td>
                <td>${escapeHtml(investor.email)}</td>
                <td>${escapeHtml(investor.phoneNumber || "—")}</td>
                <td>${investor.investmentCount}</td>
                <td>
                    <span class="status">
                        ${investor.isActive ? "Active" : "Inactive"}
                    </span>
                </td>
                <td>
                    <button class="btn btn-primary"
                        data-action="view"
                        data-id="${investor.id}">
                        View
                    </button>
                </td>
            </tr>
        `).join("");
    }

    async function loadInvestors() {
        try {
            investors = await Lendora.get("/api/investment/admin/investors");
            renderInvestorList(investors);
        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    function displayProfile(profile) {
        const container = $("profile-details");

        if (!profile) {
            container.innerHTML = `
                <p class="muted">
                    This investor has not completed their profile.
                </p>
            `;
            return;
        }

        const fields = [
            ["Full name", profile.fullName],
            ["Phone number", profile.phoneNumber],
            ["Residential address", profile.residentialAddress],
            ["BVN", profile.maskedBVN],
            ["Bank name", profile.bankName],
            ["Bank account name", profile.bankAccountName],
            ["Bank account number", profile.maskedBankAccountNumber],
            ["Next of kin", profile.nextOfKinFullName],
            ["Next of kin relationship", profile.nextOfKinRelationship],
            ["Next of kin phone", profile.nextOfKinPhoneNumber]
        ];

        container.innerHTML = fields.map(([label, value]) => `
            <div>
                <label>${escapeHtml(label)}</label>
                <strong>${escapeHtml(value || "—")}</strong>
            </div>
        `).join("");
    }

    function renderHistoryTable(title, records, columns, emptyMessage) {
        if (!records || records.length === 0) {
            return `
                <h4>${title}</h4>
                <p class="muted">${emptyMessage}</p>
            `;
        }

        return `
            <h4>${title}</h4>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>${columns.map(x => `<th>${x.label}</th>`).join("")}</tr>
                    </thead>
                    <tbody>
                        ${records.map(record => `
                            <tr>
                                ${columns.map(column => `
                                    <td>${column.render(record)}</td>
                                `).join("")}
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    function displayInvestments(investments) {
        const container = $("investment-records");

        if (!investments || investments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">This investor has no investment records.</div>
            `;
            return;
        }

        container.innerHTML = investments.map(item => {
            const canClose =
                item.status === "Active" || item.status === "Matured";

            return `
                <div class="investment-management-record">
                    <div class="section-heading">
                        <h4>Investment #${item.id}</h4>
                        <span class="status">${escapeHtml(item.status)}</span>
                    </div>

                    <div class="form-grid">
                        <div><label>Requested amount</label><strong>${money(item.requestedAmount)}</strong></div>
                        <div><label>Initial principal</label><strong>${money(item.initialPrincipal)}</strong></div>
                        <div><label>Confirmed top-ups</label><strong>${money(item.confirmedTopUps)}</strong></div>
                        <div><label>Total principal</label><strong>${money(item.totalPrincipal)}</strong></div>
                        <div><label>Duration</label><strong>${item.durationMonths} months</strong></div>
                        <div><label>Annual return</label><strong>${Number(item.annualRate * 100).toFixed(2)}%</strong></div>
                        <div><label>Accrued interest</label><strong>${money(item.accruedInterest)}</strong></div>
                        <div><label>Expected interest</label><strong>${money(item.expectedInterest)}</strong></div>
                        <div><label>Expected value</label><strong>${money(item.expectedMaturityValue)}</strong></div>
                        <div><label>Created</label><strong>${formatDate(item.createdAtUtc)}</strong></div>
                        <div><label>Start date</label><strong>${formatDate(item.activatedAtUtc)}</strong></div>
                        <div><label>Maturity date</label><strong>${formatDate(item.maturityAtUtc)}</strong></div>
                        <div><label>Closure date</label><strong>${formatDate(item.closedAtUtc)}</strong></div>
                    </div>

                    ${canClose ? `
                        <button class="btn btn-danger close-investment"
                            data-investment-id="${item.id}">
                            Close investment
                        </button>
                    ` : ""}

                    ${renderHistoryTable(
                        "Payment history",
                        item.payments,
                        [
                            { label: "Payment ID", render: x => x.id },
                            { label: "Type", render: x => escapeHtml(x.type) },
                            { label: "Amount", render: x => money(x.amount) },
                            { label: "Status", render: x => escapeHtml(x.status) },
                            { label: "Submitted", render: x => formatDate(x.submittedAtUtc) },
                            { label: "Reviewed", render: x => formatDate(x.reviewedAtUtc) },
                            { label: "Rejection reason", render: x => escapeHtml(x.rejectionReason || "—") }
                        ],
                        "No payment records."
                    )}

                    ${renderHistoryTable(
                        "Top-up history",
                        item.topUps,
                        [
                            { label: "Top-up ID", render: x => x.id },
                            { label: "Amount", render: x => money(x.amount) },
                            { label: "Status", render: x => escapeHtml(x.status) },
                            { label: "Requested", render: x => formatDate(x.requestedAtUtc) },
                            { label: "Confirmed", render: x => formatDate(x.activatedAtUtc) },
                            { label: "Rejection reason", render: x => escapeHtml(x.rejectionReason || "—") }
                        ],
                        "No top-ups."
                    )}

                    ${renderHistoryTable(
                        "Withdrawal and settlement history",
                        item.withdrawals,
                        [
                            { label: "Withdrawal ID", render: x => x.id },
                            { label: "Principal", render: x => money(x.principalAmount) },
                            { label: "Interest", render: x => money(x.interestAmount) },
                            { label: "Total", render: x => money(x.totalAmount) },
                            { label: "Status", render: x => escapeHtml(x.status) },
                            { label: "Requested", render: x => formatDate(x.requestedAtUtc) },
                            { label: "Paid", render: x => formatDate(x.paidAtUtc) }
                        ],
                        "No withdrawal or settlement records."
                    )}
                </div>
                <hr>
            `;
        }).join("");
    }

    async function loadInvestor(investorId) {
        clearMessage();

        try {
            const investor = await Lendora.get(
                `/api/investment/admin/investors/${investorId}`
            );

            selectedInvestor = investor;

            $("investor-id").textContent = investor.id;
            $("investor-email").textContent = investor.email;
            $("created-date").textContent = formatDate(investor.createdAtUtc);
            $("account-status").textContent = investor.isActive ? "Active" : "Inactive";
            $("password-status").textContent = investor.mustChangePassword ? "Yes" : "No";
            $("profile-status").textContent = investor.profileCompleted ? "Yes" : "No";
            $("detail-investor-name").textContent =
                investor.profile?.fullName || investor.email;

            $("reset-password-link").href =
                `admin-password-reset.html?id=${investor.id}`;

            $("deactivate-investor-button").disabled = !investor.isActive;

            displayProfile(investor.profile);
            displayInvestments(investor.investments);

            showInvestorDetails();
        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    function openEditForm() {
        if (!selectedInvestor) return;

        const profile = selectedInvestor.profile || {};

        $("edit-email").value = selectedInvestor.email || "";
        $("edit-full-name").value = profile.fullName || "";
        $("edit-phone").value = profile.phoneNumber || "";
        $("edit-address").value = profile.residentialAddress || "";
        $("edit-bank-name").value = profile.bankName || "";
        $("edit-account-name").value = profile.bankAccountName || "";
        $("edit-next-of-kin").value = profile.nextOfKinFullName || "";
        $("edit-relationship").value = profile.nextOfKinRelationship || "";
        $("edit-next-of-kin-phone").value = profile.nextOfKinPhoneNumber || "";

        $("edit-investor-section").classList.remove("hidden");
        $("edit-investor-section").scrollIntoView({ behavior: "smooth" });
    }

    $("investors-table-body").addEventListener("click", async event => {
        const button = event.target.closest("[data-action='view']");
        if (!button) return;

        await loadInvestor(button.dataset.id);
    });

    $("back-to-investors").addEventListener("click", () => {
        showInvestorList();
        loadInvestors();
    });

    $("investor-search").addEventListener("input", event => {
        const term = event.target.value.toLowerCase().trim();

        const filtered = investors.filter(x =>
            `${x.fullName} ${x.email} ${x.phoneNumber}`
                .toLowerCase()
                .includes(term)
        );

        renderInvestorList(filtered);
    });

    $("edit-investor-button").addEventListener("click", openEditForm);

    $("cancel-edit").addEventListener("click", () => {
        $("edit-investor-section").classList.add("hidden");
    });

    $("edit-investor-form").addEventListener("submit", async event => {
        event.preventDefault();

        if (!selectedInvestor) return;

        const request = {
            email: $("edit-email").value.trim(),
            fullName: $("edit-full-name").value.trim(),
            phoneNumber: $("edit-phone").value.trim(),
            residentialAddress: $("edit-address").value.trim(),
            bankName: $("edit-bank-name").value.trim(),
            bankAccountName: $("edit-account-name").value.trim(),
            nextOfKinFullName: $("edit-next-of-kin").value.trim(),
            nextOfKinRelationship: $("edit-relationship").value.trim(),
            nextOfKinPhoneNumber: $("edit-next-of-kin-phone").value.trim()
        };

        try {
            await Lendora.post(
                `/api/investment/admin/investors/${selectedInvestor.id}/update`,
                request
            );

            showMessage("Investor details updated successfully.", "success");
            $("edit-investor-section").classList.add("hidden");
            await loadInvestor(selectedInvestor.id);
            await loadInvestors();
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    $("deactivate-investor-button").addEventListener("click", async () => {
        if (!selectedInvestor || !selectedInvestor.isActive) return;

        const confirmed = confirm(
            "Deactivate this investor account? Their financial records will be preserved."
        );

        if (!confirmed) return;

        try {
            await Lendora.post(
                `/api/investment/admin/investors/${selectedInvestor.id}/deactivate`,
                {}
            );

            showMessage("Investor account deactivated.", "success");
            await loadInvestor(selectedInvestor.id);
            await loadInvestors();
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    $("investment-records").addEventListener("click", async event => {
        const button = event.target.closest(".close-investment");
        if (!button || !selectedInvestor) return;

        const investmentId = button.dataset.investmentId;

        const confirmed = confirm(
            `Close investment #${investmentId}? Interest accrual will stop. This action will not record or make a payout.`
        );

        if (!confirmed) return;

        try {
            await Lendora.post(
                `/api/investment/admin/investors/${selectedInvestor.id}/investments/${investmentId}/close`,
                {}
            );

            showMessage(
                "Investment closed. No payout or settlement was recorded.",
                "success"
            );

            await loadInvestor(selectedInvestor.id);
            await loadInvestors();
        } catch (error) {
            showMessage(error.message, "error");
        }
    });

    loadInvestors();
})();