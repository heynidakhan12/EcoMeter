// ===== Global user state =====
let currentUserId = localStorage.getItem("userId") || null;
let currentUsername = localStorage.getItem("username") || null;

// ===== INDEX PAGE (hero + auth) =====
const loginScreen = document.getElementById("screen-login");
const registerScreen = document.getElementById("screen-register");

if (loginScreen && registerScreen) {
  const btnStart = document.getElementById("btn-start");
  const linkGoRegister = document.getElementById("link-go-register");
  const linkGoLogin = document.getElementById("link-go-login");
  const loginBtn = document.getElementById("login-btn");
  const registerBtn = document.getElementById("register-btn");

  if (btnStart) {
    btnStart.onclick = () => {
      window.scrollTo({ top: loginScreen.offsetTop - 80, behavior: "smooth" });
    };
  }

  linkGoRegister.onclick = (e) => {
    e.preventDefault();
    loginScreen.classList.add("hidden");
    registerScreen.classList.remove("hidden");
  };

  linkGoLogin.onclick = (e) => {
    e.preventDefault();
    registerScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
  };

  // Register
  registerBtn.onclick = async () => {
    const username = document.getElementById("reg-username").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const pass2 = document.getElementById("reg-password2").value;

    if (!username || !email || !password || !pass2) {
      alert("All fields are required");
      return;
    }
    if (password !== pass2) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Registration failed");
        return;
      }
      alert("Registered! Please login.");
      registerScreen.classList.add("hidden");
      loginScreen.classList.remove("hidden");
    } catch {
      alert("Network error while registering");
    }
  };

  // Login
  loginBtn.onclick = async () => {
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
      alert("Enter email and password");
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }
      currentUserId = data.userId;
      currentUsername = data.username;
      localStorage.setItem("userId", currentUserId);
      localStorage.setItem("username", currentUsername);
      window.location.href = "dashboard.html";
    } catch {
      alert("Network error while logging in");
    }
  };
}

// ===== DASHBOARD PAGE =====
const totalCo2El = document.getElementById("total-co2");

