function togglePassword(id, button) {
    const input = document.getElementById(id);

    if (input.type === "password") {
        input.type = "text";
        button.textContent = "Hide";
    } else {
        input.type = "password";
        button.textContent = "Show";
    }
}

// Signup functionality
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("signupPassword").value;
        const message = document.getElementById("message");

        if (!name || !email || !phone || !password) {
            message.style.color = "red";
            message.textContent = "Please fill all fields.";
            return;
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            message.style.color = "red";
            message.textContent = "Enter a valid 10-digit phone number.";
            return;
        }

        if (password.length < 8) {
            message.style.color = "red";
            message.textContent = "Password must be at least 8 characters.";
            return;
        }

        message.style.color = "green";
        message.textContent = "Signup form validated successfully!";
    });
}

// Login functionality
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const identity = document.getElementById("loginIdentity").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("message");

        if (!identity || !password) {
            message.style.color = "red";
            message.textContent = "Please enter all login details.";
            return;
        }

        message.style.color = "green";
        message.textContent = "Login form validated successfully!";
    });
}
