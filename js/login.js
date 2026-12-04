
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const submitButton = loginForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    loginMessage.textContent = "Logging in...";

    try {
        // Sign user in through Firebase Authentication
        await auth.signInWithEmailAndPassword(email, password);

        loginMessage.textContent = "Login successful!";

        // Redirect to the logged-in user's profile
        window.location.href = "profile.html";

    } catch (error) {
        console.error("Login failed:", error);

        loginMessage.textContent =
            "Invalid email or password. Please try again.";

    } finally {
        submitButton.disabled = false;
    }
});
