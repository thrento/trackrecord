
const libraryUsername = document.getElementById("library-username");
const libraryCount = document.getElementById("library-count");
const libraryMessage = document.getElementById("library-message");
const librarySongList = document.getElementById("library-song-list");

const filterForm = document.getElementById("filter-form");
const librarySearch = document.getElementById("library-search");
const ratingFilter = document.getElementById("rating-filter");
const loadMoreButton = document.getElementById("load-more");

const reviewDialog = document.getElementById("review-dialog");
const closeReviewButton = document.getElementById("close-review");
const editReviewButton = document.getElementById("edit-review");
const deleteReviewButton = document.getElementById("delete-review");

const reviewDetails = document.getElementById("review-details");
const editReviewForm = document.getElementById("edit-review-form");
const editRating = document.getElementById("edit-rating");
const editReviewText = document.getElementById("edit-review-text");
const cancelEditButton = document.getElementById("cancel-edit");
const saveEditButton = document.getElementById("save-edit");
const reviewActionMessage = document.getElementById("review-action-message");

const REVIEWS_PER_PAGE = 25;

let allReviews = [];
let filteredReviews = [];
let displayedReviews = 0;
let selectedReview = null;
let currentUserId = null;

// Identify the logged-in user and load their library
auth.onAuthStateChanged(async function(user) {
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    currentUserId = user.uid;

    try {
        const userDoc = await db.collection("users")
            .doc(user.uid)
            .get();

        if (!userDoc.exists) {
            libraryUsername.textContent = "Profile not found";
            libraryMessage.textContent = "Unable to find your profile.";
            return;
        }

        const username = userDoc.data().username;

        libraryUsername.textContent = `${username}'s Library`;
        document.title = `${username}'s Library | TrackRecord`;

        await loadLibraryReviews();

    } catch (error) {
        console.error("Error loading library:", error);
        libraryMessage.textContent =
            "Unable to load your library. Please try again.";
    }
});

// Retrieve the user's saved reviews
async function loadLibraryReviews() {
    const snapshot = await db.collection("users")
        .doc(currentUserId)
        .collection("reviews")
        .get();

    allReviews = snapshot.docs.map(function(doc) {
        return {
            ...doc.data(),
            id: doc.id
        };
    });

    // Newest reviews first
    allReviews.sort(function(a, b) {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeB - timeA;
    });

    libraryCount.textContent =
        `${allReviews.length} ${allReviews.length === 1
            ? "song" : "songs"} reviewed`;

    applyFilters();
}

// Apply song/artist and rating filters
function applyFilters() {
    const searchTerm = librarySearch.value.trim().toLowerCase();
    const selectedRating = ratingFilter.value;

    filteredReviews = allReviews.filter(function(review) {
        const songTitle = (review.title || "").toLowerCase();
        const artistName = (review.artist || "").toLowerCase();

        const matchesSearch =
            songTitle.includes(searchTerm) ||
            artistName.includes(searchTerm);

        const matchesRating =
            selectedRating === "all" ||
            review.rating === Number(selectedRating);

        return matchesSearch && matchesRating;
    });

    displayedReviews = 0;
    librarySongList.replaceChildren();

    displayReviews();
}

filterForm.addEventListener("submit", function(event) {
    event.preventDefault();
    applyFilters();
});

// Display the next batch of reviews
function displayReviews() {
    if (filteredReviews.length === 0) {
        libraryMessage.textContent =
            allReviews.length === 0
                ? "You haven't reviewed any songs yet!"
                : "No reviews match your filters.";

        loadMoreButton.hidden = true;
        return;
    }

    const nextReviews = filteredReviews.slice(
        displayedReviews,
        displayedReviews + REVIEWS_PER_PAGE
    );

    nextReviews.forEach(function(review) {
        const songRow = document.createElement("article");
        songRow.className = "song-row";

        const artwork = document.createElement("img");
        artwork.className = "song-artwork";
        artwork.src = review.artworkUrl || "";
        artwork.alt = `${review.album || "Song"} artwork`;

        const songInfo = document.createElement("div");
        songInfo.className = "song-info";

        const title = document.createElement("h3");
        title.textContent = review.title;

        const artist = document.createElement("p");
        artist.textContent = review.artist;

        songInfo.append(title, artist);

        const rating = document.createElement("span");
        rating.className = "library-rating";
        rating.textContent =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

        rating.setAttribute(
            "aria-label",
            `${review.rating} out of 5 stars`
        );

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className = "view-review";
        viewButton.textContent = "View Review";

        viewButton.addEventListener("click", function() {
            openReviewDialog(review);
        });

        songRow.append(artwork, songInfo, rating, viewButton);
        librarySongList.appendChild(songRow);
    });

    displayedReviews += nextReviews.length;

    libraryMessage.textContent =
        `Showing ${displayedReviews} of ${filteredReviews.length} reviews.`;

    loadMoreButton.hidden =
        displayedReviews >= filteredReviews.length;
}

