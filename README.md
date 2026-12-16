# DataVista

A full-stack MERN web app for uploading CSV and Excel files, editing tables, and viewing interactive charts on a dashboard.

## Live Demo

Live Demo: https://data-visualization-web-seven.vercel.app
> Note: The backend runs on Render's free tier, so the first request may take 30–50 seconds to wake up.


## Features

- Upload and parse CSV and Excel files
- Edit spreadsheet data directly in a table
- Generate interactive charts and dashboard views
- User authentication with JWT

## Tech Stack

- **Frontend:** React, JavaScript, HTML, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB

## Project Structure

```text
project-root/
├── client/          # React frontend
├── server/          # Node.js & Express backend
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) installed
- A MongoDB database (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone https://github.com
cd your-repo-name
```

### 2. Set up the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` inside `server/` and add your own values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm start
```

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm start
```

## Security Note

Never commit your `.env` file or real database credentials to GitHub. Only commit `.env.example` with placeholder values.
