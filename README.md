# BlastRadius

**Service Dependency Mapping and Failure Impact Simulator**

BlastRadius is a full-stack web application that visualizes dependencies between software services and simulates service failures to identify their impact on connected systems.

It helps developers understand service relationships, detect dependency cycles, identify affected services, and calculate the blast radius of a failure.

## Features

- **User Authentication:** Secure user registration and login using JWT and password hashing.
- **Project Management:** Create and manage multiple projects.
- **Service Management:** Add and manage services within projects.
- **Dependency Mapping:** Define relationships between services.
- **Interactive Visualization:** Visualize service dependencies using React Flow.
- **Cycle Detection:** Prevent circular dependencies when adding service relationships.
- **Graph Algorithms:** Implement Breadth-First Search (BFS), Depth-First Search (DFS), shortest path, and cycle detection.
- **Failure Simulation:** Simulate the failure of a selected service.
- **Impact Analysis:** Identify downstream affected services.
- **Blast Radius Calculation:** Calculate the percentage of affected services and assign a severity level.
- **Simulation History:** View previous failure simulations.
- **JSON Report Export:** Export simulation results as JSON reports.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Flow (@xyflow/react)
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### Testing
- Jest
- Supertest

## Project Structure

```text
BlastRadius/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── package.json
│   └── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd BlastRadius
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a template.

Configure the following environment variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
BCRYPT_SALT_ROUNDS=12
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the frontend URL displayed by Vite in your terminal.

## API Health Check

Verify that the backend is running:

`http://localhost:5000/api/health`

## Testing

Run backend tests:

```bash
cd server
npm test
```

The graph service tests cover:

- Graph construction
- BFS traversal
- DFS traversal
- Cycle detection
- Shortest path
- Neighbor identification

## Production Build

Build the frontend:

```bash
cd client
npm run build
```

## Blast Radius Calculation

BlastRadius calculates the percentage of affected services using:

**Blast Radius (%) = (Affected Services / Total Services) × 100**

The application uses this result to classify the severity of a simulated failure.

## Security

- Passwords are hashed before storage.
- JWT is used for authentication.
- Environment variables are stored in local `.env` files.
- Real credentials and secrets must never be committed to GitHub.

## Project Goal

The goal of BlastRadius is to provide a simple and interactive way to understand service dependencies, analyze failure propagation, and improve awareness of potential system-wide failures.