(function () {
  if (!document.getElementById("dashboard")) {
    return;
  }

  const sectionButtons = document.querySelectorAll(".nav-item[data-section]");
  const sidebar = document.getElementById("sidebar");

  function getRecords() {
    return {
      transactions: TechFix.get("techfix_transactions", []),
      expenses: TechFix.get("techfix_expenses", []),
    };
  }

  function calculateTotals() {
    const records = getRecords();
    const paidTransactions = records.transactions.filter(
      function (transaction) {
        return transaction.status === "Paid";
      },
    );

    const revenue = paidTransactions.reduce(function (total, transaction) {
      return total + Number(transaction.amount || 0);
    }, 0);

    const partsInTransactions = paidTransactions.reduce(function (
      total,
      transaction,
    ) {
      return total + Number(transaction.parts || 0);
    }, 0);

    const partsInExpenses = records.expenses
      .filter(function (expense) {
        return (
          expense.category === "Replacement Parts" ||
          expense.category === "Accessories"
        );
      })
      .reduce(function (total, expense) {
        return total + Number(expense.amount || 0);
      }, 0);

    const labourCosts = paidTransactions.reduce(function (total, transaction) {
      return total + Number(transaction.labour || 0);
    }, 0);

    const directParts = partsInTransactions + partsInExpenses;
    const directCosts = directParts + labourCosts;

    const operatingCosts = records.expenses
      .filter(function (expense) {
        return (
          expense.category !== "Replacement Parts" &&
          expense.category !== "Accessories"
        );
      })
      .reduce(function (total, expense) {
        return total + Number(expense.amount || 0);
      }, 0);

    return {
      revenue: revenue,
      directParts: directParts,
      labour: labourCosts,
      directCosts: directCosts,
      operating: operatingCosts,
      gross: revenue - directCosts,
      net: revenue - directCosts - operatingCosts,
      count: records.transactions.length,
      average: paidTransactions.length ? revenue / paidTransactions.length : 0,
    };
  }

  function updateDashboard() {
    const totals = calculateTotals();

    document.getElementById("total-revenue").textContent = TechFix.money(
      totals.revenue,
    );
    document.getElementById("total-costs").textContent = TechFix.money(
      totals.directCosts + totals.operating,
    );
    document.getElementById("gross-profit").textContent = TechFix.money(
      totals.gross,
    );
    document.getElementById("net-profit").textContent = TechFix.money(
      totals.net,
    );
    document.getElementById("transaction-count").textContent = totals.count;
    document.getElementById("average-value").textContent = TechFix.money(
      totals.average,
    );
    document.getElementById("revenue-total").textContent = TechFix.money(
      totals.revenue,
    );

    const pendingTransactions = TechFix.get("techfix_transactions", []).filter(
      function (transaction) {
        return transaction.status === "Pending";
      },
    );

    const pendingTotal = pendingTransactions.reduce(function (
      total,
      transaction,
    ) {
      return total + Number(transaction.amount || 0);
    }, 0);

    document.getElementById("pending-total").textContent =
      TechFix.money(pendingTotal);

    document.getElementById("profit-table").innerHTML =
      "<tr><td>Total Revenue</td><td>" +
      TechFix.money(totals.revenue) +
      "</td></tr>" +
      "<tr><td>Direct Parts Costs</td><td>" +
      TechFix.money(totals.directParts) +
      "</td></tr>" +
      "<tr><td>Labour Costs</td><td>" +
      TechFix.money(totals.labour) +
      "</td></tr>" +
      "<tr><td>Gross Profit</td><td>" +
      TechFix.money(totals.gross) +
      "</td></tr>" +
      "<tr><td>Operating Expenses</td><td>" +
      TechFix.money(totals.operating) +
      "</td></tr>" +
      "<tr><td>Net Profit</td><td>" +
      TechFix.money(totals.net) +
      "</td></tr>";
  }

  sectionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      document
        .querySelectorAll(".dashboard-section")
        .forEach(function (section) {
          section.hidden = true;
        });

      document.querySelectorAll(".nav-item").forEach(function (navButton) {
        navButton.classList.remove("active");
      });

      button.classList.add("active");
      document.getElementById(button.dataset.section).hidden = false;
      document.getElementById("section-title").textContent = button.textContent;
      sidebar.classList.remove("open");
    });
  });

  document.getElementById("menu-button").addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });

  window.TechFixDashboard = {
    render: updateDashboard,
    totals: calculateTotals,
    data: getRecords,
  };

  window.addEventListener("techfix:changed", updateDashboard);
  window.addEventListener("techfix:authenticated", updateDashboard);
  window.addEventListener("storage", function (event) {
    if (
      event.key === "techfix_transactions" ||
      event.key === "techfix_expenses"
    ) {
      if (window.renderTransactions) window.renderTransactions();
      if (window.renderExpenses) window.renderExpenses();
      if (window.renderReports) window.renderReports();
      updateDashboard();
    }
  });
})();
