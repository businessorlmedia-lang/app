const state = {
  dishes: [],
  restaurants: [],
  dishFilter: "All",
  dishSearch: "",
  restaurantFilter: "All",
  restaurantSearch: ""
};

const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.json();
};

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];

const renderHome = () => {
  const dishGrid = qs("[data-home-dishes]");
  const restaurantGrid = qs("[data-home-restaurants]");
  const modal = qs("[data-modal]");

  if (dishGrid) {
    dishGrid.innerHTML = state.dishes
      .slice(0, 8)
      .map(
        (dish) => `
          <article class="card" data-open-dish="${dish.slug}">
            <img class="card-media" src="${dish.image}" alt="${dish.name}">
            <div class="card-body">
              <div class="card-meta">
                <span class="pill">${dish.category}</span>
                <span class="pill">${dish.foodType}</span>
              </div>
              <h3>${dish.name}</h3>
              <p>${dish.description}</p>
              <div class="card-actions">
                <span class="minor-link">Tap for details</span>
                <span class="minor-link">${dish.priceRange}</span>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    dishGrid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-dish]");
      if (!trigger) return;
      const dish = state.dishes.find((item) => item.slug === trigger.dataset.openDish);
      if (dish) openDishModal(dish);
    });
  }

  if (restaurantGrid) {
    restaurantGrid.innerHTML = state.restaurants
      .slice(0, 6)
      .map(
        (restaurant) => `
          <article class="restaurant-card card">
            <img src="${restaurant.image}" alt="${restaurant.name}">
            <div>
              <div class="restaurant-top">
                <div>
                  <span class="eyebrow">${restaurant.city}</span>
                  <h3>${restaurant.name}</h3>
                </div>
                <span class="pill">${restaurant.rating} / 5</span>
              </div>
              <p>${restaurant.description}</p>
              <div class="card-meta">
                <span class="pill">${restaurant.priceLevel}</span>
                <span class="pill">${restaurant.phoneNumber}</span>
              </div>
              <div class="restaurant-actions">
                <button class="button button-primary" data-open-restaurant="${restaurant.slug}">Open Details</button>
                <a class="button button-secondary" href="${restaurant.mapUrl}" target="_blank" rel="noreferrer">Google Maps</a>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    restaurantGrid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-restaurant]");
      if (!trigger) return;
      const restaurant = state.restaurants.find((item) => item.slug === trigger.dataset.openRestaurant);
      if (restaurant) openRestaurantModal(restaurant);
    });
  }

  if (modal) {
    wireModal();
  }
};

