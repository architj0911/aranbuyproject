// ==== CHECK IF USER IS LOGGED IN ON PAGE LOAD ====
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    initializeGoogleSignIn();
});

function checkLoginStatus() {
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
    
    if (loggedInUser) {
        // User is logged in - show logged in panel
        showLoggedInPanel(loggedInUser);
    } else {
        // User is not logged in - show auth panel
        showAuthPanel();
    }
}

function showLoggedInPanel(user) {
    document.getElementById("loggedInPanel").style.display = "block";
    document.getElementById("authPanel").style.display = "none";
    
    // Display user information
    const displayName = document.getElementById("displayUserName");
    const displayEmail = document.getElementById("displayUserEmail");
    const userAvatar = document.querySelector(".user-avatar");
    
    displayName.textContent = user.name || "User";
    
    // Handle different login providers
    if (user.email) {
        displayEmail.textContent = user.email;
    } else if (user.phone) {
        displayEmail.textContent = user.phone;
    } else {
        displayEmail.textContent = "Account Active";
    }
    
    // Display Google avatar if available
    if (user.avatar) {
        userAvatar.innerHTML = `<img src="${user.avatar}" alt="${user.name}">`;
    }
    
    // Update login time
    updateLoginTime();
}

function showAuthPanel() {
    document.getElementById("loggedInPanel").style.display = "none";
    document.getElementById("authPanel").style.display = "block";
}

function updateLoginTime() {
    const loginTimeElement = document.getElementById("loginTime");
    const loginTimestamp = localStorage.getItem("loginTimestamp");
    
    if (loginTimestamp) {
        const loginDate = new Date(parseInt(loginTimestamp));
        const now = new Date();
        const diffMs = now - loginDate;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) {
            loginTimeElement.textContent = "Logged in just now";
        } else if (diffMins < 60) {
            loginTimeElement.textContent = `Logged in ${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
        } else {
            const diffHours = Math.floor(diffMins / 60);
            loginTimeElement.textContent = `Logged in ${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        }
    }
}

// ==== LOGOUT FUNCTIONALITY ====
document.getElementById("logoutBtn").addEventListener("click", function() {
    // Confirm logout
    if (confirm("Are you sure you want to logout?")) {
        // Remove user data
        localStorage.removeItem("loggedInUser");
        localStorage.removeItem("loginTimestamp");
        
        // Show success message
        showMessage("success", "You have been logged out successfully!");
        
        // Switch to auth panel after a short delay
        setTimeout(() => {
            showAuthPanel();
            // Reset login method to email
            resetLoginMethod();
        }, 1000);
    }
});

// ==== ELEMENTS ====
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginPhoneForm = document.getElementById("loginPhoneForm");
const registerPhoneForm = document.getElementById("registerPhoneForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginPhone = document.getElementById("loginPhone");

const regName = document.getElementById("regName");
const regEmail = document.getElementById("regEmail");
const regPassword = document.getElementById("regPassword");
const regPhoneName = document.getElementById("regPhoneName");
const regPhone = document.getElementById("regPhone");

const tabs = document.querySelectorAll(".auth-tab");
const panels = document.querySelectorAll(".auth-panel");

// OTP Storage
let currentOTP = {
    login: null,
    register: null
};

let pendingPhoneData = {
    login: null,
    register: null
};

// ==== TAB TOGGLE (Login / Register) ====
tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        const target = tab.dataset.tab;

        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");

        panels.forEach(panel => panel.classList.remove("active"));
        if (target === "login") {
            document.getElementById("loginPanel").classList.add("active");
            resetLoginMethod();
        } else {
            document.getElementById("registerPanel").classList.add("active");
            resetRegisterMethod();
        }
    });
});

// ==== METHOD TOGGLE (Email / Phone) ====
document.querySelectorAll(".method-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        const panel = tab.closest(".auth-panel");
        const method = tab.dataset.method;
        
        // Toggle method tab active
        panel.querySelectorAll(".method-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        // Toggle forms
        panel.querySelectorAll(".auth-method-form").forEach(form => form.classList.remove("active"));
        
        if (panel.id === "loginPanel") {
            if (method === "email") {
                loginForm.classList.add("active");
            } else {
                loginPhoneForm.classList.add("active");
            }
            // Hide OTP verification
            document.getElementById("loginOtpVerification").style.display = "none";
        } else {
            if (method === "email") {
                registerForm.classList.add("active");
            } else {
                registerPhoneForm.classList.add("active");
            }
            // Hide OTP verification
            document.getElementById("registerOtpVerification").style.display = "none";
        }
    });
});

