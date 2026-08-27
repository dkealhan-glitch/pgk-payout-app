# PGK Voucher Portal (demo)

This repository contains a small Node.js + Express demo that simulates redeeming voucher codes into a bank account.

NOT for production use. This is a demo: voucher storage is in-memory and the bank settlement is mocked.

## Run locally

1. Install dependencies
   ```
   npm install
   ```

2. Start the server
   ```
   npm start
   ```

3. Open your browser to:
   ```
   http://localhost:3000
   ```

## Notes & next steps
- Replace in-memory `secureVoucherDatabase` with a persistent database (Postgres, MySQL, etc.).
- Implement authentication and role-based access.
- Integrate with a real payment/bank settlement API and add strong error handling, retries, idempotency keys.
- Serve the site over HTTPS and enable CSRF protections for forms.
- Log securely and avoid logging sensitive data in production.
