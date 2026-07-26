const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

// Simple in‑memory “DB”
let users = [];          // {id, username, email, password}
let emissions = [];      // {userId, date, travelKm, electricityKwh, foodKg, shoppingItems, totalCo2}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Helper: emission factors (very rough, but ok for mini project) [web:132]
const FACTORS = {
    travelPerKm: 0.23,        // kg CO2 per km (car average)
    electricityPerKwh: 0.82,  // India grid average
    foodPerKg: 5,             // mixed-food average
    shoppingPerItem: 10       // generic item
};

function calculateCo2(data) {
    const travel = (Number(data.travelKm) || 0) * FACTORS.travelPerKm;
    const elec = (Number(data.electricityKwh) || 0) * FACTORS.electricityPerKwh;
    const food = (Number(data.foodKg) || 0) * FACTORS.foodPerKg;
    const shop = (Number(data.shoppingItems) || 0) * FACTORS.shoppingPerItem;
    return +(travel + elec + food + shop).toFixed(2);
}

// API: register
app.post("/api/register", (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: "All fields required" });
    }
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ message: "Email already registered" });
    }
    const newUser = { id: users.length + 1, username, email, password };
    users.push(newUser);
    res.json({ message: "Registered", userId: newUser.id });
});

// API: login (very simple)
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ message: "Logged in", userId: user.id, username: user.username });
});

// API: add emission record
app.post("/api/emissions", (req, res) => {
    const { userId, travelKm, electricityKwh, foodKg, shoppingItems } = req.body;
    if (!userId) return res.status(400).json({ message: "userId required" });

    const totalCo2 = calculateCo2({ travelKm, electricityKwh, foodKg, shoppingItems });
    const record = {
        userId: Number(userId),
        date: new Date().toISOString().substring(0, 10),
        travelKm: Number(travelKm) || 0,
        electricityKwh: Number(electricityKwh) || 0,
        foodKg: Number(foodKg) || 0,
        shoppingItems: Number(shoppingItems) || 0,
        totalCo2
    };
    emissions.push(record);
    res.json({ message: "Saved", record });
});

// API: get summary for dashboard
app.get("/api/summary", (req, res) => {
    const userId = Number(req.query.userId);
    const userRecords = emissions.filter(e => e.userId === userId);
    const total = userRecords.reduce((sum, r) => sum + r.totalCo2, 0);
    res.json({ totalCo2: +total.toFixed(2), records: userRecords });
});


app.listen(PORT, () => {
    console.log(`EcoMeter server running on port ${PORT}`);
});
