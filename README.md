
# ShareShelf – Community Sharing Platform

ShareShelf is a MERN stack web application that helps people share and borrow useful items within their community. It provides a simple platform where users can list items, discover available resources, and manage borrowing requests.

## Features

- **User Authentication:** Register and log in securely.
- **List Items:** Add items that you are willing to share.
- **Browse Items:** Explore available items.
- **Search and Filters:** Find items by keyword, category, and location.
- **Borrow Requests:** Send requests to borrow items from other users.
- **Request Management:** Owners can approve or reject borrowing requests.
- **Return Management:** Borrowers can request returns, and owners can confirm them.
- **Borrowing Status:** Track pending, approved, rejected, and returned requests.
- **Ownership Protection:** Users cannot borrow their own listed items.

## Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- Axios
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt.js

## Project Structure

```text
ShareShelf/
├── client/       # React frontend
└── server/       # Express backend
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ShareShelf
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder and configure your MongoDB connection and JWT secret using the variable names required by the backend code.

Start the backend:

```bash
npm run dev
```

### 3. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local frontend URL shown by Vite in your browser.

## Security

- Environment variables and secret credentials should not be committed to GitHub.
- Authentication uses JWT.
- Passwords are protected using bcrypt hashing.

## Future Enhancements

- Live deployment
- User profile management
- Enhanced notifications
- Automated testing

---

**ShareShelf – Share More. Waste Less. Build Community.**

## Application Screenshots

### 1. Homepage
![ShareShelf Homepage](screenshots/homepage.png)

### 2. Browse Items
![Browse Shared Items](screenshots/browse.png)

### 3. Owner Dashboard
![Owner Dashboard](screenshots/owner-dashboard.png)
