const API_KEY = "461ffed6";

let currentPage = 1;
let currentQuery = "";

/* =======================
   MOVIE SEARCH PAGE
======================= */

function searchMovies() {
  const input = document.getElementById("searchInput");
  const moviesDiv = document.getElementById("movies");

  currentQuery = input.value.trim();

  if (currentQuery === "") {
    moviesDiv.innerHTML = "<p>Please enter a movie name</p>";
    return;
  }

  moviesDiv.innerHTML = "<p>Loading movies...</p>";

  const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${currentQuery}&page=${currentPage}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.Response === "False") {
        moviesDiv.innerHTML = `<p>${data.Error}</p>`;
        return;
      }

      moviesDiv.innerHTML = "";

      data.Search.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie";

        card.innerHTML = `
          <img src="${movie.Poster !== "N/A" ? movie.Poster : ""}">
          <h3>${movie.Title}</h3>
          <p>${movie.Year}</p>
        `;

        card.onclick = () => {
          localStorage.setItem("selectedMovie", movie.imdbID);
          window.location.href = "movie.html";
        };

        moviesDiv.appendChild(card);
      });

      document.getElementById("pageNumber").innerText = currentPage;
    })
    .catch(() => {
      moviesDiv.innerHTML = "<p>Failed to load movies</p>";
    });
}

function nextPage() {
  currentPage++;
  searchMovies();
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    searchMovies();
  }
}

/* =======================
   MOVIE DETAILS PAGE
======================= */

if (window.location.href.includes("movie.html")) {
  const movieId = localStorage.getItem("selectedMovie");
  const detailsDiv = document.getElementById("movieDetails");

  if (!movieId) {
    detailsDiv.innerHTML = "<p>No movie selected.</p>";
  } else {
    fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${movieId}`)
      .then(res => res.json())
      .then(movie => {
        detailsDiv.innerHTML = `
          <img src="${movie.Poster}">
          <h2>${movie.Title}</h2>
          <p><strong>Year:</strong> ${movie.Year}</p>
          <p><strong>Genre:</strong> ${movie.Genre}</p>
          <p>${movie.Plot}</p>

          <h3>Add Review</h3>

          <div class="stars">
            <span onclick="setRating(1)">★</span>
            <span onclick="setRating(2)">★</span>
            <span onclick="setRating(3)">★</span>
            <span onclick="setRating(4)">★</span>
            <span onclick="setRating(5)">★</span>
          </div>

          <p id="ratingValue">Rating: 0</p>

          <textarea id="reviewText" placeholder="Write your review"></textarea>
          <button onclick="saveReview('${movieId}', '${movie.Title}')">
            Submit Review
          </button>

          <h3>Reviews</h3>
          <div id="reviewList">Loading reviews...</div>
        `;

        loadReviews(movieId); // 🔥 DATABASE CALL
      });
  }
}


/* =======================
   REVIEWS & LIKES
======================= */

function saveReview(movieId, movieTitle) {
  const text = document.getElementById("reviewText").value.trim();

  if (!text || selectedRating === 0) {
    alert("Please add review and rating");
    return;
  }

  fetch("http://localhost:5000/api/reviews/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      movieId,
      movieTitle,
      reviewText: text,
      rating: selectedRating
    })
  })
  .then(res => res.json())
  .then(() => location.reload());
}

function loadReviews(movieId) {
  fetch(`http://localhost:5000/api/reviews/${movieId}`)
    .then(res => res.json())
    .then(reviews => {
      const reviewDiv = document.getElementById("reviewList");

      if (!reviewDiv) return;

      // ✅ IMPORTANT FIX
      if (!Array.isArray(reviews) || reviews.length === 0) {
        reviewDiv.innerHTML = "<p>No reviews yet</p>";
        return;
      }

      reviewDiv.innerHTML = reviews.map(r => `
        <div class="review-card">
          <p>${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</p>
          <p>${r.reviewText}</p>
          <button onclick="likeReview('${r._id}')">👍 ${r.likes}</button>
        </div>
      `).join("");
    })
    .catch(err => {
      console.error("LOAD REVIEWS ERROR:", err);
      document.getElementById("reviewList").innerHTML =
        "<p>Failed to load reviews</p>";
    });
}

function likeReview(reviewId) {
  fetch(`http://localhost:5000/api/reviews/like/${reviewId}`, {
    method: "POST"
  }).then(() => location.reload());
}


function likeMovie(movieId) {
  let likes = localStorage.getItem(movieId + "_likes") || 0;
  likes++;
  localStorage.setItem(movieId + "_likes", likes);
  location.reload();
}
let selectedRating = 0;

function setRating(rating) {
  selectedRating = rating;
  document.getElementById("ratingValue").innerText = "Rating: " + rating;

  const stars = document.querySelectorAll(".stars span");
  stars.forEach((star, index) => {
    star.style.color = index < rating ? "gold" : "gray";
  });
}

function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const msg = document.getElementById("loginMessage");

  if (!email || !password) {
    msg.innerText = "Please fill all fields";
    return;
  }

  fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.message === "Login successful") {
      localStorage.setItem("userEmail", email);
      window.location.href = "index.html";
    } else {
      msg.innerText = data.message || "Login failed";
    }
  })
  .catch(() => {
    msg.innerText = "Server error";
  });
}

function signup() {
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value.trim();
  const msg = document.getElementById("signupMessage");

  if (!email || !password) {
    msg.innerText = "Please fill all fields";
    return;
  }

  fetch("http://localhost:5000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    msg.style.color = "lightgreen";
    msg.innerText = data.message || "Account created";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  })
  .catch(() => {
    msg.innerText = "Server error";
  });
}