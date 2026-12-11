const profileUsername = document.getElementById("profile-username");
const totalReviews = document.getElementById("total-reviews");
const averageRating = document.getElementById("average-rating");
const recentReviewsList = document.getElementById("recent-reviews-list");
const reviewsMessage = document.getElementById("reviews-message");

const reviewDialog = document.getElementById("review-dialog");
const closeDialogButton = document.getElementById("close-review-dialog");

// Identify the currently logged-in user
auth.onAuthStateChanged(async function(user) {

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

        if (!userDoc.exists) {
            profileUsername.textContent = "Profile not found";
            reviewsMessage.textContent = "Unable to find your profile.";
            return;
        }

        // Display the username
        const username = userDoc.data().username;

        profileUsername.textContent = username;
        document.title = `${username}'s Profile | TrackRecord`;

        // Retrieve the user's reviews
        await loadProfileReviews(user.uid);

    } catch (error) {
        console.error("Error loading profile:", error);
        reviewsMessage.textContent = "Unable to load reviews.";
    }
});

// Retrieve reviews from Firestore
async function loadProfileReviews(userId) {

    const reviewsSnapshot = await db
        .collection("users")
        .doc(userId)
        .collection("reviews")
        .get();

    const reviews = reviewsSnapshot.docs.map(function(doc) {
        return {
            id: doc.id,
            ...doc.data()
        };
    });

    // Calculate total reviews
    totalReviews.textContent = reviews.length;

    // Calculate average rating
    if (reviews.length > 0) {
        const ratingTotal = reviews.reduce(function(sum, review) {
            return sum + review.rating;
        }, 0);

        const average = ratingTotal / reviews.length;
        averageRating.textContent = average.toFixed(1);
    } else {
        averageRating.textContent = "0.0";
    }

    // Sort from newest to oldest
    reviews.sort(function(a, b) {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;

        return timeB - timeA;
    });

    // Display the six most recent reviews
    displayRecentReviews(reviews.slice(0, 8));
}

// Display recent reviews as song cards
function displayRecentReviews(reviews) {

    recentReviewsList.replaceChildren();

    if (reviews.length === 0) {
        reviewsMessage.textContent =
            "You haven't reviewed any songs yet!";
        return;
    }

    reviewsMessage.textContent = "";

    reviews.forEach(function(review) {

        const card = document.createElement("article");
        card.className = "song-card";

        // Album artwork
        const artwork = document.createElement("img");
        artwork.src = review.artworkUrl || "";
        artwork.alt = `${review.album || "Song"} artwork`;

        // Song title
        const title = document.createElement("h3");
        title.textContent = review.title;

        // Artist
        const artist = document.createElement("p");
        artist.className = "artist";
        artist.textContent = review.artist;

        // Star rating
        const rating = document.createElement("p");
        rating.className = "rating";
        rating.textContent =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

        // View Review button
        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className = "view-review";
        viewButton.textContent = "View Review";

        viewButton.addEventListener("click", function() {
            openReviewDialog(review);
        });

        card.append(artwork, title, artist, rating, viewButton);
        recentReviewsList.appendChild(card);
    });
}

// Open the full review popup
function openReviewDialog(review) {

    document.getElementById("dialog-song-title")
        .textContent = review.title;

    document.getElementById("dialog-song-artist")
        .textContent = review.artist;

    document.getElementById("dialog-rating")
        .textContent =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

    document.getElementById("dialog-review-text")
        .textContent = review.reviewText || "No written review.";

    reviewDialog.showModal();
}

// Close the review popup
closeDialogButton.addEventListener("click", function() {
    reviewDialog.close();
});
