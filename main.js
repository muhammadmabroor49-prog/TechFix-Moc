const TechFix = (function () {
  const serviceStorageKey = "techfix_services";

  const defaultServices = [
    {
      id: "svc-1",
      name: "Free check (diagnosis)",
      time: "30 minutes",
      price: "0 MT",
      category: "Phone Repairs",
      description: "We check your device before recommending a repair.",
      available: true,
    },
    {
      id: "svc-2",
      name: "Phone screen replacement (Android)",
      time: "Same day",
      price: "From 2,500 MT",
      category: "Phone Repairs",
      description: "Replace a cracked or damaged Android phone screen.",
      available: true,
    },
    {
      id: "svc-3",
      name: "Phone screen replacement (iPhone)",
      time: "1–2 days",
      price: "From 4,500 MT",
      category: "Phone Repairs",
      description: "Replace a cracked or damaged iPhone screen.",
      available: true,
    },
    {
      id: "svc-4",
      name: "Phone battery replacement",
      time: "Same day",
      price: "From 1,500 MT",
      category: "Phone Repairs",
      description: "Replace a weak or damaged phone battery.",
      available: true,
    },
    {
      id: "svc-5",
      name: "Charging port repair",
      time: "Same day",
      price: "1,200 MT",
      category: "Phone Repairs",
      description: "Repair a charging port that does not work correctly.",
      available: true,
    },
    {
      id: "svc-6",
      name: "Laptop cleaning and speed-up",
      time: "1 day",
      price: "1,800 MT",
      category: "Laptop Repairs",
      description: "Clean and tune a slow or dusty laptop.",
      available: true,
    },
    {
      id: "svc-7",
      name: "Laptop screen replacement",
      time: "2–3 days",
      price: "From 6,000 MT",
      category: "Laptop Repairs",
      description: "Replace a cracked or faulty laptop screen.",
      available: true,
    },
    {
      id: "svc-8",
      name: "Virus removal and Windows reinstall",
      time: "1 day",
      price: "2,000 MT",
      category: "Software and Data",
      description: "Remove viruses and reinstall or repair Windows.",
      available: true,
    },
    {
      id: "svc-9",
      name: "Data recovery",
      time: "2–5 days",
      price: "From 3,000 MT",
      category: "Software and Data",
      description: "Recover and transfer accessible data from a device.",
      available: true,
    },
    {
      id: "svc-10",
      name: "Fast charger",
      time: "In stock",
      price: "650 MT",
      category: "Accessories",
      description: "A fast charger for compatible phones and devices.",
      available: true,
    },
    {
      id: "svc-11",
      name: "Screen protector (fitted)",
      time: "10 minutes",
      price: "300 MT",
      category: "Accessories",
      description: "Professional fitting of a phone screen protector.",
      available: true,
    },
    {
      id: "svc-12",
      name: "Phone cover",
      time: "In stock",
      price: "From 400 MT",
      category: "Accessories",
      description: "Protective phone covers for compatible models.",
      available: true,
    },
  ];

  function getServices() {
    const savedServices = localStorage.getItem(serviceStorageKey);

    if (!savedServices) {
      localStorage.setItem(serviceStorageKey, JSON.stringify(defaultServices));
      return [...defaultServices];
    }

    try {
      return JSON.parse(savedServices);
    } catch (error) {
      console.error("Could not read saved services.", error);
      return [...defaultServices];
    }
  }

  function saveServices(services) {
    localStorage.setItem(serviceStorageKey, JSON.stringify(services));
  }

  function getData(key, fallback) {
    try {
      const savedData = localStorage.getItem(key);
      return savedData ? JSON.parse(savedData) : fallback;
    } catch (error) {
      console.error("Could not read saved data for " + key, error);
      return fallback;
    }
  }

  function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function makeId(prefix) {
    return (
      prefix +
      "-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase()
    );
  }

  function formatMoney(amount) {
    return (
      Number(amount || 0).toLocaleString("en-US", {
        maximumFractionDigits: 2,
      }) + " MT"
    );
  }

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
  }

  function seedDemoData() {
    if (localStorage.getItem("techfix_demo_seeded")) {
      return;
    }

    const today = new Date();
    function dateDaysAgo(days) {
      const date = new Date(today);
      date.setDate(date.getDate() - days);
      return date.toISOString().slice(0, 10);
    }

    if (!localStorage.getItem("techfix_transactions")) {
      saveData("techfix_transactions", [
        {
          id: "TX-DEMO-001",
          customer: "Ana Mucavele",
          date: dateDaysAgo(2),
          service: "Phone screen replacement (Android)",
          device: "Android phone",
          amount: 2500,
          parts: 900,
          labour: 400,
          method: "Mobile Money",
          status: "Paid",
        },
        {
          id: "TX-DEMO-002",
          customer: "Joao Sitoe",
          date: dateDaysAgo(5),
          service: "Phone battery replacement",
          device: "Android phone",
          amount: 1500,
          parts: 750,
          labour: 300,
          method: "Cash",
          status: "Paid",
        },
        {
          id: "TX-DEMO-003",
          customer: "Maria Chissano",
          date: dateDaysAgo(8),
          service: "Laptop cleaning and speed-up",
          device: "Laptop",
          amount: 1800,
          parts: 0,
          labour: 600,
          method: "Bank Transfer",
          status: "Paid",
        },
        {
          id: "TX-DEMO-004",
          customer: "Luis Amade",
          date: dateDaysAgo(1),
          service: "Charging port repair",
          device: "Android phone",
          amount: 1200,
          parts: 350,
          labour: 350,
          method: "Cash",
          status: "Pending",
        },
        {
          id: "TX-DEMO-005",
          customer: "Sara Paulo",
          date: dateDaysAgo(12),
          service: "Virus removal and Windows reinstall",
          device: "Laptop",
          amount: 2000,
          parts: 0,
          labour: 700,
          method: "Mobile Money",
          status: "Cancelled",
        },
      ]);
    }

    if (!localStorage.getItem("techfix_expenses")) {
      saveData("techfix_expenses", [
        {
          id: "EXP-DEMO-001",
          name: "Screen and battery parts",
          category: "Replacement Parts",
          date: dateDaysAgo(10),
          amount: 1650,
          description: "Stock for recent phone repairs",
        },
        {
          id: "EXP-DEMO-002",
          name: "Shop rent",
          category: "Rent",
          date: dateDaysAgo(15),
          amount: 8500,
          description: "Monthly workshop rent",
        },
        {
          id: "EXP-DEMO-003",
          name: "Electricity payment",
          category: "Electricity",
          date: dateDaysAgo(6),
          amount: 1200,
          description: "Monthly electricity bill",
        },
        {
          id: "EXP-DEMO-004",
          name: "Workshop transport",
          category: "Transport",
          date: dateDaysAgo(4),
          amount: 450,
          description: "Transport to collect replacement parts",
        },
      ]);
    }

    localStorage.setItem("techfix_demo_seeded", "true");
  }

  seedDemoData();

  document.querySelectorAll(".menu-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      const menu = document.getElementById("main-menu");
      if (menu) {
        menu.classList.toggle("open");
        button.setAttribute("aria-expanded", menu.classList.contains("open"));
      }
    });
  });

  const popularServices = document.getElementById("popular-services");
  if (popularServices) {
    const popularIds = ["svc-2", "svc-4", "svc-5", "svc-7", "svc-8", "svc-9"];
    const services = getServices().filter(function (service) {
      return popularIds.includes(service.id) && service.available;
    });

    popularServices.innerHTML = services
      .map(function (service) {
        return `<article class="card service-card">
        <p class="category">${escapeHtml(service.category)}</p>
        <h3>${escapeHtml(service.name)}</h3>
        <p>${escapeHtml(service.description)}</p>
        <p class="price">${escapeHtml(service.price)}</p>
        <a class="button" href="services.html#${encodeURIComponent(service.id)}">View Details</a>
      </article>`;
      })
      .join("");
  }

  return {
    SERVICE_KEY: serviceStorageKey,
    defaultServices: defaultServices,
    getServices: getServices,
    saveServices: saveServices,
    get: getData,
    set: saveData,
    uid: makeId,
    money: formatMoney,
    escapeHtml: escapeHtml,
    seedDemoData: seedDemoData,
  };
})();
