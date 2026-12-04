
auth.onAuthStateChanged(function(user) {
    const headerNav = document.querySelector("#headernav ul");
    const footerNav = document.querySelector("#footernav ul");
    let navigation = `
        <li><a href="songs.html">Discover Songs</a></li>
        <li><a href="profile.html">My Profile</a></li>
    `;
    if (user) {
        navigation += `
            <li><a href="#" class="logout-button">Logout</a></li>
        `;
    } else {
        navigation += `
            <li><a href="login.html">Login</a></li>
            <li><a href="register.html">Create Account</a></li>
        `;
    }
    if (headerNav) {
        headerNav.innerHTML = navigation;
    }

    if (footerNav) {
        footerNav.innerHTML = navigation;
    }
    document.querySelectorAll(".logout-button").forEach(function(button) {
        button.addEventListener("click", async function(event) {
            event.preventDefault();

            try {
                await auth.signOut();
                window.location.href = "index.html";
            } catch (error) {
                console.error("Logout failed:", error);
            }
        });
    });
});
