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

function setStatusMessage(element, text, type) {
    element.textContent = text;
    element.classList.remove("success", "error");
    if (type) {
        element.classList.add(type);
    }
}

// Signup functionality
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phoneNumber = document.getElementById("phone").value.trim();
        const password = document.getElementById("signupPassword").value;
        const message = document.getElementById("message");

        try {
            const response = await axios.post("http://localhost:3000/signup",
                {
                    name,
                    email,
                    phoneNumber,
                    password
                }
            );

            setStatusMessage(message, response.data.message, "success");

            // Save token after successful signup
            localStorage.setItem("token", response.data.token);

            setTimeout(() => {
                window.location.href = "chat.html";
            }, 600);

        } catch (error) {
            setStatusMessage(
                message,
                error.response?.data?.message || "Signup failed. Please try again.",
                "error"
            );
        }
    });
}

// Login functionality
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const emailOrPhone = document.getElementById("loginIdentity").value.trim();
        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("message");

        try {
            const response = await axios.post("http://localhost:3000/login",
                {
                    emailOrPhone,
                    password
                }
            );

            setStatusMessage(message, response.data.message, "success");

            localStorage.setItem("token", response.data.token);

            setTimeout(() => {
                window.location.href = "chat.html";
            }, 600);

        } catch (error) {
            setStatusMessage(
                message,
                error.response?.data?.message || "Login failed. Please try again.",
                "error"
            );
        }
    });
}