// ==== RESET FUNCTIONS ====
function resetLoginMethod() {
    document.querySelector('#loginPanel .method-tab[data-method="email"]').click();
    document.getElementById("loginOtpVerification").style.display = "none";
    loginForm.reset();
    loginPhoneForm.reset();
}

function resetRegisterMethod() {
    document.querySelector('#registerPanel .method-tab[data-method="email"]').click();
    document.getElementById("registerOtpVerification").style.display = "none";
    registerForm.reset();
    registerPhoneForm.reset();
}

// ==== EMAIL REGISTER ====
if (registerForm) {
    registerForm.addEventListener("submit", e => {
        e.preventDefault();

        const name = regName.value.trim();
        const email = regEmail.value.trim();
        const password = regPassword.value.trim();

        let users = JSON.parse(localStorage.getItem("users")) || [];

        if (users.find(u => u.email === email)) {
            showMessage("error", "Account already exists. Please login.");
            document.querySelector('.auth-tab[data-tab="login"]').click();
            return;
        }

        users.push({ name, email, password, provider: 'email' });
        localStorage.setItem("users", JSON.stringify(users));

        showMessage("success", "Registration successful! Please login.");
        regName.value = "";
        regEmail.value = "";
        regPassword.value = "";
        document.querySelector('.auth-tab[data-tab="login"]').click();
    });
}

// ==== EMAIL LOGIN ====
if (loginForm) {
    loginForm.addEventListener("submit", e => {
        e.preventDefault();

        const email = loginEmail.value.trim();
        const password = loginPassword.value.trim();

        const users = JSON.parse(localStorage.getItem("users")) || [];
        const user = users.find(u => u.email === email);

        if (!user) {
            showMessage("error", "Account not found. Please register.");
            document.querySelector('.auth-tab[data-tab="register"]').click();
            return;
        }

        if (user.password !== password) {
            showMessage("error", "Incorrect password!");
            return;
        }

        // Store login timestamp
        localStorage.setItem("loginTimestamp", Date.now().toString());
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        
        showMessage("success", `Welcome back, ${user.name}!`);
        
        setTimeout(() => {
            showLoggedInPanel(user);
        }, 1500);
    });
}

// ==== PHONE LOGIN ====
if (loginPhoneForm) {
    loginPhoneForm.addEventListener("submit", e => {
        e.preventDefault();

        const phone = loginPhone.value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            showMessage("error", "Please enter a valid 10-digit phone number");
            return;
        }

        const users = JSON.parse(localStorage.getItem("users")) || [];
        const user = users.find(u => u.phone === phone);

        if (!user) {
            showMessage("error", "Phone number not registered. Please register first.");
            return;
        }

        // Generate and send OTP
        const otp = generateOTP();
        currentOTP.login = otp;
        pendingPhoneData.login = { phone, user };

        // Show OTP in console (In production, send via SMS API)
        console.log(`OTP for ${phone}: ${otp}`);
        alert(`Your OTP is: ${otp}\n(In production, this will be sent via SMS)`);

        // Show OTP verification
        loginPhoneForm.classList.remove("active");
        document.getElementById("loginPhoneDisplay").textContent = phone;
        document.getElementById("loginOtpVerification").style.display = "block";
    });
}

// ==== PHONE REGISTER ====
if (registerPhoneForm) {
    registerPhoneForm.addEventListener("submit", e => {
        e.preventDefault();

        const name = regPhoneName.value.trim();
        const phone = regPhone.value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            showMessage("error", "Please enter a valid 10-digit phone number");
            return;
        }

        const users = JSON.parse(localStorage.getItem("users")) || [];

        if (users.find(u => u.phone === phone)) {
            showMessage("error", "Phone number already registered. Please login.");
            document.querySelector('.auth-tab[data-tab="login"]').click();
            return;
        }

        // Generate and send OTP
        const otp = generateOTP();
        currentOTP.register = otp;
        pendingPhoneData.register = { name, phone };

        // Show OTP in console (In production, send via SMS API)
        console.log(`OTP for ${phone}: ${otp}`);
        alert(`Your OTP is: ${otp}\n(In production, this will be sent via SMS)`);

        // Show OTP verification
        registerPhoneForm.classList.remove("active");
        document.getElementById("regPhoneDisplay").textContent = phone;
        document.getElementById("registerOtpVerification").style.display = "block";
    });
}

