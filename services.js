(function () {
  const catalogue = document.getElementById("service-catalogue");
  const priceTable = document.getElementById("service-price-table");
  const categoryFilter = document.getElementById("catalogue-filter");
  const adminTable = document.getElementById("admin-service-table");

  function showCustomerServices() {
    if (!catalogue) {
      return;
    }

    const category = categoryFilter.value;
    const services = TechFix.getServices().filter(function (service) {
      return (
        service.available &&
        (category === "All" || service.category === category)
      );
    });

    catalogue.innerHTML = services
      .map(function (service) {
        return `<article class="card service-card" id="${TechFix.escapeHtml(service.id)}">
        <p class="category">${TechFix.escapeHtml(service.category)}</p>
        <h3>${TechFix.escapeHtml(service.name)}</h3>
        <p>${TechFix.escapeHtml(service.description)}</p>
        <p><strong>${TechFix.escapeHtml(service.price)}</strong> - ${TechFix.escapeHtml(service.time)}</p>
        <a class="button" href="contact.html#booking">Book Now</a>
      </article>`;
      })
      .join("");

    priceTable.innerHTML = services
      .map(function (service) {
        return (
          "<tr><td>" +
          TechFix.escapeHtml(service.name) +
          "</td><td>" +
          TechFix.escapeHtml(service.description) +
          "</td><td>" +
          TechFix.escapeHtml(service.price) +
          "</td></tr>"
        );
      })
      .join("");
  }

  if (categoryFilter) {
    categoryFilter.addEventListener("change", showCustomerServices);
    showCustomerServices();
  }

  function showAdminServices() {
    if (!adminTable) {
      return;
    }

    const services = TechFix.getServices();
    adminTable.innerHTML = services
      .map(function (service) {
        return (
          "<tr>" +
          "<td>" +
          TechFix.escapeHtml(service.name) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(service.category) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(service.price) +
          "</td>" +
          "<td>" +
          (service.available ? "Available" : "Unavailable") +
          "</td>" +
          '<td><button class="action-button edit-service" data-id="' +
          service.id +
          '">Edit</button>' +
          '<button class="action-button delete-button delete-service" data-id="' +
          service.id +
          '">Delete</button></td>' +
          "</tr>"
        );
      })
      .join("");
  }

  if (!adminTable) {
    return;
  }

  const dialog = document.getElementById("service-dialog");
  const form = document.getElementById("service-form");

  document.getElementById("add-service").addEventListener("click", function () {
    form.reset();
    document.getElementById("admin-service-id").value = "";
    document.getElementById("service-dialog-title").textContent = "Add Service";
    dialog.showModal();
  });

  document
    .getElementById("close-service")
    .addEventListener("click", function () {
      dialog.close();
    });

  adminTable.addEventListener("click", function (event) {
    const editButton = event.target.closest(".edit-service");
    const deleteButton = event.target.closest(".delete-service");
    const services = TechFix.getServices();

    if (editButton) {
      const service = services.find(function (item) {
        return item.id === editButton.dataset.id;
      });

      if (!service) return;

      document.getElementById("admin-service-id").value = service.id;
      document.getElementById("admin-service-name").value = service.name;
      document.getElementById("admin-service-category").value =
        service.category;
      document.getElementById("admin-service-price").value = service.price;
      document.getElementById("admin-service-time").value = service.time;
      document.getElementById("admin-service-description").value =
        service.description;
      document.getElementById("admin-service-available").value = String(
        service.available,
      );
      document.getElementById("service-dialog-title").textContent =
        "Edit Service";
      dialog.showModal();
    }

    if (deleteButton && confirm("Delete this service?")) {
      const remainingServices = services.filter(function (service) {
        return service.id !== deleteButton.dataset.id;
      });
      TechFix.saveServices(remainingServices);
      showAdminServices();
      window.dispatchEvent(new Event("techfix:changed"));
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("admin-service-id").value;
    const services = TechFix.getServices();
    const service = {
      id: id || TechFix.uid("svc"),
      name: document.getElementById("admin-service-name").value.trim(),
      category: document.getElementById("admin-service-category").value,
      price: document.getElementById("admin-service-price").value.trim(),
      time: document.getElementById("admin-service-time").value.trim(),
      description: document
        .getElementById("admin-service-description")
        .value.trim(),
      available:
        document.getElementById("admin-service-available").value === "true",
    };

    if (id) {
      const index = services.findIndex(function (item) {
        return item.id === id;
      });
      services[index] = service;
    } else {
      services.push(service);
    }

    TechFix.saveServices(services);
    dialog.close();
    showAdminServices();
    window.dispatchEvent(new Event("techfix:changed"));
  });

  window.renderAdminServices = showAdminServices;
  showAdminServices();
})();
