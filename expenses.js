(function () {
  const expenseTable = document.getElementById("expense-table");
  if (!expenseTable) {
    return;
  }

  const dialog = document.getElementById("expense-dialog");
  const form = document.getElementById("expense-form");

  if (!localStorage.getItem("techfix_expenses")) {
    TechFix.set("techfix_expenses", []);
  }

  function showExpenses() {
    const searchText = document
      .getElementById("expense-search")
      .value.toLowerCase();
    const selectedDate = document.getElementById("expense-date").value;
    const selectedCategory = document.getElementById("expense-category").value;

    const expenses = TechFix.get("techfix_expenses", []).filter(
      function (expense) {
        const textMatches =
          !searchText ||
          (expense.name + " " + expense.description)
            .toLowerCase()
            .includes(searchText);
        const dateMatches = !selectedDate || expense.date === selectedDate;
        const categoryMatches =
          !selectedCategory || expense.category === selectedCategory;

        return textMatches && dateMatches && categoryMatches;
      },
    );

    if (expenses.length === 0) {
      expenseTable.innerHTML =
        '<tr><td colspan="6">No expenses found.</td></tr>';
      return;
    }

    expenseTable.innerHTML = expenses
      .map(function (expense) {
        return (
          "<tr>" +
          "<td>" +
          TechFix.escapeHtml(expense.id) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(expense.name) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(expense.category) +
          "</td>" +
          "<td>" +
          TechFix.escapeHtml(expense.date) +
          "</td>" +
          "<td>" +
          TechFix.money(expense.amount) +
          "</td>" +
          '<td><button class="action-button edit-expense" data-id="' +
          expense.id +
          '">Edit</button>' +
          '<button class="action-button delete-button delete-expense" data-id="' +
          expense.id +
          '">Delete</button></td>' +
          "</tr>"
        );
      })
      .join("");
  }

  function updateAfterChange() {
    showExpenses();
    window.dispatchEvent(new Event("techfix:changed"));
    if (window.renderReports) {
      window.renderReports();
    }
  }

  document.getElementById("add-expense").addEventListener("click", function () {
    form.reset();
    document.getElementById("expense-id").value = "";
    document.getElementById("expense-date-field").value = new Date()
      .toISOString()
      .slice(0, 10);
    dialog.showModal();
  });

  document
    .getElementById("close-expense")
    .addEventListener("click", function () {
      dialog.close();
    });

  expenseTable.addEventListener("click", function (event) {
    const editButton = event.target.closest(".edit-expense");
    const deleteButton = event.target.closest(".delete-expense");
    const expenses = TechFix.get("techfix_expenses", []);

    if (editButton) {
      const expense = expenses.find(function (item) {
        return item.id === editButton.dataset.id;
      });

      if (!expense) return;

      document.getElementById("expense-id").value = expense.id;
      document.getElementById("expense-name").value = expense.name;
      document.getElementById("expense-category-field").value =
        expense.category;
      document.getElementById("expense-date-field").value = expense.date;
      document.getElementById("expense-amount").value = expense.amount;
      document.getElementById("expense-description").value =
        expense.description || "";
      dialog.showModal();
    }

    if (deleteButton && confirm("Delete this expense?")) {
      const remainingExpenses = expenses.filter(function (expense) {
        return expense.id !== deleteButton.dataset.id;
      });
      TechFix.set("techfix_expenses", remainingExpenses);
      updateAfterChange();
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("expense-id").value;
    const expenses = TechFix.get("techfix_expenses", []);
    const expense = {
      id: id || TechFix.uid("EXP"),
      name: document.getElementById("expense-name").value.trim(),
      category: document.getElementById("expense-category-field").value,
      date: document.getElementById("expense-date-field").value,
      amount: Number(document.getElementById("expense-amount").value),
      description: document.getElementById("expense-description").value.trim(),
    };

    if (id) {
      const index = expenses.findIndex(function (item) {
        return item.id === id;
      });
      expenses[index] = expense;
    } else {
      expenses.push(expense);
    }

    TechFix.set("techfix_expenses", expenses);
    dialog.close();
    updateAfterChange();
  });

  ["expense-search", "expense-date", "expense-category"].forEach(
    function (fieldId) {
      const field = document.getElementById(fieldId);
      const eventName = fieldId === "expense-search" ? "input" : "change";
      field.addEventListener(eventName, showExpenses);
    },
  );

  window.renderExpenses = showExpenses;
  showExpenses();
})();
