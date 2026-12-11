
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

# Sample training data
descriptions = [
    "pizza burger restaurant food",
    "lunch dinner breakfast meal",
    "coffee tea snacks",
    "uber taxi bus train",
    "petrol diesel fuel travel",
    "flight ticket hotel journey",
    "dress shoes shopping",
    "bought clothes shopping mall",
    "mobile phone electronics",
    "electricity bill water bill",
    "internet recharge phone bill",
    "gas bill payment",
    "college books stationery",
    "course fees education",
    "school tuition learning"
]

categories = [
    "Food", "Food", "Food",
    "Travel", "Travel", "Travel",
    "Shopping", "Shopping", "Shopping",
    "Bills", "Bills", "Bills",
    "Education", "Education", "Education"
]

# Convert text into numerical features
vectorizer = CountVectorizer()
X = vectorizer.fit_transform(descriptions)

# Train the machine learning model
model = MultinomialNB()
model.fit(X, categories)


def predict_category(description):
    description_vector = vectorizer.transform([description])
    prediction = model.predict(description_vector)

    return prediction[0]


if __name__ == "__main__":
    test_description = "uber taxi ride"

    result = predict_category(test_description)

    print("Expense:", test_description)
    print("Suggested Category:", result)
