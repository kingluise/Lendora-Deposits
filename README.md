# Lendora Investment Frontend

Standalone static frontend intended for a separate GitHub Pages deployment. It calls the existing Lendora ASP.NET Core API and does not modify the backend.

## Before deploying

1. Open `js/config.js`.
2. Replace `https://YOUR-LENDORA-API-HOST` with the deployed API root URL (for example, `https://your-api-host.example.com`). Do not add a trailing slash or `/api` suffix.
3. Commit the folder contents to the GitHub repository `Lendora-Investment`.
4. In GitHub, open **Settings → Pages**, select deployment from the `main` branch and `/ (root)` (or use GitHub Actions if preferred).
5. The GitHub Pages origin `https://kingluise.github.io` is already listed in the backend CORS configuration supplied in the backend ZIP. If the repository is deployed under a different GitHub account, add that exact origin to backend CORS.

## Pages

- `index.html`: investor and administrator login.
- `investor.html`: investor profile, investment creation, transfer confirmation, top-ups and maturity withdrawal requests.
- `admin.html`: admin dashboard, investor account creation, payment approvals, withdrawal reviews, bank account settings and transactions.

## API integration

The frontend uses the exact routes and DTO field names found in the supplied `LendoraBackend_InvestmentModule.zip`:

- Existing admin login: `POST /api/auth/login`
- Investor login/password change: `/api/investment/auth/*`
- Investor actions: `/api/investment/*`
- Admin actions: `/api/investment/admin/*`

The backend ZIP does not expose an investor-list endpoint, so this frontend does not invent one. The admin can create accounts and review the dashboard, pending payments, withdrawals and transactions exposed by the supplied controllers.

## Notes

- Initial investment minimum: ₦100,000.
- Top-up minimum: ₦50,000.
- Duration: 3–12 months.
- Annual simple return: 13%, as implemented by the backend.
- Interest begins only after admin payment confirmation.
- Frontend session tokens are held in `sessionStorage` and cleared on sign out.
- Do not use real investor data for production testing until the API host, HTTPS, CORS, authentication and server-side data protection configuration have been verified.
