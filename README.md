# 🚀 Backend Developer Intern Assignment

## Project Overview
This project is a complete, scalable REST API built with Node.js and Express, connected to a PostgreSQL database via Prisma ORM. It features robust JWT Authentication, Role-Based Access Control (RBAC), and full CRUD operations for a "Task" entity. It also includes a basic React.js (Vite) frontend to demonstrate the API functionality.

## Core Features
### Backend
- **Authentication:** User registration and login utilizing bcrypt payload hashing and JSON Web Tokens (JWT).
- **Role-Based Access Control (RBAC):** Differentiates permissions between standard `USER` and `ADMIN` roles.
- **CRUD Operations:** Complete RESTful endpoints for managing `Tasks`.
- **Validation & Error Handling:** Centralized error handling using middleware with request payload validation powered by `zod`.
- **Security:** Integrated `helmet` for secure HTTP headers, `express-rate-limit` to prevent brute-force attacks, and robust input sanitization.
- **API Documentation:** Comprehensive, auto-generated Swagger documentation.

### Frontend
- **Framework:** React.js powered by Vite.
- **State Management:** React Context API for handling global Authentication State.
- **Routing:** Built with `react-router-dom`, featuring Protected Routes that require a valid JWT.
- **UI & UX:** Styled using Tailwind CSS, featuring `react-hot-toast` for elegant API success and error notifications.

---

## Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (with Prisma ORM)
- **Security & Validation:** bcryptjs, jsonwebtoken, zod, helmet, express-rate-limit
- **Frontend:** React.js (Vite), Tailwind CSS, Axios
- **Documentation:** Swagger (swagger-ui-express, swagger-jsdoc)

---

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- PostgreSQL database running locally or remotely.

### 1. Database Setup
Ensure you have a PostgreSQL instance running.

### 2. Backend Setup
1. Clone the repository and navigate to the project directory:
   ```bash
   cd "backend-assignment"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory (you can copy `.env.example`):
   ```bash
   PORT=5000
   DATABASE_URL="postgresql://<username>:<password>@localhost:5432/taskdb?schema=public"
   JWT_SECRET="your_highly_secure_random_string"
   JWT_EXPIRES_IN="7d"
   ```
   *(Be sure to replace `<username>` and `<password>` with your actual Postgres credentials)*
4. Run Prisma database migrations to create the tables:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend will start at `http://localhost:5000`.

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend will start at `http://localhost:5173`.

---

## API Documentation (Swagger)
Once the backend is running, you can view the complete interactive API documentation provided by Swagger UI at:
👉 **[http://localhost:5000/api/docs](http://localhost:5000/api/docs)**

---

## API Routes Summary

### Authentication Routes (`/api/v1/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/register` | Register a new user (`name`, `email`, `password`) | Public |
| **POST** | `/login` | Authenticate and retrieve JWT token | Public |
| **GET** | `/me` | Get currently logged-in user profile | Private (Token) |

### Task Routes (`/api/v1/tasks`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/` | Create a new task | Private (User/Admin) |
| **GET** | `/` | Get tasks (Admins see all; Users see their own) | Private (User/Admin) |
| **GET** | `/:id` | Get a specific task | Private (Owner/Admin) |
| **PUT** | `/:id` | Update a specific task | Private (Owner/Admin) |
| **DELETE** | `/:id` | Delete a specific task | Private (**Admin Only**) |

---

## Postman Collection
A ready-to-use Postman collection is included at `postman/collection.json`.

1. Open Postman and click **Import** → select `postman/collection.json`
2. Create a new **Environment** and set the variable `baseUrl` to `http://localhost:5000`
3. Run the **Login** request first — the test script automatically saves `token` and `userId` to your environment
4. All subsequent requests use `{{token}}` for authentication automatically

---

## Testing
The project includes a full test suite using **Jest** and **Supertest**.

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

**Test Coverage:**
- **Auth:** Register (4 tests), Login (3 tests), Get Me (2 tests)
- **Tasks:** Create (2 tests), Get paginated + RBAC (2 tests)

---

## Scalability Note
*As requested in the project assignment deliverables, here is a brief note on how this application can be scaled in a production environment.*

To transition this REST API into a highly scalable, enterprise-grade system, several architectural upgrades should be implemented:

1. **Horizontal Scaling & Load Balancing:** The Node.js application is currently monolithic and state-less (thanks to JWTs). It can easily be scaled horizontally by deploying multiple instances behind a load balancer (like NGINX or AWS ALB). This ensures high availability and distributes incoming traffic evenly.
2. **Database Optimization:** As read-heavy traffic increases, implementing PostgreSQL read replicas will offload query pressure from the primary write database. Connection pooling (e.g., using PgBouncer) should also be configured to manage database connections efficiently.
3. **Caching with Redis:** Adding a Redis caching layer for the `GET /api/v1/tasks` endpoints will significantly reduce database latency for frequently accessed data.
4. **Microservices Architecture:** As business logic grows, the application can be decoupled into distinct microservices (e.g., an `Auth-Service` and a `Task-Service`). These services can communicate via asynchronous message brokers like RabbitMQ or Kafka, allowing independent scaling based on specific resource usage.
5. **Containerization & Kubernetes:** The entire stack should be containerized using Docker. Deploying these containers via Kubernetes allows for automated container orchestration, auto-scaling based on CPU/Memory thresholds, and self-healing deployments.
