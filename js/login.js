const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value
    console.log(email)
    const password = document.getElementById("password").value;

    const submitButton = loginForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    loginMessage.textContent = "Logging in...";

    try {
        const userCredential =
            await auth.signInWithEmailAndPassword(email, password);

        const userId = userCredential.user.uid;

        loginMessage.textContent = "Login successful!";

        window.location.href =
            "profile.html?uid=" + encodeURIComponent(userId);

    } catch (error) {
        console.error("Login failed:", error);

        loginMessage.textContent =
            "Invalid email or password. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
});