// Load additional reviews
loadMoreButton.addEventListener("click", function() {
    displayReviews();
});

// Display a review in the popup
function openReviewDialog(review) {
    selectedReview = review;

    document.getElementById("detail-title")
        .textContent = review.title;

    document.getElementById("detail-artist")
        .textContent = review.artist;

    document.getElementById("detail-rating")
        .textContent =
            "★".repeat(review.rating) +
            "☆".repeat(5 - review.rating);

    document.getElementById("detail-review")
        .textContent =
            review.reviewText || "No written review.";

    reviewDetails.hidden = false;
    editReviewForm.hidden = true;
    reviewActionMessage.textContent = "";

    reviewDialog.showModal();
}

// Close the review popup
closeReviewButton.addEventListener("click", function() {
    reviewDialog.close();
});

// Open the edit form
editReviewButton.addEventListener("click", function() {
    if (!selectedReview) return;

    editRating.value = String(selectedReview.rating);
    editReviewText.value = selectedReview.reviewText || "";

    reviewDetails.hidden = true;
    editReviewForm.hidden = false;
    reviewActionMessage.textContent = "";
});

// Cancel editing
cancelEditButton.addEventListener("click", function() {
    editReviewForm.hidden = true;
    reviewDetails.hidden = false;
    reviewActionMessage.textContent = "";
});

// Save changes to Firestore
editReviewForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!selectedReview || !currentUserId ||
        auth.currentUser?.uid !== currentUserId) {
        reviewActionMessage.textContent =
            "Please log in again to edit your review.";
        return;
    }

    const newRating = Number(editRating.value);
    const newText = editReviewText.value.trim();

    if (!Number.isInteger(newRating) ||
        newRating < 1 || newRating > 5) {
        reviewActionMessage.textContent =
            "Please select a rating from 1 to 5.";
        return;
    }

    if (newText.length > 2000) {
        reviewActionMessage.textContent =
            "Reviews cannot exceed 2000 characters.";
        return;
    }

    saveEditButton.disabled = true;
    reviewActionMessage.textContent = "Saving changes...";

    try {
        const reviewRef = db.collection("users")
            .doc(currentUserId)
            .collection("reviews")
            .doc(selectedReview.id);

        await reviewRef.update({
            rating: newRating,
            reviewText: newText
        });

        reviewDialog.close();
        selectedReview = null;

        // Reload the updated reviews
        await loadLibraryReviews();

    } catch (error) {
        console.error("Error editing review:", error);
        reviewActionMessage.textContent =
            "Unable to save changes. Please try again.";
    } finally {
        saveEditButton.disabled = false;
    }
});

// Delete a review from Firestore
deleteReviewButton.addEventListener("click", async function() {
    if (!selectedReview || !currentUserId ||
        auth.currentUser?.uid !== currentUserId) {
        reviewActionMessage.textContent =
            "Please log in again to delete your review.";
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete your review of "${selectedReview.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    deleteReviewButton.disabled = true;
    reviewActionMessage.textContent = "Deleting review...";

    try {
        await db.collection("users")
            .doc(currentUserId)
            .collection("reviews")
            .doc(selectedReview.id)
            .delete();

        reviewDialog.close();
        selectedReview = null;

        // Reload the library after deletion
        await loadLibraryReviews();

    } catch (error) {
        console.error("Error deleting review:", error);
        reviewActionMessage.textContent =
            "Unable to delete review. Please try again.";
    } finally {
        deleteReviewButton.disabled = false;
    }
});
