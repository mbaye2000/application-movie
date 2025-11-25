// Movie database with subscription info
const movieDatabase = {
  "movie-1": {
    title: "Inception",
    image:
      "https://cdn.pixabay.com/photo/2016/11/15/07/09/photo-manipulation-1825450_1280.jpg",
    rating: "8.8",
    price: "9.99",
    expiryDate: "2025-12-31",
  },
  "movie-2": {
    title: "Interstellar",
    image:
      "https://cdn.pixabay.com/photo/2021/02/04/13/33/skull-5981368_1280.png",
    rating: "8.6",
    price: "9.99",
    expiryDate: "2025-11-30",
  },
  "movie-3": {
    title: "Parasite",
    image:
      "https://cdn.pixabay.com/photo/2020/06/28/14/40/world-war-z-5349533_1280.jpg",
    rating: "8.6",
    price: "7.99",
    expiryDate: "2026-01-15",
  },
  "movie-4": {
    title: "The Dark Knight",
    image:
      "https://cdn.pixabay.com/photo/2023/08/21/13/47/man-8204407_1280.png",
    rating: "9.0",
    price: "11.99",
    expiryDate: "2025-12-25",
  },
  "movie-5": {
    title: "La La Land",
    image:
      "https://cdn.pixabay.com/photo/2023/08/21/13/47/man-8204407_1280.png",
    rating: "8.0",
    price: "8.99",
    expiryDate: "2026-02-10",
  },
  "movie-6": {
    title: "Fight Club",
    image:
      "https://cdn.pixabay.com/photo/2024/04/06/15/10/ai-generated-8679459_1280.jpg",
    rating: "8.8",
    price: "9.99",
    expiryDate: "2025-12-20",
  },
  "movie-7": {
    title: "Amélie",
    image:
      "https://cdn.pixabay.com/photo/2023/12/26/17/38/ai-generated-8470715_1280.png",
    rating: "8.3",
    price: "7.99",
    expiryDate: "2026-03-05",
  },
  "movie-8": {
    title: "The Matrix",
    image:
      "https://cdn.pixabay.com/photo/2024/08/19/06/39/ai-generated-8979903_1280.png",
    rating: "8.7",
    price: "10.99",
    expiryDate: "2025-12-15",
  },
};

// Cart storage
let cart = JSON.parse(localStorage.getItem("vibeflix-cart")) || [];
let likedMovies = JSON.parse(localStorage.getItem("vibeflix-liked")) || [];

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search-input");
  const searchButton = document.getElementById("search-button");
  const moviesGrid = document.getElementById("movies-grid");
  const movies = Array.from(moviesGrid.querySelectorAll(".movie-card"));
  const genreButtons = Array.from(document.querySelectorAll(".genre-btn"));

  // Modal elements
  const modal = document.getElementById("movie-modal");
  const modalClose = document.getElementById("modal-close");
  const likeButton = document.getElementById("like-button");
  const addToCartButton = document.getElementById("add-to-cart");
  let currentMovieId = null;
  let currentGenreFilter = "all";

  function filterMovies(query) {
    const q = query.trim().toLowerCase();
    movies.forEach((card) => {
      const title = card.getAttribute("data-title") || "";
      const genres = (card.getAttribute("data-genre") || "").split(" ");

      // Check search query
      const matchesSearch = !q || title.toLowerCase().includes(q);

      // Check genre filter
      const matchesGenre =
        currentGenreFilter === "all" || genres.includes(currentGenreFilter);

      card.style.display = matchesSearch && matchesGenre ? "" : "none";
    });
  }

  // Genre button click handler
  genreButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active class from all buttons
      genreButtons.forEach((b) => b.classList.remove("active"));

      // Add active class to clicked button
      btn.classList.add("active");

      // Update current genre filter
      currentGenreFilter = btn.getAttribute("data-genre");

      // Re-filter movies
      filterMovies(searchInput.value);
    });
  });

  function openModal(movieId) {
    const data = movieDatabase[movieId];
    if (!data) return;

    currentMovieId = movieId;
    document.getElementById("modal-image").src = data.image;
    document.getElementById("modal-title").textContent = data.title;
    document.getElementById("modal-rating").textContent = data.rating;
    document.getElementById("modal-price").textContent = data.price + " €";
    document.getElementById("modal-expiry").textContent = formatDate(
      data.expiryDate
    );

    // Check if movie is liked
    const isLiked = likedMovies.includes(movieId);
    if (isLiked) {
      likeButton.classList.add("liked");
    } else {
      likeButton.classList.remove("liked");
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    currentMovieId = null;
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // Movie card click to open modal
  movies.forEach((card) => {
    card.addEventListener("click", () => {
      openModal(card.id);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card.id);
      }
    });
  });

  // Modal close button
  modalClose.addEventListener("click", closeModal);

  // Modal overlay click to close
  document
    .querySelector(".modal-overlay")
    .addEventListener("click", closeModal);

  // Escape key to close modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  // Like button
  likeButton.addEventListener("click", () => {
    if (!currentMovieId) return;

    const index = likedMovies.indexOf(currentMovieId);
    if (index > -1) {
      likedMovies.splice(index, 1);
      likeButton.classList.remove("liked");
    } else {
      likedMovies.push(currentMovieId);
      likeButton.classList.add("liked");
    }
    localStorage.setItem("vibeflix-liked", JSON.stringify(likedMovies));
  });

  // Add to cart button
  addToCartButton.addEventListener("click", () => {
    if (!currentMovieId) return;

    const data = movieDatabase[currentMovieId];
    const cartItem = {
      id: currentMovieId,
      title: data.title,
      price: data.price,
      addedAt: new Date().toISOString(),
    };

    // Check if already in cart
    const existingItem = cart.find((item) => item.id === currentMovieId);
    if (!existingItem) {
      cart.push(cartItem);
      localStorage.setItem("vibeflix-cart", JSON.stringify(cart));

      // Visual feedback
      addToCartButton.textContent = "✓ Ajouté au panier";
      setTimeout(() => {
        addToCartButton.innerHTML =
          '<span class="cart-icon">🛒</span> Ajouter au panier';
      }, 2000);
    }
  });

  // Search functionality
  searchInput.addEventListener("input", (e) => {
    filterMovies(e.target.value);
  });

  searchButton.addEventListener("click", () => {
    filterMovies(searchInput.value);
    searchInput.focus();
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      filterMovies(searchInput.value);
    }
  });
});
