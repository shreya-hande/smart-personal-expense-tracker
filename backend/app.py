from ml_model import predict_category
from flask import Flask, jsonify, request
from flask_cors import CORS
from db import get_connection, create_table

app = Flask(__name__)
CORS(app)

# Create database table
create_table()

@app.route("/")
def home():
    return jsonify({
        "message": "Smart Personal Expense Tracker Backend is Running!"
    })

# AI expense category prediction
@app.route("/api/predict-category", methods=["POST"])
def predict_expense_category():
    data = request.get_json()

    if not data or not data.get("description"):
        return jsonify({"error": "Please enter an expense description"}), 400

    description = data["description"].strip()

    if not description:
        return jsonify({"error": "Description cannot be empty"}), 400

    category = predict_category(description)

    return jsonify({
        "suggested_category": category
    })

# Get all expenses
@app.route("/api/expenses", methods=["GET"])
def get_expenses():
    conn = get_connection()
    expenses = conn.execute(
        "SELECT * FROM expenses ORDER BY date DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(expense) for expense in expenses])

# Add a new expense
@app.route("/api/expenses", methods=["POST"])
def add_expense():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is missing"}), 400

    required_fields = ["title", "amount", "category", "date"]

    if not all(data.get(field) for field in required_fields):
        return jsonify({"error": "Please provide all required fields"}), 400

    try:
        amount = float(data["amount"])
        if amount <= 0:
            return jsonify({"error": "Amount must be greater than zero"}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Amount must be a valid number"}), 400

    conn = get_connection()
    cursor = conn.execute("""
        INSERT INTO expenses (title, amount, category, date, description)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["title"],
        amount,
        data["category"],
        data["date"],
        data.get("description", "")
    ))

    conn.commit()
    expense_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "message": "Expense added successfully!",
        "id": expense_id
    }), 201

# Update an existing expense
@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is missing"}), 400

    required_fields = ["title", "amount", "category", "date"]

    if not all(data.get(field) for field in required_fields):
        return jsonify({"error": "Please provide all required fields"}), 400

    try:
        amount = float(data["amount"])
        if amount <= 0:
            return jsonify({"error": "Amount must be greater than zero"}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Amount must be a valid number"}), 400

    conn = get_connection()

    cursor = conn.execute("""
        UPDATE expenses
        SET title = ?, amount = ?, category = ?,
            date = ?, description = ?
        WHERE id = ?
    """, (
        data["title"],
        amount,
        data["category"],
        data["date"],
        data.get("description", ""),
        expense_id
    ))

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated == 0:
        return jsonify({"error": "Expense not found"}), 404

    return jsonify({"message": "Expense updated successfully!"})

# Delete an expense
@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id):
    conn = get_connection()
    cursor = conn.execute(
        "DELETE FROM expenses WHERE id = ?",
        (expense_id,)
    )
    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    if deleted == 0:
        return jsonify({"error": "Expense not found"}), 404

    return jsonify({"message": "Expense deleted successfully!"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)

