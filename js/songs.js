
const searchForm = document.getElementById("search-form");
const songInput = document.getElementById("song-input");
const songList = document.querySelector(".song-list");
const searchMessage = document.getElementById("search-message");
const loadMoreButton = document.getElementById("load-more-songs");

const SONGS_PER_PAGE = 25;
let displayedSongs = 0;
let searchResults = [];

// Search for songs using the iTunes API
searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const searchTerm = songInput.value.trim();

    if (!searchTerm) {
        searchMessage.textContent = "Please enter a song or artist.";
        return;
    }

    // Reset previous search
    songList.replaceChildren();
    searchResults = [];
    displayedSongs = 0;
    loadMoreButton.hidden = true;
    searchMessage.textContent = "Searching for songs...";

    try {
        const url = new URL("https://itunes.apple.com/search");

        url.searchParams.set("term", searchTerm);
        url.searchParams.set("media", "music");
        url.searchParams.set("entity", "song");
        url.searchParams.set("limit", "100");

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Song search failed.");
        }

        const data = await response.json();

        // Keep only song results
        searchResults = data.results.filter(
            song => song.kind === "song"
        );

        if (searchResults.length === 0) {
            searchMessage.textContent = "No songs found.";
            loadMoreButton.hidden = true;
            return;
        }

        // Display the first 25 songs
        displaySongs();

    } catch (error) {
        console.error("Error searching songs:", error);

        searchMessage.textContent =
            "Unable to search songs. Please try again.";

        loadMoreButton.hidden = true;
    }
});

// Display the next batch of songs
function displaySongs() {

    const nextSongs = searchResults.slice(
        displayedSongs,
        displayedSongs + SONGS_PER_PAGE
    );

    nextSongs.forEach(function (song) {

        // Create song row
        const songRow = document.createElement("article");
        songRow.className = "song-row";

        // Album artwork
        const artwork = document.createElement("img");
        artwork.className = "song-artwork";
        artwork.src = song.artworkUrl100 || "";
        artwork.alt = `${song.collectionName || "Song"} artwork`;

        // Song information
        const songInfo = document.createElement("div");
        songInfo.className = "song-info";

        const title = document.createElement("h3");
        title.textContent = song.trackName;

        const artist = document.createElement("p");
        artist.textContent = song.artistName;

        const album = document.createElement("p");
        album.className = "song-album";
        album.textContent = song.collectionName || "";

        songInfo.append(title, artist, album);

        // Add Review button
        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "add-review";
        addButton.textContent = "+";

        addButton.setAttribute(
            "aria-label",
            `Review ${song.trackName}`
        );

        addButton.addEventListener("click", function () {
            console.log("Selected song:", song);

            // Review form functionality will go here
        });

        // Add song to the results list
        songRow.append(artwork, songInfo, addButton);
        songList.appendChild(songRow);
    });

    // Update displayed song count
    displayedSongs += nextSongs.length;

    // Hide button when all results have been displayed
    loadMoreButton.hidden =
        displayedSongs >= searchResults.length;

    // Update results message
    searchMessage.textContent =
        `Showing ${displayedSongs} of ${searchResults.length} songs.`;
}

// Load the next 25 songs when clicked
loadMoreButton.addEventListener("click", function () {
    displaySongs();
});
