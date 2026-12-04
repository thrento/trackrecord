
auth.onAuthStateChanged(async function(user) {

    // Redirect visitors who aren't logged in
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    try {
        // Retrieve the logged-in user's profile
        const userDoc = await db
            .collection("users")
            .doc(user.uid)
            .get();

        // Check whether the profile exists
        if (!userDoc.exists) {
            console.error("User profile not found.");
            document.getElementById("profile-username")
                .textContent = "Profile not found";
            return;
        }

        // Retrieve profile data
        const userData = userDoc.data();
        const username = userData.username;

        // Update the username on the page
        document.getElementById("profile-username")
            .textContent = username;

        // Update the browser tab title
        document.title = `${username}'s Profile | TrackRecord`;

    } catch (error) {
        console.error("Error loading profile:", error);

        document.getElementById("profile-username")
            .textContent = "Error loading profile";
    }
});