if (totalCo2El) {
  if (!currentUserId) {
    window.location.href = "index.html";
  }

  const headerUsername = document.getElementById("header-username");
  if (headerUsername && currentUsername) {
    headerUsername.textContent = currentUsername;
  }

  const travelInput = document.getElementById("travel-km");
  const elecInput = document.getElementById("electricity-kwh");
  const foodInput = document.getElementById("food-kg");
  const shopInput = document.getElementById("shopping-items");
  const saveBtn = document.getElementById("save-emission-btn");
  const recordsList = document.getElementById("records-list");
  const logoutBtn = document.getElementById("logout-btn");
  const profileUserEl = document.getElementById("profile-username");
  const profileSummaryEl = document.getElementById("profile-summary");

  if (profileUserEl && currentUsername) {
    profileUserEl.textContent = currentUsername;
  }

  // Tabs
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabSections = document.querySelectorAll(".tab-section");

  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      tabSections.forEach(sec => {
        sec.classList.toggle("hidden", sec.id !== target);
      });
      tabButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // Load summary
  async function loadSummary() {
    try {
      const res = await fetch(`/api/summary?userId=${currentUserId}`);
      const data = await res.json();
      totalCo2El.textContent = `${data.totalCo2} kg CO₂`;

      if (profileSummaryEl) {
        profileSummaryEl.textContent = `Quick status: ${data.totalCo2} kg CO₂ emitted.`;
      }

      recordsList.innerHTML = "";
      (data.records || []).slice(-10).reverse().forEach(r => {
        const li = document.createElement("li");
        li.textContent = `${r.date}: ${r.totalCo2} kg (T:${r.travelKm}km, E:${r.electricityKwh}kWh)`;
        recordsList.appendChild(li);
      });
    } catch (err) {
      console.error(err);
    }
  }
  // ===== Suggestions (More tips button) =====
  const tipTitleEl = document.getElementById("tip-title");
  const tipImpactEl = document.getElementById("tip-impact");
  const tipDescEl = document.getElementById("tip-desc");
  const nextTipBtn = document.getElementById("btn-next-tip");

  const tips = [
    {
      title: "Use public transport",
      impact: "Impact: save up to 2–3 kg CO₂ per short trip",
      desc: "Replace solo car rides with bus, metro, or shared cabs whenever possible."
    },
    {
      title: "Switch to LED bulbs",
      impact: "Impact: up to 50–70% less electricity than old bulbs",
      desc: "LED bulbs use less power and last longer, cutting both CO₂ and costs."
    },
    {
      title: "Unplug idle devices",
      impact: "Impact: reduce standby power by 5–10%",
      desc: "Chargers, TVs and routers still draw power in standby. Turn them off when not needed."
    },
    {
      title: "Carry a reusable bag",
      impact: "Impact: avoid dozens of plastic bags each month",
      desc: "Reusable cloth or jute bags cut plastic waste and emissions from production."
    },
    {
      title: "Eat more plant‑based meals",
      impact: "Impact: meat‑heavy diets can emit 2–3× more CO₂",
      desc: "Replacing a few meat meals with beans, lentils or vegetables lowers your footprint."
    }
  ];

  let currentTipIndex = 0;

  function showTip(index) {
    const tip = tips[index];
    if (!tip) return;
    tipTitleEl.textContent = tip.title;
    tipImpactEl.textContent = tip.impact;
    tipDescEl.textContent = tip.desc;
  }

  if (nextTipBtn && tipTitleEl && tipImpactEl && tipDescEl) {
    nextTipBtn.onclick = () => {
      currentTipIndex = (currentTipIndex + 1) % tips.length;
      showTip(currentTipIndex);
    };
    // ensure first tip is shown correctly
    showTip(currentTipIndex);
  }

  // Save emission
  saveBtn.onclick = async () => {
    const body = {
      userId: currentUserId,
      travelKm: travelInput.value,
      electricityKwh: elecInput.value,
      foodKg: foodInput.value,
      shoppingItems: shopInput.value
    };

    try {
      const res = await fetch("/api/emissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Error saving");
        return;
      }

      travelInput.value = "";
      elecInput.value = "";
      foodInput.value = "";
      shopInput.value = "";

      await loadSummary();
    } catch {
      alert("Network error while saving");
    }
  };

  // Logout
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      localStorage.clear();
      window.location.href = "index.html";
    };
  }

  // ===== Eco AI assistant (rule-based) =====
  const chatInput = document.getElementById("chat-input");
  const chatBtn = document.getElementById("btn-chat-estimate");
  const chatResult = document.getElementById("chat-result");

  // 1) Estimation helper (same as before)
  function estimateFromText(text) {
    const lower = text.toLowerCase();

    let minutesMatch = lower.match(/(\d+)\s*min/);
    let distanceKm = 0;
    if (minutesMatch) {
      const mins = Number(minutesMatch[1]);
      const speedKmh = 20;
      distanceKm = +(speedKmh * (mins / 60)).toFixed(1);
    }

    function hoursFor(keywordRegex) {
      const regex = new RegExp("(\\d+)\\s*(?:hrs?|hours?).*(" + keywordRegex + ")");
      const m = lower.match(regex);
      return m ? Number(m[1]) : 0;
    }

    const laptopH = hoursFor("laptop");
    const fanH = hoursFor("fan");
    const phoneH = hoursFor("phone|mobile|phn");
    const lightH = hoursFor("light|bulb");

    const laptopKw = 0.06;
    const fanKw = 0.075;
    const phoneKw = 0.005;
    const lightKw = 0.01;

    const kwhLaptop = laptopH * laptopKw;
    const kwhFan = fanH * fanKw;
    const kwhPhone = phoneH * phoneKw;
    const kwhLight = lightH * lightKw;

    const totalKwh = +(kwhLaptop + kwhFan + kwhPhone + kwhLight).toFixed(2);
    const travelCo2 = +(distanceKm * 0.23).toFixed(2);
    const elecCo2 = +(totalKwh * 0.82).toFixed(2);

    return {
      distanceKm,
      totalKwh,
      travelCo2,
      elecCo2,
      totalCo2: +(travelCo2 + elecCo2).toFixed(2)
    };
  }

  // 2) Simple chatbot logic
  function generateAiReply(text) {
    const msg = text.toLowerCase();

    // identity / small talk
    if (msg.includes("are you human")) {
      return "No, I’m not human. I’m an AI assistant trained to help you track and reduce your carbon footprint.";
    }
    if (msg.includes("who are you") || msg.includes("what are you")) {
      return "I’m Eco AI, a small assistant inside EcoMeter that explains your carbon footprint and suggests ways to reduce it.";
    }
    if (msg.includes("hello") || msg.includes("hi")) {
      return "Hello! Tell me what you did today, or ask how to reduce your CO₂ emissions.";
    }

    // questions about reducing emissions
    if (msg.includes("reduce") && msg.includes("co2")) {
      return "You can reduce CO₂ emissions by:\n• Using public transport, carpool, or walking for short trips.\n• Switching off lights, fans and laptop when not in use.\n• Using efficient LED bulbs and energy‑star appliances.\n• Eating more plant‑based meals and wasting less food.\n• Buying fewer new clothes/gadgets and reusing items.";
    }
    if (msg.includes("tips") || msg.includes("how to be eco")) {
      return "Some quick eco tips: carry a reusable bag and bottle, avoid single‑use plastic, unplug chargers when not used, and prefer local products to reduce transport emissions.";
    }

    // 3) If user describes activities -> estimation
    const est = estimateFromText(text);
    if (est.distanceKm > 0 || est.totalKwh > 0) {
      return `Here is an estimate for your description:\n` +
        `• Travel distance ≈ ${est.distanceKm} km\n` +
        `• Electricity use ≈ ${est.totalKwh} kWh\n` +
        `• Travel CO₂ ≈ ${est.travelCo2} kg\n` +
        `• Electricity CO₂ ≈ ${est.elecCo2} kg\n` +
        `Total ≈ ${est.totalCo2} kg CO₂.`;
    }

    // fallback
    return "I did not fully understand that. Try asking about CO₂ reduction tips, or describe your day like: 'travelled 25 minutes to college, laptop 5 hrs, fan 7 hrs'.";
  }

  if (chatBtn && chatInput && chatResult) {
    chatBtn.onclick = () => {
      const txt = chatInput.value.trim();
      if (!txt) {
        alert("Type a question or describe your activities first");
        return;
      }
      const reply = generateAiReply(txt);
      chatResult.textContent = reply;
    };
  }


  // Initial data
  loadSummary();
}