// ==== OTP INPUT HANDLING ====
document.querySelectorAll(".otp-input").forEach((input, index, inputs) => {
    input.addEventListener("input", (e) => {
        if (e.target.value.length === 1) {
            // Move to next input
            if (index < inputs.length - 1) {
                inputs[index + 1].focus();
            }
        }
    });

    input.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !e.target.value) {
            // Move to previous input
            if (index > 0) {
                inputs[index - 1].focus();
            }
        }
    });

    // Only allow numbers
    input.addEventListener("keypress", (e) => {
        if (!/[0-9]/.test(e.key)) {
            e.preventDefault();
        }
    });
});

// ==== VERIFY LOGIN OTP ====
document.getElementById("verifyLoginOtp").addEventListener("click", () => {
    const otpInputs = document.querySelectorAll("#loginOtpVerification .otp-input");
    const enteredOTP = Array.from(otpInputs).map(input => input.value).join("");

    if (enteredOTP.length !== 6) {
        showMessage("error", "Please enter the complete OTP");
        return;
    }

    if (enteredOTP === currentOTP.login) {
        const user = pendingPhoneData.login.user;
        
        // Store login timestamp
        localStorage.setItem("loginTimestamp", Date.now().toString());
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        
        showMessage("success", `Welcome back, ${user.name}!`);
        
        setTimeout(() => {
            showLoggedInPanel(user);
        }, 1500);
    } else {
        showMessage("error", "Invalid OTP. Please try again.");
        otpInputs.forEach(input => input.value = "");
        otpInputs[0].focus();
    }
});

// ==== VERIFY REGISTER OTP ====
document.getElementById("verifyRegisterOtp").addEventListener("click", () => {
    const otpInputs = document.querySelectorAll("#registerOtpVerification .otp-input");
    const enteredOTP = Array.from(otpInputs).map(input => input.value).join("");

    if (enteredOTP.length !== 6) {
        showMessage("error", "Please enter the complete OTP");
        return;
    }

    if (enteredOTP === currentOTP.register) {
        const { name, phone } = pendingPhoneData.register;
        
        let users = JSON.parse(localStorage.getItem("users")) || [];
        const newUser = { name, phone, provider: 'phone' };
        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));

        // Store login timestamp
        localStorage.setItem("loginTimestamp", Date.now().toString());
        localStorage.setItem("loggedInUser", JSON.stringify(newUser));
        
        showMessage("success", `Welcome to AranBuy, ${name}!`);
        
        setTimeout(() => {
            showLoggedInPanel(newUser);
        }, 1500);
    } else {
        showMessage("error", "Invalid OTP. Please try again.");
        otpInputs.forEach(input => input.value = "");
        otpInputs[0].focus();
    }
});

// ==== RESEND OTP ====
document.getElementById("resendLoginOtp").addEventListener("click", () => {
    const otp = generateOTP();
    currentOTP.login = otp;
    console.log(`New OTP for ${pendingPhoneData.login.phone}: ${otp}`);
    alert(`Your new OTP is: ${otp}\n(In production, this will be sent via SMS)`);
    showMessage("success", "OTP resent successfully!");
});

document.getElementById("resendRegisterOtp").addEventListener("click", () => {
    const otp = generateOTP();
    currentOTP.register = otp;
    console.log(`New OTP for ${pendingPhoneData.register.phone}: ${otp}`);
    alert(`Your new OTP is: ${otp}\n(In production, this will be sent via SMS)`);
    showMessage("success", "OTP resent successfully!");
});

// ==== BACK BUTTONS ====
document.getElementById("backFromLoginOtp").addEventListener("click", () => {
    document.getElementById("loginOtpVerification").style.display = "none";
    loginPhoneForm.classList.add("active");
    document.querySelectorAll("#loginOtpVerification .otp-input").forEach(input => input.value = "");
});

document.getElementById("backFromRegisterOtp").addEventListener("click", () => {
    document.getElementById("registerOtpVerification").style.display = "none";
    registerPhoneForm.classList.add("active");
    document.querySelectorAll("#registerOtpVerification .otp-input").forEach(input => input.value = "");
});

