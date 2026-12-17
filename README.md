# ☕ The Daily Grind – Coffee Shop Website

A responsive coffee shop website built using HTML, CSS, JavaScript, Node.js, and Express.js.

## 🌐 Live Website

**[Visit The Daily Grind Coffee Shop](https://cafeshop-2piv.onrender.com/)**

Live URL: https://cafeshop-2piv.onrender.com/

The project is deployed using Render.

---

## 📌 Project Overview

The Daily Grind is a web-based coffee shop application. Customers can explore the coffee menu, verify their mobile number, book a table, select coffee items, place orders, and choose a payment method.

The project also includes an admin dashboard to view customer orders.

## ✨ Features

### Customer Features
- Responsive home page.
- Coffee menu with prices.
- About and Contact pages.
- Mobile number verification using OTP.
- Table booking.
- Coffee selection and quantity management.
- Automatic order total calculation.
- Order summary.
- Payment method selection.
- Order confirmation page.

### Admin Features
- Admin login.
- View customer orders.
- View order details.
- Check order totals.
- View payment methods and statuses.
- Admin logout.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Website design and responsive layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and API development |
| express-session | Session management |
| dotenv | Environment configuration |
| JSON | Order data storage |
| Fast2SMS | Optional OTP SMS service |

## 📂 Project Structure

```text
daily-grind-complete/
│
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── README.md
│
├── data/
│   └── orders.json
│
└── public/
    │
    ├── index.html
    ├── menu.html
    ├── about.html
    ├── contact.html
    ├── booking.html
    ├── order.html
    ├── payment.html
    ├── success.html
    ├── admin.html
    ├── 404.html
    │
    ├── css/
    │   └── style.css
    │
    └── js/
        └── app.js
```

## 📄 File Explanation

| File | Description |
|---|---|
| `server.js` | Main Express backend, routes, APIs, OTP, and order processing |
| `package.json` | Project dependencies and scripts |
| `.env.example` | Example environment variables |
| `.gitignore` | Excludes private and unnecessary files |
| `orders.json` | Stores completed order information |
| `index.html` | Home page |
| `menu.html` | Coffee menu |
| `about.html` | About the coffee shop |
| `contact.html` | Contact page |
| `booking.html` | OTP verification and table booking |
| `order.html` | Coffee selection and quantities |
| `payment.html` | Order summary and payment selection |
| `success.html` | Order confirmation |
| `admin.html` | Admin dashboard |
| `404.html` | Page not found |
| `style.css` | Website styling |
| `app.js` | Frontend JavaScript functionality |

## 🔄 How the Website Works

1. Customer visits the home page.
2. Customer opens the booking page.
3. Customer enters a mobile number.
4. Customer requests and verifies an OTP.
5. Customer enters table booking details.
6. Customer selects coffee and quantities.
7. Website calculates the order total.
8. Customer reviews the order.
9. Customer selects a payment method.
10. The server saves the completed order.
11. Customer sees the confirmation page.

## ☕ Coffee Menu

The project includes these coffee options:

- Caffe Latte
- Iced Caramel Latte
- Caffe Mocha
- Espresso Macchiato
- White Chocolate Mocha
- Caramel Macchiato
- Caffe Americano
- Iced Smoked Latte
- Cappuccino
- Iced Caffe Mocha
- Vanilla Latte
- Iced Gingerbread Latte

Menu prices are managed in the backend `MENU` object in `server.js`.

## 🔌 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/menu` | Get coffee menu |
| POST | `/api/send-otp` | Generate or send OTP |
| POST | `/api/verify-otp` | Verify OTP |
| POST | `/api/booking` | Save booking details |
| POST | `/api/order` | Create an order |
| GET | `/api/order/:id` | Get pending order |
| POST | `/api/payment` | Record payment method |
| GET | `/api/last-order` | Get latest completed order |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/orders` | Get all saved orders |
| POST | `/api/admin/logout` | Admin logout |
| GET | `/api/health` | Check server status |

## ⚙️ Run Project Locally

### 1. Install Node.js

Download Node.js from:

https://nodejs.org/

Check installation:

```bash
node -v
npm -v
```

### 2. Download the project

Extract the project ZIP and open the folder in VS Code.

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Copy `.env.example` and rename the copy to `.env`.

Example configuration:

```env
PORT=4000
SESSION_SECRET=your-long-random-secret
ADMIN_PASSWORD=your-admin-password
DEMO_OTP=true
FAST2SMS_API_KEY=
```

Use your own secure values.

### 5. Start the project

```bash
npm start
```

### 6. Open the website

http://localhost:4000

## 🔐 OTP Configuration

The project supports demo OTP mode and optional Fast2SMS integration.

**Demo mode:**

```env
DEMO_OTP=true
```

The OTP is displayed for testing. No SMS is sent.

**Fast2SMS mode:**

```env
DEMO_OTP=false
FAST2SMS_API_KEY=your-api-key
```

Configure a valid Fast2SMS account and verify that its current API requirements match the backend implementation.

Never expose API keys in frontend JavaScript or public repositories.

## 🗄️ Data Storage

Completed orders are stored in:

```text
data/orders.json
```

The project uses JSON file storage for this version. A database such as MongoDB or PostgreSQL could be added in a future version.

## 💳 Payment Information

Customers can select:

- UPI
- Cash
- Card

**Important:** The current application records the selected payment method. It does not integrate a real payment gateway or process actual card or UPI transactions.

## 🚀 Deployment

The project is deployed on Render.

Live website:

https://cafeshop-2piv.onrender.com/

For deployment, configure the required environment variables in the Render dashboard. Keep API keys and passwords private.

## ⚠️ Current Limitations

- Demo OTP mode does not send real SMS.
- Real SMS requires valid provider configuration.
- Payment methods are selections, not actual payment processing.
- Orders use JSON file storage.
- OTP and session data are temporary.
- The contact form is a demo form.

For production use, add a database, persistent session storage, payment gateway integration, rate limiting, and additional security controls.

## 🔮 Future Improvements

- MongoDB or PostgreSQL integration.
- Real OTP SMS verification.
- Online payment gateway.
- Order tracking.
- Booking management.
- Admin order status updates.
- Email notifications.
- Customer registration and login.
- Improved analytics dashboard.

## 👨‍💻 Author

Developed as a web development project using HTML, CSS, JavaScript, Node.js, and Express.js.

## 📜 License

This project is intended for learning and demonstration. Add a license file if you plan to distribute it publicly.

---

**The Daily Grind – Good Coffee. Good Moments. ☕**
