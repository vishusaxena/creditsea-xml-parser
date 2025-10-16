---
# 🌊 CreditSea — Experian XML Credit Report Analyzer & Dashboard<br><br>

CreditSea is a full-stack web application that parses and visualizes Experian Credit Report XML files.
It provides users with a clean interface to upload XML reports, extract details, and view credit summaries and account analytics in a responsive dashboard.
---

## ⚙️ Description

- Upload Experian XML credit reports and automatically extract important details like Name, PAN, Credit Score, and Account Summary.
- Built with React (Vite) for the frontend and Node.js + Express + MongoDB for the backend.
- Provides RESTful APIs for upload and report fetching.
- Responsive and minimal dashboard UI with charts and summary cards.

<br><br>

## 🧰 Setup Instructions

<br>

### 🔧 Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v18 or above)
- [MongoDB](https://www.mongodb.com/atlas/database) (Atlas or Local)
- npm (v9 or above)
  <br>

---

### 🖥 Backend Setup (`/server`)

```bash
cd server
npm install
```

Create a `.env` file inside the **server** folder and add:

```env
MONGO_URI=your_mongodb_connection_string_here
PORT=8000
```

Run the backend:

```bash
# Development (Nodemon)
npm run dev

# Production
npm run start

# Test
npm test
```

Server runs at: [http://localhost:8000](http://localhost:8000)

## <br>

### 💻 Frontend Setup (`/client`)

```bash
cd client
npm install
```

Run the frontend:

```bash
npm run dev
```

Frontend runs at: [http://localhost:5173](http://localhost:5173)

Run frontend tests:

```bash
npm test
```

<br>

## 🔒 Environment Variables

| Variable    | Description                         |
| ----------- | ----------------------------------- |
| `MONGO_URI` | MongoDB connection string           |
| `PORT`      | Backend server port (default: 8000) |

## <br>

## 📜 License

Licensed under the MIT License.
Feel free to use, modify, and distribute this project with attribution.

---

Author: Vishu Saxena
💻 Full-Stack Developer
📧 [vishusaxena.dev@email.com](mailto:vishusaxena.dev@email.com)