const renderDishesPage = () => {
  const list = qs("[data-dishes-list]");
  if (!list) return;

  const filtered = state.dishes.filter((dish) => {
    const byCategory = state.dishFilter === "All" || dish.category === state.dishFilter;
    const bySearch =
      !state.dishSearch ||
      `${dish.name} ${dish.description} ${dish.foodType}`.toLowerCase().includes(state.dishSearch);
    return byCategory && bySearch;
  });

  list.innerHTML = filtered
    .map(
      (dish) => `
        <article class="card" data-open-dish="${dish.slug}">
          <img class="card-media" src="${dish.image}" alt="${dish.name}">
          <div class="card-body">
            <div class="card-meta">
              <span class="pill">${dish.category}</span>
              <span class="pill">${dish.foodType}</span>
              <span class="pill">${dish.spiceLevel}</span>
            </div>
            <h3>${dish.name}</h3>
            <p>${dish.description}</p>
            <div class="card-actions">
              <span class="minor-link">${dish.priceRange}</span>
              <button class="button button-secondary" data-open-dish="${dish.slug}">Quick View</button>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  qs("[data-dish-count]").textContent = `${filtered.length} dishes`;

  list.onclick = (event) => {
    const trigger = event.target.closest("[data-open-dish]");
    if (!trigger) return;
    const dish = state.dishes.find((item) => item.slug === trigger.dataset.openDish);
    if (dish) openDishModal(dish);
  };
};

const renderRestaurantsPage = () => {
  const list = qs("[data-restaurants-list]");
  if (!list) return;

  const filtered = state.restaurants.filter((restaurant) => {
    const byCategory =
      state.restaurantFilter === "All" || restaurant.city === state.restaurantFilter;
    const bySearch =
      !state.restaurantSearch ||
      `${restaurant.name} ${restaurant.location} ${restaurant.description}`
        .toLowerCase()
        .includes(state.restaurantSearch);
    return byCategory && bySearch;
  });

  list.innerHTML = filtered
    .map(
      (restaurant) => `
        <article class="restaurant-card card">
          <img src="${restaurant.image}" alt="${restaurant.name}">
          <div>
            <div class="restaurant-top">
              <div>
                <span class="eyebrow">${restaurant.city}</span>
                <h3>${restaurant.name}</h3>
                <p>${restaurant.location}</p>
              </div>
              <span class="pill">${restaurant.rating} / 5</span>
            </div>
            <p>${restaurant.description}</p>
            <div class="card-meta">
              <span class="pill">${restaurant.priceLevel}</span>
              <span class="pill">${restaurant.phoneNumber}</span>
              <span class="pill">${restaurant.authentic ? "Authentic Pick" : "Dining Spot"}</span>
            </div>
            <div class="restaurant-actions">
              <button class="button button-primary" data-open-restaurant="${restaurant.slug}">Open Details</button>
              <a class="button button-secondary" href="tel:${restaurant.phoneNumber.replace(/[^\d+]/g, "")}">Call</a>
              <a class="button button-secondary" href="${restaurant.mapUrl}" target="_blank" rel="noreferrer">Google Maps</a>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  qs("[data-restaurant-count]").textContent = `${filtered.length} restaurants`;

  list.onclick = (event) => {
    const trigger = event.target.closest("[data-open-restaurant]");
    if (!trigger) return;
    const restaurant = state.restaurants.find((item) => item.slug === trigger.dataset.openRestaurant);
    if (restaurant) openRestaurantModal(restaurant);
  };
};

const openDishModal = (dish) => {
  const modal = qs("[data-modal]");
  if (!modal) return;

  qs("[data-modal-title]").textContent = dish.name;
  qs("[data-modal-image]").src = dish.image;
  qs("[data-modal-image]").alt = dish.name;
  qs("[data-modal-summary]").textContent = dish.summary;
  qs("[data-modal-body-1-title]").textContent = "Why Try It";
  qs("[data-modal-body-1-text]").textContent = dish.description;
  qs("[data-modal-body-2-title]").textContent = "History";
  qs("[data-modal-body-2-text]").textContent = dish.history;
  qs("[data-modal-body-3-title]").textContent = "Tourist Tip";
  qs("[data-modal-body-3-text]").textContent = dish.touristTip;
  qs("[data-modal-body-4-title]").textContent = "Price & Type";
  qs("[data-modal-body-4-text]").textContent = `${dish.priceRange} • ${dish.foodType} • ${dish.spiceLevel}`;
  qs("[data-modal-actions]").innerHTML = `
    <span class="pill">${dish.category}</span>
    <span class="pill">${dish.foodType}</span>
    <span class="pill">${dish.spiceLevel}</span>
  `;
  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
};

const openRestaurantModal = (restaurant) => {
  const modal = qs("[data-modal]");
  if (!modal) return;

  qs("[data-modal-title]").textContent = restaurant.name;
  qs("[data-modal-image]").src = restaurant.image;
  qs("[data-modal-image]").alt = restaurant.name;
  qs("[data-modal-summary]").textContent = restaurant.description;
  qs("[data-modal-body-1-title]").textContent = "Location";
  qs("[data-modal-body-1-text]").textContent = restaurant.location;
  qs("[data-modal-body-2-title]").textContent = "Phone";
  qs("[data-modal-body-2-text]").textContent = restaurant.phoneNumber;
  qs("[data-modal-body-3-title]").textContent = "Known Dishes";
  qs("[data-modal-body-3-text]").textContent = restaurant.linkedDishes.join(", ");
  qs("[data-modal-body-4-title]").textContent = "Experience";
  qs("[data-modal-body-4-text]").textContent = `${restaurant.priceLevel} • ${restaurant.rating} / 5 • ${restaurant.authentic ? "Authentic Pick" : "Dining Spot"}`;
  qs("[data-modal-actions]").innerHTML = `
    <a class="button button-primary" href="${restaurant.mapUrl}" target="_blank" rel="noreferrer">Open Google Maps</a>
    <a class="button button-secondary" href="tel:${restaurant.phoneNumber.replace(/[^\d+]/g, "")}">Call Restaurant</a>
  `;
  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
};

const wireModal = () => {
  const modal = qs("[data-modal]");
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-close-modal]")) {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    }
  });
};

const wireDishFilters = () => {
  qsa("[data-dish-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.dishFilter = button.dataset.dishFilter;
      qsa("[data-dish-filter]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderDishesPage();
    });
  });

  const input = qs("[data-dish-search]");
  if (input) {
    input.addEventListener("input", () => {
      state.dishSearch = input.value.trim().toLowerCase();
      renderDishesPage();
    });
  }
};

const wireRestaurantFilters = () => {
  qsa("[data-restaurant-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.restaurantFilter = button.dataset.restaurantFilter;
      qsa("[data-restaurant-filter]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderRestaurantsPage();
    });
  });

  const input = qs("[data-restaurant-search]");
  if (input) {
    input.addEventListener("input", () => {
      state.restaurantSearch = input.value.trim().toLowerCase();
      renderRestaurantsPage();
    });
  }
};

const bootstrap = async () => {
  const [dishes, restaurants] = await Promise.all([
    loadJson("./data/dishes.json"),
    loadJson("./data/restaurants.json")
  ]);

  state.dishes = dishes;
  state.restaurants = restaurants;

  renderHome();
  renderDishesPage();
  renderRestaurantsPage();
  wireDishFilters();
  wireRestaurantFilters();
};

bootstrap().catch((error) => {
  console.error(error);
});
