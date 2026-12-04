(function () {
  const reportSection = document.getElementById("reports");
  if (!reportSection) {
    return;
  }

  function isInDateRange(date, startDate, endDate) {
    const afterStart = !startDate || date >= startDate;
    const beforeEnd = !endDate || date <= endDate;
    return afterStart && beforeEnd;
  }

  function drawChart(canvas, labels, values, color) {
    const context = canvas.getContext("2d");
    const width = canvas.clientWidth || 800;
    const height = 260;
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);

    if (values.length === 0) {
      return;
    }

    const highestValue = Math.max(...values, 1);
    const barWidth = ((width - 70) / values.length) * 0.65;
    const gap = ((width - 70) / values.length) * 0.35;

    values.forEach(function (value, index) {
      const barHeight = (value / highestValue) * (height - 55);
      const x = 35 + index * (barWidth + gap) + gap / 2;
      const y = height - 30 - barHeight;

      context.fillStyle = color;
      context.fillRect(x, y, barWidth, barHeight);
      context.fillStyle = "#555";
      context.textAlign = "center";
      context.font = "12px Arial";
      context.fillText(
        labels[index].slice(0, 10),
        x + barWidth / 2,
        height - 10,
      );
      context.fillText(Math.round(value), x + barWidth / 2, y - 5);
    });
  }

  function mostCommon(counts) {
    const entries = Object.entries(counts);
    entries.sort(function (first, second) {
      return second[1] - first[1];
    });
    return entries.length ? entries[0][0] : "None";
  }

  function showReports() {
    const startDate = document.getElementById("report-start").value;
    const endDate = document.getElementById("report-end").value;

    const transactions = TechFix.get("techfix_transactions", []).filter(
      function (transaction) {
        return (
          transaction.status === "Paid" &&
          isInDateRange(transaction.date, startDate, endDate)
        );
      },
    );

    const expenses = TechFix.get("techfix_expenses", []).filter(
      function (expense) {
        return isInDateRange(expense.date, startDate, endDate);
      },
    );

    const revenue = transactions.reduce(function (total, transaction) {
      return total + Number(transaction.amount || 0);
    }, 0);

    const expenseTotal = expenses.reduce(function (total, expense) {
      return total + Number(expense.amount || 0);
    }, 0);

    const transactionCosts = transactions.reduce(function (total, transaction) {
      return (
        total + Number(transaction.parts || 0) + Number(transaction.labour || 0)
      );
    }, 0);

    const profit = revenue - transactionCosts - expenseTotal;
    const deviceCounts = {};
    const serviceCounts = {};
    const dailyRevenue = {};

    transactions.forEach(function (transaction) {
      deviceCounts[transaction.device] =
        (deviceCounts[transaction.device] || 0) + 1;
      serviceCounts[transaction.service] =
        (serviceCounts[transaction.service] || 0) + 1;
      dailyRevenue[transaction.date] =
        (dailyRevenue[transaction.date] || 0) + Number(transaction.amount || 0);
    });

    document.getElementById("report-summary").innerHTML =
      "<article><span>Revenue in range</span><strong>" +
      TechFix.money(revenue) +
      "</strong></article>" +
      "<article><span>Expenses in range</span><strong>" +
      TechFix.money(expenseTotal) +
      "</strong></article>" +
      "<article><span>Profit in range</span><strong>" +
      TechFix.money(profit) +
      "</strong></article>" +
      "<article><span>Total paid transactions</span><strong>" +
      transactions.length +
      "</strong></article>" +
      "<article><span>Most repaired device</span><strong>" +
      TechFix.escapeHtml(mostCommon(deviceCounts)) +
      "</strong></article>" +
      "<article><span>Most popular service</span><strong>" +
      TechFix.escapeHtml(mostCommon(serviceCounts)) +
      "</strong></article>";

    const revenueDates = Object.keys(dailyRevenue).sort();
    const revenueValues = revenueDates.map(function (date) {
      return dailyRevenue[date];
    });
    drawChart(
      document.getElementById("revenue-chart"),
      revenueDates,
      revenueValues,
      "#155EEF",
    );

    const expenseByCategory = {};
    expenses.forEach(function (expense) {
      expenseByCategory[expense.category] =
        (expenseByCategory[expense.category] || 0) +
        Number(expense.amount || 0);
    });

    const categories = Object.keys(expenseByCategory);
    const categoryValues = categories.map(function (category) {
      return expenseByCategory[category];
    });
    drawChart(
      document.getElementById("expense-chart"),
      categories,
      categoryValues,
      "#16A34A",
    );
  }

  document
    .getElementById("report-start")
    .addEventListener("change", showReports);
  document.getElementById("report-end").addEventListener("change", showReports);

  document.getElementById("export-csv").addEventListener("click", function () {
    const transactions = TechFix.get("techfix_transactions", []);
    const expenses = TechFix.get("techfix_expenses", []);
    const rows = [
      ["Type", "ID", "Name", "Date", "Category or Service", "Amount", "Status"],
    ];

    transactions.forEach(function (transaction) {
      rows.push([
        "Transaction",
        transaction.id,
        transaction.customer,
        transaction.date,
        transaction.service,
        transaction.amount,
        transaction.status,
      ]);
    });

    expenses.forEach(function (expense) {
      rows.push([
        "Expense",
        expense.id,
        expense.name,
        expense.date,
        expense.category,
        expense.amount,
        "",
      ]);
    });

    const csv = rows
      .map(function (row) {
        return row
          .map(function (value) {
            return '"' + String(value).replaceAll('"', '""') + '"';
          })
          .join(",");
      })
      .join("\n");

    const file = new Blob([csv], { type: "text/csv" });
    const fileUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = "techfix-report.csv";
    link.click();
    URL.revokeObjectURL(fileUrl);
  });

  document.getElementById("reset-data").addEventListener("click", function () {
    const confirmed = confirm(
      "Reset all transactions, expenses, services and enquiries to demo data?",
    );
    if (!confirmed) {
      return;
    }

    localStorage.removeItem("techfix_demo_seeded");
    localStorage.removeItem("techfix_transactions");
    localStorage.removeItem("techfix_expenses");
    TechFix.saveServices(TechFix.defaultServices);
    TechFix.set("techfix_enquiries", []);
    TechFix.seedDemoData();

    if (window.renderTransactions) window.renderTransactions();
    if (window.renderExpenses) window.renderExpenses();
    if (window.renderAdminServices) window.renderAdminServices();

    window.dispatchEvent(new Event("techfix:changed"));
    showReports();
  });

  window.renderReports = showReports;
  window.addEventListener("techfix:changed", showReports);
  showReports();
})();
