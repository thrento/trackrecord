
const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Retrieve form values
    const email = document.getElementById("register-email").value.trim();
    const username = document.getElementById("register-username").value.trim();
    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    registerMessage.textContent = "";

    // Validate passwords
    if (password !== confirmPassword) {
        registerMessage.textContent = "Passwords do not match.";
        return;
    }

    if (password.length < 6) {
        registerMessage.textContent = "Password must contain at least 6 characters.";
        return;
    }

    // Validate username
    const usernamePattern = /^[a-z0-9_]{3,20}$/;

    if (!usernamePattern.test(username)) {
        registerMessage.textContent =
            "Username must be 3-20 characters, using lowercase letters, numbers, or underscores.";
        return;
    }

    const submitButton = registerForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        registerMessage.textContent = "Creating your account...";

        // Check whether the username is already reserved
        const usernameRef = db.collection("usernames").doc(username);
        const usernameDoc = await usernameRef.get();

        if (usernameDoc.exists) {
            registerMessage.textContent = "This username is already taken.";
            return;
        }

        // Create Firebase Authentication account
        const userCredential =
            await auth.createUserWithEmailAndPassword(email, password);

        const userId = userCredential.user.uid;

        // Prepare Firestore documents
        const userRef = db.collection("users").doc(userId);

        // Create both documents in one atomic batch
        const batch = db.batch();

        batch.set(userRef, {
            username: username,
            usernameLower: username,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        batch.set(usernameRef, {
            uid: userId
        });

        await batch.commit();

        registerMessage.textContent = "Account created successfully!";

        // Navigate to the new user's profile
        window.location.href = "profile.html?uid=" + encodeURIComponent(userId);

    } catch (error) {
        console.error("Registration failed:", error);

        if (error.code === "auth/email-already-in-use") {
            registerMessage.textContent = "This email is already registered.";
        } else if (error.code === "auth/invalid-email") {
            registerMessage.textContent = "Please enter a valid email.";
        } else if (error.code === "auth/weak-password") {
            registerMessage.textContent = "Please choose a stronger password.";
        } else if (error.code === "permission-denied" ||
            error.code === "firestore/permission-denied") {
            registerMessage.textContent =
                "Could not create the profile. Please check the account setup.";
        } else {
            registerMessage.textContent =
                "Registration failed. Please try again.";
        }
    } finally {
        submitButton.disabled = false;
    }
});
