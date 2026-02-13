const STORAGE_KEY = "compta-maison-expenses";

const form = document.getElementById("expense-form");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const tbody = document.getElementById("expense-table-body");
const monthlyTotal = document.getElementById("monthly-total");
const categoryBreakdown = document.getElementById("category-breakdown");
const clearAllButton = document.getElementById("clear-all");
const emptyRowTemplate = document.getElementById("empty-row-template");

const today = new Date().toISOString().slice(0, 10);
dateInput.value = today;

let expenses = loadExpenses();
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const expense = {
    id: crypto.randomUUID(),
    date: dateInput.value,
    description: descriptionInput.value.trim(),
    category: categoryInput.value,
    amount: Number.parseFloat(amountInput.value),
  };

  if (!expense.description || Number.isNaN(expense.amount) || expense.amount <= 0) {
    return;
  }

  expenses.push(expense);
  saveExpenses(expenses);
  form.reset();
  dateInput.value = today;
  render();
});

clearAllButton.addEventListener("click", () => {
  if (expenses.length === 0) {
    return;
  }

  const confirmed = window.confirm("Supprimer toutes les dépenses ?");
  if (!confirmed) {
    return;
  }

  expenses = [];
  saveExpenses(expenses);
  render();
});

function removeExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses(expenses);
  render();
}

function render() {
  renderTable();
  renderSummary();
}

function renderTable() {
  tbody.innerHTML = "";

  if (expenses.length === 0) {
    tbody.append(emptyRowTemplate.content.cloneNode(true));
    return;
  }

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  for (const expense of sorted) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${formatDate(expense.date)}</td>
      <td>${escapeHtml(expense.description)}</td>
      <td>${escapeHtml(expense.category)}</td>
      <td>${formatCurrency(expense.amount)}</td>
      <td><button class="danger" type="button" data-id="${expense.id}">Supprimer</button></td>
    `;

    row.querySelector("button").addEventListener("click", () => removeExpense(expense.id));
    tbody.append(row);
  }
}

function renderSummary() {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const currentMonthExpenses = expenses.filter((expense) => {
    const date = new Date(`${expense.date}T00:00:00`);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const total = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  monthlyTotal.textContent = `Total: ${formatCurrency(total)}`;

  const byCategory = currentMonthExpenses.reduce((accumulator, expense) => {
    accumulator[expense.category] = (accumulator[expense.category] || 0) + expense.amount;
    return accumulator;
  }, {});

  categoryBreakdown.innerHTML = "";
  const categories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  if (categories.length === 0) {
    categoryBreakdown.innerHTML = "<small>Aucune dépense ce mois-ci.</small>";
    return;
  }

  for (const [category, amount] of categories) {
    const line = document.createElement("small");
    line.textContent = `${category}: ${formatCurrency(amount)}`;
    categoryBreakdown.append(line);
  }
}

function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isExpense);
  } catch {
    return [];
  }
}

function saveExpenses(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function isExpense(item) {
  return (
    item &&
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    typeof item.description === "string" &&
    typeof item.category === "string" &&
    typeof item.amount === "number"
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("fr-FR");
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
