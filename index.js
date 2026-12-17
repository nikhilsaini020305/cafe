
const express = require("express");
require("dotenv").config();
const otpStore = new Map();
const verifiedPhones = new Map();

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = path.join(__dirname, "data4.html");

// Temporary storage for the current booking and unpaid orders.
let currentEntry = {};
const pendingOrders = new Map();
const completedOrders = new Set();

// ==================== CREATE DATA FILE ====================

function createDataFile() {
    if (fs.existsSync(DATA_FILE)) return;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Submitted Orders</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h2 { text-align: center; }
        .table-container { overflow-x: auto; }
        table { border-collapse: collapse; width: 100%; }
        th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: center;
        }
        th { background: #f2f2f2; }
    </style>
</head>
<body>
    <h2>All Coffee Orders</h2>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>S. No.</th>
                    <th>Submitted At</th>
                    <th>Name</th>
                    <th>People</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Mobile Number</th>
                    <th>Items</th>
                    <th>Quantity</th>
                    <th>Total Price</th>
                    <th>Payment Method</th>
                    <th>Payment Status</th>
                    <th>Order ID</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        </table>
    </div>
</body>
</html>`;

    fs.writeFileSync(DATA_FILE, html, "utf8");
}

createDataFile();
// Add the phone column to existing saved tables without deleting old orders.
let existingData = fs.readFileSync(DATA_FILE, "utf8");
if (!existingData.includes("<th>Mobile Number</th>")) {
    existingData = existingData.replace(/<th>Time<\/th>/i, "$&\n<th>Mobile Number</th>");
    existingData = existingData.replace(/<tbody>([\s\S]*?)<\/tbody>/i, (_, rows) =>
        "<tbody>" + rows.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, row => {
            let index = 0;
            return row.replace(/<td\b[^>]*>[\s\S]*?<\/td>/gi, cell =>
                ++index === 6 ? cell + "<td></td>" : cell);
        }) + "</tbody>");
    fs.writeFileSync(DATA_FILE, existingData, "utf8");
}

// ==================== HELPER FUNCTIONS ====================

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getEntryCount() {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    const matches = data.match(/<tr\b/gi);
    return Math.max(0, (matches ? matches.length : 0) - 1);
}

function saveOrderRow(order, paymentMethod, paymentStatus) {
    const count = getEntryCount() + 1;

    const itemsHtml = order.items
        .map(item =>
            `${escapeHtml(item.name)} (Qty: ${item.quantity})`
        )
        .join(", ");

    const entry = `
<tr>
    <td>${count}</td>
    <td>${escapeHtml(order.createdAt)}</td>
    <td>${escapeHtml(order.fName)}</td>
    <td>${escapeHtml(order.people)}</td>
    <td>${escapeHtml(order.date)}</td>
    <td>${escapeHtml(order.time)}</td>
    <td>${escapeHtml(order.phone)}</td>
    <td>${itemsHtml}</td>
    <td>${order.totalQuantity}</td>
    <td>₹${order.total.toFixed(2)}</td>
    <td>${escapeHtml(paymentMethod)}</td>
    <td>${escapeHtml(paymentStatus)}</td>
    <td>${escapeHtml(order.orderId)}</td>
</tr>`;

    let fileData = fs.readFileSync(DATA_FILE, "utf8");

    if (!fileData.includes("</tbody>")) {
        throw new Error("The data4.html table is missing </tbody>.");
    }

    fileData = fileData.replace("</tbody>", `${entry}\n</tbody>`);

    fs.writeFileSync(DATA_FILE, fileData, "utf8");
}

// ==================== PAGES ====================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "2.html"));
});

app.get("/menu", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "menu.html"));
});

app.get("/about", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "about.html"));
});

app.get("/Order", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "Order.html"));
});

app.get("/contact", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "contact.html"));
});

app.get("/book", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "book.html"));
});

app.get("/Pay", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "Pay.html"));
});

app.get("/Otp", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "otp.html"));
});

app.get("/payment-success", (req, res) => {
    res.sendFile(
        path.join(__dirname, "views", "payment-success.html")
    );
});

// ==================== STEP 1: BOOKING DETAILS ====================

app.post("/submitA", (req, res) => {
    const { date, fName, people, time, phone, verificationToken } = req.body;
    const verified = verifiedPhones.get(verificationToken);
    if (!verified || verified.phone !== phone || verified.expiresAt <= Date.now()) {
        return res.status(403).send("Please verify your mobile number first.");
    }

    if (
        typeof fName !== "string" || !fName.trim() ||
        !date || !time || !people
    ) {
        return res.status(400).send(
            "Please complete all booking details."
        );
    }

    currentEntry = {
        fName: fName.trim(),
        people: String(people),
        date: String(date),
        time: String(time),
        phone
    };

    verifiedPhones.delete(verificationToken);
    res.redirect("/book");
});

// ==================== STEP 2: RECEIVE COFFEE ORDER ====================

app.post("/order", (req, res) => {
    try {
        const { items, total } = req.body;

        if (!currentEntry.fName) {
            return res.status(400).send(
                "Booking details are missing. Please book first."
            );
        }

        let itemList = [];

        if (typeof items === "string") {
            itemList = [items.trim()];
        } else if (Array.isArray(items)) {
            itemList = items.map(item => String(item).trim());
        }

        const quantityNames = {
            "CAFFE LATTE": "quantity_CAFFE_LATTE",
            "ICED CARAMEL LATTE": "quantity_ICED_CARAMEL_LATTE",
            "CAFFE MOCHA": "quantity_CAFFE_MOCHA",
            "ESPRESSO MACCHIATO": "quantity_ESPRESSO_MACCHIATO",
            "White Chocolate Mocha": "quantity_WHITE_CHOCOLATE_MOCHA",
            "Caramel Macchiato": "quantity_CARAMEL_MACCHIATO",
            "Caffe Americano": "quantity_CAFFE_AMERICANO",
            "Iced Smoked Latte": "quantity_ICED_SMOKED_LATTE",
            "Cappuccino": "quantity_CAPPUCCINO",
            "Iced Caffe Mocha": "quantity_ICED_CAFFE_MOCHA",
            "Vanilla Latte": "quantity_VANILLA_LATTE",
            "Iced Gingerbread Latte": "quantity_ICED_GINGERBREAD_LATTE"
        };

        if (itemList.length === 0) {
            return res.status(400).send(
                "Please select at least one coffee."
            );
        }

        const selectedItems = itemList.map(name => {
            const key = quantityNames[name];

            if (!key) {
                throw new Error("Unknown coffee item: " + name);
            }

            const rawQuantity = req.body[key];
            const quantity = Number(rawQuantity ?? 1);

            if (
                rawQuantity === "" ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > 99
            ) {
                throw new Error("Invalid quantity for " + name);
            }

            return { name, quantity };
        });

        const bill = Number(total);

        if (!Number.isFinite(bill) || bill < 0) {
            return res.status(400).send("Invalid total bill.");
        }

        const orderId = crypto.randomUUID();

        const order = {
            orderId,
            ...currentEntry,
            items: selectedItems,
            total: bill,
            totalQuantity: selectedItems.reduce(
                (sum, item) => sum + item.quantity, 0
            ),
            createdAt: new Date().toLocaleString()
        };

        pendingOrders.set(orderId, order);
        currentEntry = {};

        res.redirect("/Pay?orderId=" + encodeURIComponent(orderId));

    } catch (error) {
        console.error("Order error:", error);
        res.status(400).send(
            error.message || "Unable to process your order."
        );
    }
});

// ==================== STEP 3: SEND ORDER TO PAYMENT PAGE ====================

app.get("/api/order/:id", (req, res) => {
    const order = pendingOrders.get(req.params.id);

    if (!order || completedOrders.has(req.params.id)) {
        return res.status(404).json({
            error: "Order not found or already processed."
        });
    }

    res.json({
        orderId: order.orderId,
        fName: order.fName,
        people: order.people,
        date: order.date,
        time: order.time,
        items: order.items,
        totalQuantity: order.totalQuantity,
        total: order.total
    });
});

// ==================== STEP 4: RECEIVE PAYMENT METHOD ====================

app.post("/payment", (req, res) => {
    try {
        const { orderId, paymentMethod } = req.body;

        if (
            typeof orderId !== "string" ||
            !orderId ||
            completedOrders.has(orderId)
        ) {
            return res.status(400).send(
                "Invalid order or order already processed."
            );
        }

        const order = pendingOrders.get(orderId);

        if (!order) {
            return res.status(404).send(
                "Order not found. Please place your order again."
            );
        }

        const allowedMethods = ["UPI", "Cash", "Card"];

        if (!allowedMethods.includes(paymentMethod)) {
            return res.status(400).send(
                "Please select UPI, Cash, or Card."
            );
        }

        const paymentStatus = paymentMethod === "Cash"
            ? "Pending - Pay at shop"
            : "Awaiting payment verification";

        saveOrderRow(order, paymentMethod, paymentStatus);

        pendingOrders.delete(orderId);
        completedOrders.add(orderId);

        console.log("\n========== ORDER SAVED ==========");
        console.log("Order ID:", order.orderId);
        console.log("Customer:", order.fName);
        console.log("Items:", order.items);
        console.log("Total quantity:", order.totalQuantity);
        console.log("Total bill: ₹" + order.total.toFixed(2));
        console.log("Payment method:", paymentMethod);
        console.log("Payment status:", paymentStatus);
        console.log("File:", DATA_FILE);
        console.log("=================================\n");

        res.redirect("/payment-success");

    } catch (error) {
        console.error("Payment saving error:", error);
        res.status(500).send(
            "Unable to save the order. Please try again."
        );
    }
});

// ==================== ADMIN PAGE ====================

app.get("/admin", (req, res) => {
    const password = req.query.pass;

    if (password === "owner123") {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        res.send(data);
    } else {
        res.status(403).send("Access denied. Invalid password.");
    }
});

// ==================== STEP 5: SEND OTP THROUGH FAST2SMS ====================

app.post("/send-otp", async (req, res) => {
    try {
        const phone = String(req.body.phone || "").trim();

        if (!/^[6-9]\d{9}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit Indian mobile number."
            });
        }

        const apiKey = process.env.FAST2SMS_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "FAST2SMS_API_KEY is missing from .env."
            });
        }

        const otp = String(crypto.randomInt(100000, 1000000));

        const smsMessage =
            `Your verification OTP is ${otp}. It expires in 5 minutes. Do not share it.`;

        const response = await fetch(
            "https://www.fast2sms.com/dev/bulkV2",
            {
                method: "POST",
                headers: {
                    Authorization: apiKey,
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    route: "q",
                    numbers: phone,
                    message: smsMessage
                })
            }
        );

        const responseText = await response.text();
        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            console.error("Fast2SMS returned a non-JSON response.");

            return res.status(502).json({
                success: false,
                message: "Fast2SMS returned an unexpected response."
            });
        }

        if (!response.ok || data.return !== true) {
            console.error("Fast2SMS error:", data);

            return res.status(502).json({
                success: false,
                message: data.message ||
                    "Fast2SMS rejected the SMS request."
            });
        }

        otpStore.set(phone, {
            otp,
            expiresAt: Date.now() + 5 * 60 * 1000,
            attempts: 0
        });

        return res.json({
            success: true,
            message: "OTP request accepted. Enter the OTP received on your phone."
        });

    } catch (error) {
        console.error("Send OTP error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error while sending OTP."
        });
    }
});

// ==================== STEP 6: VERIFY OTP ====================

app.post("/verify-otp", (req, res) => {
    const phone = String(req.body.phone || "").trim();
    const otp = String(req.body.otp || "").trim();

    if (
        !/^[6-9]\d{9}$/.test(phone) ||
        !/^\d{6}$/.test(otp)
    ) {
        return res.status(400).json({
            success: false,
            message: "Enter a valid mobile number and six-digit OTP."
        });
    }

    const saved = otpStore.get(phone);

    if (!saved) {
        return res.status(400).json({
            success: false,
            message: "OTP not found. Please request a new OTP."
        });
    }

    if (Date.now() > saved.expiresAt) {
        otpStore.delete(phone);

        return res.status(400).json({
            success: false,
            message: "OTP expired. Please request a new OTP."
        });
    }

    if (saved.attempts >= 5) {
        otpStore.delete(phone);

        return res.status(429).json({
            success: false,
            message: "Too many incorrect attempts. Request a new OTP."
        });
    }

    if (saved.otp !== otp) {
        saved.attempts++;

        if (saved.attempts >= 5) {
            otpStore.delete(phone);

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        return res.status(400).json({
            success: false,
            message: "Incorrect OTP. Please try again."
        });
    }

    otpStore.delete(phone);
    const verificationToken = crypto.randomBytes(32).toString("hex");
    for (const [token, entry] of verifiedPhones) {
        if (entry.expiresAt <= Date.now()) verifiedPhones.delete(token);
    }
    verifiedPhones.set(verificationToken, { phone, expiresAt: Date.now() + 10 * 60 * 1000 });

    return res.json({
        success: true,
        message: "OTP verified successfully!",
        verificationToken,
        redirect: "/Order"
    });
});

// ==================== START SERVER ====================

const port = process.env.PORT || 4000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

// Admin login page: /admin?pass=owner123
