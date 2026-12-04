(function () {
  function addServiceOptions(select) {
    if (!select) {
      return;
    }

    const services = TechFix.getServices().filter(function (service) {
      return service.available;
    });

    services.forEach(function (service) {
      const option = document.createElement("option");
      option.textContent = service.name;
      option.value = service.name;
      select.appendChild(option);
    });
  }

  function saveRepairRequest(data) {
    const enquiries = TechFix.get("techfix_enquiries", []);
    enquiries.push({
      ...data,
      id: TechFix.uid("ENQ"),
      createdAt: new Date().toISOString(),
    });
    TechFix.set("techfix_enquiries", enquiries);

    const transactions = TechFix.get("techfix_transactions", []);
    transactions.push({
      id: TechFix.uid("TX"),
      customer: data.fullName,
      date: data.appointmentDate,
      service: data.service,
      device: data.deviceType + " - " + data.deviceModel,
      amount: 0,
      parts: 0,
      labour: 0,
      method: "Cash",
      status: "Pending",
    });
    TechFix.set("techfix_transactions", transactions);
    window.dispatchEvent(new Event("techfix:changed"));
  }

  function connectForm(form, status, prepareData) {
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        status.textContent = "Please complete all required fields correctly.";
        status.className = "form-status error";
        form.reportValidity();
        return;
      }

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      saveRepairRequest(prepareData(data));

      status.textContent =
        "Request saved. It will appear in the admin transactions list.";
      status.className = "form-status success";
      form.reset();
    });
  }

  addServiceOptions(document.getElementById("service-required"));
  addServiceOptions(document.getElementById("home-service"));

  ["appointment-date", "home-date"].forEach(function (fieldId) {
    const dateField = document.getElementById(fieldId);
    if (dateField) {
      dateField.min = new Date().toISOString().slice(0, 10);
    }
  });

  connectForm(
    document.getElementById("booking"),
    document.getElementById("form-status"),
    function (data) {
      return data;
    },
  );

  connectForm(
    document.getElementById("home-booking-form"),
    document.getElementById("home-booking-status"),
    function (data) {
      data.email = "";
      data.problem = "";
      return data;
    },
  );
})();
