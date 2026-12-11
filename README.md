
# Smart Personal Expense Tracker

A full-stack web application built to manage daily expenses, track monthly spending, visualize expenses through charts, and receive AI-based expense category suggestions.

## Project Screenshots

### Dashboard

![Smart Personal Expense Tracker Dashboard](screenshots/dashboard.png)


## Features

- Add, edit, and delete expenses.
- Track total and monthly expenses.
- Categorize expenses.
- Visualize spending using pie charts and bar charts.
- Set a monthly budget.
- Monitor remaining budget and spending progress.
- Get expense category suggestions using Machine Learning.
- Store expense records in an SQLite database.

## Technology Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- Recharts

**Backend**
- Python
- Flask
- Flask-CORS
- SQLite

**Machine Learning**
- Scikit-learn
- CountVectorizer
- Multinomial Naive Bayes

## Project Structure

```text
Smart Personal Expense Tracker/
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── api.js
│       └── main.jsx
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── ml_model.py
│   └── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/shreya-hande/smart-personal-expense-tracker.git
cd smart-personal-expense-tracker
```

### 2. Setup Backend

```bash
cd backend
py -m venv venv
```

Activate the virtual environment on Windows:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python app.py
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm install axios recharts
npm run dev
```

Open the local URL shown in the terminal, usually:

http://localhost:5173

## Machine Learning

The application uses a Naive Bayes classification model with CountVectorizer to suggest expense categories based on expense descriptions.

The model currently uses a small sample training dataset and can be improved with more expense data.

## Future Enhancements

- User authentication and secure login.
- Monthly and yearly financial reports.
- Download expenses as PDF or Excel.
- Improved ML model with a larger dataset.
- Cloud database integration.

## Author

Computer Engineering Student

GitHub: https://github.com/shreya-hande