// ==== GOOGLE SIGN IN HANDLER ====
function handleGoogleSignIn(response) {
    try {
        // Decode the JWT token to get user info
        const payload = JSON.parse(atob(response.credential.split('.')[1]));
        
        const googleUser = {
            name: payload.name,
            email: payload.email,
            googleId: payload.sub,
            avatar: payload.picture,
            provider: 'google'
        };

        let users = JSON.parse(localStorage.getItem("users")) || [];

        // Check if user exists
        let existingUser = users.find(u => 
            u.email === googleUser.email || 
            (u.googleId && u.googleId === googleUser.googleId)
        );

        if (existingUser) {
            // Login existing user - merge avatar if not present
            if (googleUser.avatar && !existingUser.avatar) {
                existingUser.avatar = googleUser.avatar;
                // Update user in storage
                const userIndex = users.findIndex(u => u.email === existingUser.email);
                users[userIndex] = existingUser;
                localStorage.setItem("users", JSON.stringify(users));
            }
            
            // Store login timestamp
            localStorage.setItem("loginTimestamp", Date.now().toString());
            localStorage.setItem("loggedInUser", JSON.stringify(existingUser));
            
            showMessage("success", `Welcome back, ${existingUser.name}!`);
            
            setTimeout(() => {
                showLoggedInPanel(existingUser);
            }, 1500);
        } else {
            // Register new Google user
            users.push(googleUser);
            localStorage.setItem("users", JSON.stringify(users));
            
            // Store login timestamp
            localStorage.setItem("loginTimestamp", Date.now().toString());
            localStorage.setItem("loggedInUser", JSON.stringify(googleUser));
            
            showMessage("success", `Welcome to AranBuy, ${googleUser.name}!`);
            
            setTimeout(() => {
                showLoggedInPanel(googleUser);
            }, 1500);
        }
    } catch (error) {
        console.error("Google Sign-In Error:", error);
        showMessage("error", "Google Sign-In failed. Please try again.");
    }
}

// ==== UTILITY FUNCTIONS ====
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function showMessage(type, message) {
    // Remove existing messages
    const existing = document.querySelector(".success-message, .error-message");
    if (existing) existing.remove();

    // Create new message
    const msgDiv = document.createElement("div");
    msgDiv.className = type === "success" ? "success-message" : "error-message";
    msgDiv.innerHTML = `
        <i class="fa-solid fa-${type === "success" ? "circle-check" : "circle-xmark"}"></i>
        <span>${message}</span>
    `;

    // Insert at the top of visible box
    const loggedInPanel = document.getElementById("loggedInPanel");
    const authPanel = document.getElementById("authPanel");
    
    if (loggedInPanel.style.display !== "none") {
        loggedInPanel.insertBefore(msgDiv, loggedInPanel.firstChild);
    } else {
        const activePanel = document.querySelector(".auth-panel.active");
        if (activePanel) {
            activePanel.insertBefore(msgDiv, activePanel.firstChild);
        } else {
            authPanel.insertBefore(msgDiv, authPanel.firstChild);
        }
    }

    // Auto remove after 4 seconds
    setTimeout(() => {
        msgDiv.style.opacity = "0";
        setTimeout(() => msgDiv.remove(), 300);
    }, 4000);
}

// ==== INITIALIZE GOOGLE SIGN-IN ====
function initializeGoogleSignIn() {
    if (typeof google !== 'undefined' && google.accounts) {
        google.accounts.id.initialize({
            client_id: 'YOUR_GOOGLE_CLIENT_ID_HERE',
            callback: handleGoogleSignIn
        });

        // Render buttons
        google.accounts.id.renderButton(
            document.querySelector(".g_id_signin"),
            { 
                type: "standard",
                size: "large",
                theme: "outline",
                text: "continue_with",
                shape: "rectangular",
                width: 320
            }
        );

        google.accounts.id.renderButton(
            document.querySelector(".g_id_signin_reg"),
            { 
                type: "standard",
                size: "large",
                theme: "outline",
                text: "signup_with",
                shape: "rectangular",
                width: 320
            }
        );
    }
}

// ==== AUTO-FOCUS FIRST INPUT ON TAB SWITCH ====
tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        setTimeout(() => {
            const activePanel = document.querySelector(".auth-panel.active");
            const firstInput = activePanel.querySelector("input:not([type='hidden'])");
            if (firstInput) firstInput.focus();
        }, 100);
    });
});