
const searchForm = document.getElementById("search-form");
const songInput = document.getElementById("song-input");
const songList = document.querySelector(".song-list");
const searchMessage = document.getElementById("search-message");

// Store the latest search results for our review feature
let searchResults = [];

// Run a search when the user submits the form
searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const searchTerm = songInput.value.trim();

    if (!searchTerm) {
        searchMessage.textContent = "Please enter a song or artist.";
        return;
    }

    songList.replaceChildren();
    searchResults = [];
    searchMessage.textContent = "Searching for songs...";

    try {
        const url = new URL("https://itunes.apple.com/search");

        url.searchParams.set("term", searchTerm);
        url.searchParams.set("media", "music");
        url.searchParams.set("entity", "song");
        url.searchParams.set("limit", "25");

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Song search failed.");
        }

        const data = await response.json();

        searchResults = data.results.filter(
            song => song.kind === "song"
        );

        displaySongs(searchResults);

    } catch (error) {
        console.error("Error searching songs:", error);
        searchMessage.textContent =
            "Unable to search songs. Please try again.";
    }
});

// Display the returned songs
function displaySongs(songs) {
    songList.replaceChildren();

    if (songs.length === 0) {
        searchMessage.textContent = "No songs found.";
        return;
    }

    searchMessage.textContent =
        `${songs.length} songs found.`;

    songs.forEach(function (song, index) {

        // Create song row
        const songRow = document.createElement("article");
        songRow.className = "song-row";

        // Album artwork
        const artwork = document.createElement("img");
        artwork.className = "song-artwork";
        artwork.src = song.artworkUrl100 || "";
        artwork.alt = `${song.collectionName || "Song"} artwork`;

        // Song information container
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

        // Add review button
        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "add-review";
        addButton.textContent = "+";
        addButton.setAttribute(
            "aria-label",
            `Review ${song.trackName}`
        );

        // Review form will be connected next
        addButton.addEventListener("click", function () {
            console.log("Selected song:", searchResults[index]);
        });

        songRow.append(artwork, songInfo, addButton);
        songList.appendChild(songRow);
    });
}
