(function () {
  const transactionTable = document.getElementById("transaction-table");
  if (!transactionTable) {
    return;
  }

  const dialog = document.getElementById("transaction-dialog");
  const form = document.getElementById("transaction-form");
  const serviceSelect = document.getElementById("transaction-service");

  const availableServices = TechFix.getServices().filter(function (service) {
    return service.available;
  });

  serviceSelect.innerHTML = availableServices
    .map(function (service) {
      return "<option>" + TechFix.escapeHtml(service.name) + "</option>";
    })
    .join("");

  function showTransactions() {
    const searchText = document
      .getElementById("transaction-search")
      .value.toLowerCase();
    const selectedDate = document.getElementById("transaction-date").value;
    const selectedStatus = document.getElementById("transaction-status").value;

    const transactions = TechFix.get("techfix_transactions", []).filter(
      function (transaction) {
        const textMatches =
          !searchText ||
          (
            transaction.customer +
            " " +
            transaction.service +
            " " +
            transaction.id
          )
            .toLowerCase()
            .includes(searchText);
        const dateMatches = !selectedDate || transaction.date === selectedDate;
        const statusMatches =
          !selectedStatus || transaction.status === selectedStatus;

        return textMatches && dateMatches && statusMatches;
      },
    );

    if (transactions.length === 0) {
      transactionTable.innerHTML =
        '<tr><td colspan="7">No transactions found.</td></tr>';
      return;
    }

    transactionTable.innerHTML = transactions
      .map(function (transaction) {
        return (
          "<tr>" +
          "<td>" +
          TechFix.escapeHtml(transaction.id) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(transaction.customer) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(transaction.date) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(transaction.service) +
          "</td>" +
          "<td>" +
          TechFix.money(transaction.amount) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(transaction.status) +
          "</td>" +
          '<td><button class="action-button edit-transaction" data-id="' +
          transaction.id +
          '">Edit</button>' +
          '<button class="action-button delete-button delete-transaction" data-id="' +
          transaction.id +
          '">Delete</button></td>' +
          "</tr>"
        );
      })
      .join("");
  }

  function updateAfterChange() {
    showTransactions();
    window.dispatchEvent(new Event("techfix:changed"));
    if (window.renderReports) {
      window.renderReports();
    }
  }

  document
    .getElementById("add-transaction")
    .addEventListener("click", function () {
      form.reset();
      document.getElementById("transaction-id").value = "";
      document.getElementById("transaction-date-field").value = new Date()
        .toISOString()
        .slice(0, 10);
      dialog.showModal();
    });

  document
    .getElementById("close-transaction")
    .addEventListener("click", function () {
      dialog.close();
    });

  transactionTable.addEventListener("click", function (event) {
    const editButton = event.target.closest(".edit-transaction");
    const deleteButton = event.target.closest(".delete-transaction");
    const transactions = TechFix.get("techfix_transactions", []);

    if (editButton) {
      const transaction = transactions.find(function (item) {
        return item.id === editButton.dataset.id;
      });

      if (!transaction) return;

      document.getElementById("transaction-id").value = transaction.id;
      document.getElementById("customer-name").value = transaction.customer;
      document.getElementById("transaction-date-field").value =
        transaction.date;
      document.getElementById("transaction-service").value =
        transaction.service;
      document.getElementById("device-type-field").value = transaction.device;
      document.getElementById("amount-charged").value = transaction.amount;
      document.getElementById("parts-cost").value = transaction.parts;
      document.getElementById("labour-cost").value = transaction.labour;
      document.getElementById("payment-method").value = transaction.method;
      document.getElementById("payment-status").value = transaction.status;
      dialog.showModal();
    }

    if (deleteButton && confirm("Delete this transaction?")) {
      const remainingTransactions = transactions.filter(function (transaction) {
        return transaction.id !== deleteButton.dataset.id;
      });

      TechFix.set("techfix_transactions", remainingTransactions);
      updateAfterChange();
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("transaction-id").value;
    const transactions = TechFix.get("techfix_transactions", []);
    const transaction = {
      id: id || TechFix.uid("TX"),
      customer: document.getElementById("customer-name").value.trim(),
      date: document.getElementById("transaction-date-field").value,
      service: serviceSelect.value,
      device: document.getElementById("device-type-field").value.trim(),
      amount: Number(document.getElementById("amount-charged").value),
      parts: Number(document.getElementById("parts-cost").value),
      labour: Number(document.getElementById("labour-cost").value),
      method: document.getElementById("payment-method").value,
      status: document.getElementById("payment-status").value,
    };

    if (id) {
      const index = transactions.findIndex(function (item) {
        return item.id === id;
      });
      transactions[index] = transaction;
    } else {
      transactions.push(transaction);
    }

    TechFix.set("techfix_transactions", transactions);
    dialog.close();
    updateAfterChange();
  });

  ["transaction-search", "transaction-date", "transaction-status"].forEach(
    function (fieldId) {
      const field = document.getElementById(fieldId);
      const eventName = fieldId === "transaction-search" ? "input" : "change";
      field.addEventListener(eventName, showTransactions);
    },
  );

  window.renderTransactions = showTransactions;
  showTransactions();
})();
