# 🚀 AI Resume Analyzer – Frontend (React + Vite)

This is the frontend of the **AI Resume Analyzer** project, built using React and Vite. It provides a fast and responsive user interface for uploading resumes and viewing AI-based analysis results.

---

## 📌 Tech Stack

* ⚛️ React (UI Library)
* ⚡ Vite (Fast build tool)
* 🎨 CSS (Styling)
* 🔗 Axios / Fetch (API calls)

---

## 📂 Project Structure

```
frontend/
│
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── services/       # API calls
│   ├── styles/         # CSS files
│   ├── App.jsx
│   └── main.jsx
│
├── public/
├── index.html
├── package.json
└── vite.config.js
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```
git clone https://github.com/Shaliniumapathi/Ai-Resume-Analyzer.git
```

### 2️⃣ Navigate to frontend

```
cd frontend
```

### 3️⃣ Install dependencies

```
npm install
```

### 4️⃣ Run the development server

```
npm run dev
```

👉 The app will run on:

```
http://localhost:5173
```

---

## 🔗 Backend Connection

Make sure your backend server is running.

Update API URL in:

```
src/services/api.js
```

Example:

```js
const BASE_URL = "http://localhost:5000";
```

---

## ✨ Features

* 📄 Upload resume (PDF)
* 🤖 AI-based resume analysis
* 📊 Skill extraction
* ⭐ Resume scoring
* 💡 Suggestions for improvement
* ⚡ Fast UI with Vite

---

## 🔥 Vite + React Setup

This project uses Vite for faster development and Hot Module Replacement (HMR).

### Plugins used:

* `@vitejs/plugin-react` (Babel-based Fast Refresh)
* Optional: `@vitejs/plugin-react-swc` (SWC-based Fast Refresh)

---

## ⚠️ Notes

* React Compiler is not enabled due to performance considerations.
* For production apps, consider using **TypeScript** and advanced ESLint configurations.

---

## 📌 Best Practices

* Do not commit:

  * `node_modules/`
  * `.env`
  * build files

Use `.gitignore` properly.

---

## 🤝 Contributing

Feel free to fork this project and improve it.

---

## 📧 Contact

For any queries or collaboration:

* Email: [your-email@example.com](mailto:your-email@example.com)

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!
