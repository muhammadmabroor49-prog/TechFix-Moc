(function () {
  const searchInput = document.getElementById("service-search");
  if (!searchInput) {
    return;
  }

  const suggestionBox = document.getElementById("search-suggestions");
  const searchForm = document.getElementById("service-search-form");
  const resultBox = document.getElementById("search-results");
  let selectedSuggestion = -1;

  function findServices(searchText) {
    const query = searchText.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return TechFix.getServices()
      .filter(function (service) {
        const text =
          service.name + " " + service.category + " " + service.description;
        return service.available && text.toLowerCase().includes(query);
      })
      .slice(0, 8);
  }

  function showResults(services) {
    if (services.length === 0) {
      resultBox.innerHTML =
        '<p class="card">No matching services found. Try another search.</p>';
      return;
    }

    resultBox.innerHTML = services
      .map(function (service) {
        return `<article class="card">
        <h3>${TechFix.escapeHtml(service.name)}</h3>
        <p>${TechFix.escapeHtml(service.description)}</p>
        <strong>${TechFix.escapeHtml(service.price)}</strong><br>
        <a class="button" href="services.html#${encodeURIComponent(service.id)}">View Details</a>
      </article>`;
      })
      .join("");
  }

  function highlightSuggestion() {
    const suggestions = suggestionBox.querySelectorAll(".suggestion");
    suggestions.forEach(function (suggestion, index) {
      suggestion.classList.toggle("active", index === selectedSuggestion);
    });
  }

  function chooseService(service) {
    searchInput.value = service.name;
    suggestionBox.style.display = "none";
    searchInput.setAttribute("aria-expanded", "false");
    showResults([service]);
  }

  function showSuggestions() {
    const services = findServices(searchInput.value);
    selectedSuggestion = -1;
    suggestionBox.innerHTML = "";

    if (!searchInput.value.trim() || services.length === 0) {
      suggestionBox.style.display = "none";
      searchInput.setAttribute("aria-expanded", "false");
      return;
    }

    services.forEach(function (service) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion";
      button.setAttribute("role", "option");
      button.textContent = service.name;
      button.addEventListener("mousedown", function (event) {
        event.preventDefault();
      });
      button.addEventListener("click", function () {
        chooseService(service);
      });
      suggestionBox.appendChild(button);
    });

    suggestionBox.style.display = "block";
    searchInput.setAttribute("aria-expanded", "true");
  }

  searchInput.addEventListener("input", showSuggestions);

  searchInput.addEventListener("keydown", function (event) {
    const suggestions = suggestionBox.querySelectorAll(".suggestion");

    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      selectedSuggestion = (selectedSuggestion + 1) % suggestions.length;
      highlightSuggestion();
    }

    if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      selectedSuggestion =
        (selectedSuggestion - 1 + suggestions.length) % suggestions.length;
      highlightSuggestion();
    }

    if (event.key === "Enter" && selectedSuggestion >= 0) {
      event.preventDefault();
      suggestions[selectedSuggestion].click();
    }

    if (event.key === "Escape") {
      suggestionBox.style.display = "none";
      searchInput.setAttribute("aria-expanded", "false");
      selectedSuggestion = -1;
    }
  });

  document.addEventListener("click", function (event) {
    if (!searchForm.contains(event.target)) {
      suggestionBox.style.display = "none";
      searchInput.setAttribute("aria-expanded", "false");
    }
  });

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showResults(findServices(searchInput.value));
  });

  window.TechFixSearch = {
    matches: findServices,
    showResults: showResults,
  };
})();
