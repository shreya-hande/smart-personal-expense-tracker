

import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

function App() {
  // Expense states
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Monthly budget states
  const [monthlyBudget, setMonthlyBudget] = useState(
    Number(localStorage.getItem("monthlyBudget")) || 0
  );
  const [budgetInput, setBudgetInput] = useState("");

  // Load expenses
  const loadExpenses = async () => {
    try {
      const response = await API.get("/expenses");
      setExpenses(response.data);
    } catch (error) {
      setMessage("Unable to connect to backend.");
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // AI category suggestion
  const suggestCategory = async () => {
    if (!description.trim()) {
      setMessage("Please enter a description first.");
      return;
    }

    try {
      const response = await API.post("/predict-category", {
        description
      });

      setSuggestion(response.data.suggested_category);
      setMessage("Category suggestion generated!");
    } catch (error) {
      setMessage("Unable to predict category.");
    }
  };

  // Save monthly budget
  const saveBudget = () => {
    const budget = Number(budgetInput);

    if (!budgetInput.trim() || !Number.isFinite(budget) || budget <= 0) {
      setMessage("Please enter a valid monthly budget.");
      return;
    }

    setMonthlyBudget(budget);
    localStorage.setItem("monthlyBudget", String(budget));
    setBudgetInput("");
    setMessage("Monthly budget saved successfully!");
  };

  // Add or update expense
  const addExpense = async (e) => {
    e.preventDefault();

    const expenseData = {
      title,
      amount: Number(amount),
      category,
      date,
      description
    };

    try {
      if (editingId !== null) {
        await API.put(`/expenses/${editingId}`, expenseData);
        setMessage("Expense updated successfully!");
      } else {
        await API.post("/expenses", expenseData);
        setMessage("Expense added successfully!");
      }

      setTitle("");
      setAmount("");
      setCategory("Food");
      setDate(new Date().toISOString().split("T")[0]);
      setDescription("");
      setSuggestion("");
      setEditingId(null);

      await loadExpenses();
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Unable to save expense."
      );
    }
  };

  // Edit expense
  const editExpense = (expense) => {
    setEditingId(expense.id);
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDate(expense.date);
    setDescription(expense.description || "");
    setSuggestion("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setAmount("");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);
    setDescription("");
    setSuggestion("");
  };

  // Delete expense
  const deleteExpense = async (id) => {
    try {
      await API.delete(`/expenses/${id}`);
      setMessage("Expense deleted successfully!");
      await loadExpenses();
    } catch (error) {
      setMessage("Unable to delete expense.");
    }
  };

  // Calculate total expenses
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0, 7);

  // Calculate current month's expenses
  const monthlyTotal = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

  // Budget calculations
  const remainingBudget = monthlyBudget - monthlyTotal;

  const budgetPercentage =
    monthlyBudget > 0
      ? (monthlyTotal / monthlyBudget) * 100
      : 0;

  const budgetProgress = Math.min(budgetPercentage, 100);

  // Category-wise chart data
  const categoryData = Object.values(
    expenses.reduce((result, expense) => {
      const expenseCategory = expense.category;

      if (!result[expenseCategory]) {
        result[expenseCategory] = {
          name: expenseCategory,
          value: 0
        };
      }

      result[expenseCategory].value += Number(expense.amount);

      return result;
    }, {})
  );

  // Monthly chart data
  const monthlyData = Object.values(
    expenses.reduce((result, expense) => {
      const month = expense.date.slice(0, 7);

      if (!result[month]) {
        result[month] = {
          month,
          total: 0
        };
      }

      result[month].total += Number(expense.amount);

      return result;
    }, {})
  ).sort((a, b) => a.month.localeCompare(b.month));

  const COLORS = [
    "#6c4ab6",
    "#f59e0b",
    "#10b981",
    "#ef4444",
    "#3b82f6",
    "#ec4899"
  ];

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Smart Expense Tracker</h1>
          <p>Manage your money, understand your spending.</p>
        </div>
      </header>

      <main className="container">

        {/* Summary Cards */}
        <section className="summary">
          <div className="summary-card">
            <h3>Total Expenses</h3>
            <h2>₹{total.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>This Month</h3>
            <h2>₹{monthlyTotal.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <h3>Total Transactions</h3>
            <h2>{expenses.length}</h2>
          </div>
        </section>

        {/* Monthly Budget Section */}
        <section className="budget-section">
          <h2>Monthly Budget Management</h2>

          <div className="budget-input">
            <input
              type="number"
              min="1"
              placeholder="Enter monthly budget (₹)"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
            />

            <button type="button" onClick={saveBudget}>
              Save Budget
            </button>
          </div>

          <div className="budget-details">
            <div>
              <h3>Monthly Budget</h3>
              <h2>₹{monthlyBudget.toFixed(2)}</h2>
            </div>

            <div>
              <h3>Amount Spent</h3>
              <h2>₹{monthlyTotal.toFixed(2)}</h2>
            </div>

            <div>
              <h3>Remaining Budget</h3>
              <h2>
                ₹{remainingBudget.toFixed(2)}
              </h2>
            </div>
          </div>

          {monthlyBudget > 0 && (
            <>
              <div className="budget-progress">
                <div
                  className="budget-progress-fill"
                  style={{
                    width: `${budgetProgress}%`,
                    backgroundColor:
                      budgetPercentage > 100 ? "#ef4444" : "#10b981"
                  }}
                />
              </div>

              <p>
                {budgetPercentage.toFixed(1)}% of your monthly budget used.
              </p>

              {remainingBudget < 0 ? (
                <p className="budget-warning">
                  Warning! You exceeded your monthly budget by ₹
                  {Math.abs(remainingBudget).toFixed(2)}.
                </p>
              ) : (
                <p className="budget-success">
                  You have ₹{remainingBudget.toFixed(2)} remaining this month.
                </p>
              )}
            </>
          )}

          {monthlyBudget === 0 && (
            <p>Set your monthly budget to start tracking your spending.</p>
          )}
        </section>

        {/* Add Expense Form */}
        <section className="form-section">
          <h2>
            {editingId !== null ? "Edit Expense" : "Add New Expense"}
          </h2>

          <form onSubmit={addExpense}>
            <input
              type="text"
              placeholder="Expense title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Food</option>
              <option>Travel</option>
              <option>Shopping</option>
              <option>Bills</option>
              <option>Education</option>
              <option>Other</option>
            </select>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button type="button" onClick={suggestCategory}>
              Suggest Category with AI
            </button>

            {suggestion && (
              <p>
                AI Suggested Category: <strong>{suggestion}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setCategory(suggestion);
                    setSuggestion("");
                  }}
                >
                  Apply Suggestion
                </button>
              </p>
            )}

            <button type="submit">
              {editingId !== null ? "Update Expense" : "Add Expense"}
            </button>

            {editingId !== null && (
              <button type="button" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        {/* Charts */}
        <section className="charts-section">
          <div className="chart-card">
            <h2>Category-wise Spending</h2>

            {categoryData.length === 0 ? (
              <p>No expense data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="chart-card">
            <h2>Monthly Spending</h2>

            {monthlyData.length === 0 ? (
              <p>No expense data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#6c4ab6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Expense History */}
        <section className="expense-section">
          <h2>Expense History</h2>

          {expenses.length === 0 ? (
            <p>No expenses added yet. Add your first expense above!</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>{expense.title}</td>
                      <td>₹{Number(expense.amount).toFixed(2)}</td>
                      <td>{expense.category}</td>
                      <td>{expense.date}</td>
                      <td>
                        <button
                          className="edit-button"
                          onClick={() => editExpense(expense)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => deleteExpense(expense.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default App;
