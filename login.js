const API_BASE = "http://localhost:3000";

// Elements
const signInBtn = document.getElementById("signInBtn");
const signUpBtn = document.getElementById("signUpBtn");
const signInForm = document.getElementById("signInForm");
const signUpForm = document.getElementById("signUpForm");
const loginError = document.getElementById("loginError");
const registerError = document.getElementById("registerError");
const registerPasswordInput = document.getElementById("registerPassword");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminError = document.getElementById("adminError");

// Password strength validation function
function validatePasswordStrength(password) {
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };

    return requirements;
}

function updatePasswordStrengthUI(password) {
    if (!password) {
        document.getElementById("passwordStrengthIndicator").style.display = "none";
        return;
    }

    document.getElementById("passwordStrengthIndicator").style.display = "block";

    const requirements = validatePasswordStrength(password);
    const meetsAll = Object.values(requirements).every(v => v);

    // Update requirement indicators
    const updateRequirement = (id, met) => {
        const element = document.getElementById(id);
        const icon = element.querySelector(".requirement-icon");
        if (met) {
            icon.textContent = "✅";
            element.style.color = "#27ae60";
        } else {
            icon.textContent = "❌";
            element.style.color = "#e74c3c";
        }
    };

    updateRequirement("req-length", requirements.length);
    updateRequirement("req-uppercase", requirements.uppercase);
    updateRequirement("req-lowercase", requirements.lowercase);
    updateRequirement("req-number", requirements.number);
    updateRequirement("req-special", requirements.special);

    // Update strength bar
    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");
    const metCount = Object.values(requirements).filter(v => v).length;

    if (metCount === 0) {
        strengthBar.style.width = "0%";
        strengthBar.style.backgroundColor = "#e74c3c";
        strengthText.textContent = "Very Weak";
        strengthText.style.color = "#e74c3c";
    } else if (metCount <= 2) {
        strengthBar.style.width = "20%";
        strengthBar.style.backgroundColor = "#e74c3c";
        strengthText.textContent = "Weak";
        strengthText.style.color = "#e74c3c";
    } else if (metCount === 3) {
        strengthBar.style.width = "60%";
        strengthBar.style.backgroundColor = "#f39c12";
        strengthText.textContent = "Fair";
        strengthText.style.color = "#f39c12";
    } else if (metCount === 4) {
        strengthBar.style.width = "80%";
        strengthBar.style.backgroundColor = "#2ecc71";
        strengthText.textContent = "Good";
        strengthText.style.color = "#2ecc71";
    } else {
        strengthBar.style.width = "100%";
        strengthBar.style.backgroundColor = "#27ae60";
        strengthText.textContent = "Strong";
        strengthText.style.color = "#27ae60";
    }

    return meetsAll;
}

// Real-time password strength feedback
registerPasswordInput.addEventListener("input", (e) => {
    updatePasswordStrengthUI(e.target.value);
});

// Switch forms
signInBtn.addEventListener("click", () => {
    signInForm.classList.add("active");
    signUpForm.classList.remove("active");
    signInBtn.classList.add("active");
    signUpBtn.classList.remove("active");
    loginError.textContent = "";
    registerError.textContent = "";
});

signUpBtn.addEventListener("click", () => {
    signInForm.classList.remove("active");
    signUpForm.classList.add("active");
    signUpBtn.classList.add("active");
    signInBtn.classList.remove("active");
    loginError.textContent = "";
    registerError.textContent = "";
});

// SIGN UP  ->  backend
signUpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("registerEmail").value.trim();
    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value;

    registerError.textContent = "";

    // Validate password strength
    const isStrongPassword = updatePasswordStrengthUI(password);

    if (!isStrongPassword) {
        registerError.style.color = "#e74c3c";
        registerError.textContent = "❌ Password is not strong enough! Please meet all requirements.";
        
        // Show alert popup
        alert("🔐 Strong Password Required!\n\nYour password must contain:\n✓ At least 8 characters\n✓ At least one uppercase letter (A-Z)\n✓ At least one lowercase letter (a-z)\n✓ At least one number (0-9)\n✓ At least one special character (!@#$%^&*)");
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, username, password })
        });

        const data = await res.json();

        if (!data.success) {
            registerError.style.color = "#e74c3c";
            registerError.textContent = data.message || "Registration failed.";
            return;
        }

        registerError.style.color = "#27ae60";
        registerError.textContent = "Registration successful! Please sign in.";
        setTimeout(() => signInBtn.click(), 1000);
    } catch (err) {
        console.error(err);
        registerError.style.color = "#e74c3c";
        registerError.textContent = "Error connecting to server.";
    }
});

// SIGN IN  ->  backend
signInForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    loginError.textContent = "";

    try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!data.success) {
            loginError.style.color = "#e74c3c";
            loginError.textContent = data.message || "Login failed.";
            return;
        }

        // Save logged in user on frontend
        sessionStorage.setItem("isLoggedIn", "true");
        sessionStorage.setItem("currentUser", data.username);
        

        window.location.href = "dashboard.html";   // go to dashboard page
    } catch (err) {
        console.error(err);
        loginError.style.color = "#e74c3c";
        loginError.textContent = "Error connecting to server.";
    }
});

// ADMIN LOGIN  ->  backend
adminLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    adminError.textContent = "";

    try {
        const res = await fetch(`${API_BASE}/api/auth/admin-login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!data.success) {
            adminError.style.color = "#e74c3c";
            adminError.textContent = data.message || "Admin login failed.";
            return;
        }

        // Save logged in admin on frontend
        sessionStorage.setItem("isAdminLoggedIn", "true");
        sessionStorage.setItem("currentAdmin", data.username);

        window.location.href = "admin.html";   // go to admin page
    } catch (err) {
        console.error(err);
        adminError.style.color = "#e74c3c";
        adminError.textContent = "Error connecting to server.";
    }
});
