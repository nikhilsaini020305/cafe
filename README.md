# The Daily Grind — Complete Website

## Technology
- Frontend: HTML, CSS, browser JavaScript
- Backend: Node.js + Express (JavaScript)
- Storage: JSON file (`data/orders.json`)
- OTP: demo mode by default; optional Fast2SMS integration

## Setup on Windows / VS Code

1. Install Node.js (LTS).
2. Open this project folder in VS Code.
3. Open Terminal in this folder and run:

   ```powershell
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Keep `DEMO_OTP=true` for local testing. Change `ADMIN_PASSWORD` and `SESSION_SECRET`.
6. Start the website:

   ```powershell
   npm start
   ```

7. Open `http://localhost:4000`.

## Website flow
Home → Book a Table → Verify OTP → Booking Details → Select Coffee → Payment Method → Success.

## Demo OTP
With `DEMO_OTP=true`, the OTP is shown in the booking page and printed in the terminal. This is only for local development. Do not deploy demo OTP mode publicly.

For SMS, set `DEMO_OTP=false` and add your Fast2SMS API key. Your Fast2SMS account, approved route and message/template requirements must allow the request format used in `server.js`.

## Admin
Open `http://localhost:4000/admin` and enter the `ADMIN_PASSWORD` from `.env`.

## Important limitations
- The payment page records a chosen payment method. It does not charge UPI or debit/credit cards. Integrate a payment gateway such as Razorpay or another provider before accepting online payments.
- JSON storage is suitable for a small learning project, not a high-traffic production site. Use a database for production.
- For production, use HTTPS, a strong session secret, secure session storage, CSRF protection, rate limiting and a real SMS provider.
- Contact form currently shows a demo confirmation and does not send email.
