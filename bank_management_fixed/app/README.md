# FinVerse Banking Management System

FinVerse is a complete, enterprise-grade production-ready Full Stack Banking Management System built with a Java Spring Boot secure REST API, a modern React.js (Vite) client, and a MySQL relational database.

---

## 🚀 Technology Stack

### Backend
- **Framework**: Java Spring Boot 3.1.5
- **Security**: Spring Security & Stateless JWT Authentication
- **Data Access**: Spring Data JPA & Hibernate
- **Database Driver**: MySQL Connector J
- **PDF Generation**: OpenPDF 1.3.30
- **Build Tool**: Maven

### Frontend
- **Framework**: React.js (Vite) + Javascript ES6
- **Styling**: Tailwind CSS (with clean dark-mode overrides)
- **Forms**: React Hook Form
- **Charts**: Recharts (for income/withdrawal analytics)
- **Icons**: React Icons (FiIcons pack)
- **API Client**: Axios (configured with interceptors)

### Database
- **Engine**: MySQL 8.x

---

## 📂 Folder Structure

```
bank-management/
├── database/
│   ├── schema.sql             # Table structures, PK/FK constraints
│   └── data.sql               # Seed data (Admin, Customers, Accounts, Transactions)
├── backend/
│   ├── pom.xml                # Maven dependencies and plugins config
│   └── src/
│       └── main/
│           ├── java/com/finverse/bank/
│           │   ├── BankApplication.java      # Application bootstrap
│           │   ├── config/                   # Security, CORS configurations
│           │   ├── controller/               # Spring Web REST Controllers
│           │   ├── dto/                      # Data Transfer Objects for JSON mappings
│           │   ├── entity/                   # JPA Entity definitions
│           │   ├── exception/                # Custom Exceptions & Global Handler
│           │   ├── repository/               # Database JpaRepositories
│           │   ├── security/                 # JWT Provider, EntryPoint, Filters
│           │   └── service/                  # Core Business Services & PDF Service
│           └── resources/
│               └── application.properties    # DB Connections & JWT settings
└── frontend/
    ├── package.json           # Frontend dependencies (Axios, Recharts, Tailwind, etc.)
    ├── vite.config.js         # Vite compile server details
    ├── tailwind.config.js     # CSS Theme customizations
    ├── index.html             # HTML root containing Google Fonts
    └── src/
        ├── main.jsx           # React app mount bootstrap
        ├── index.css          # Tailwind directives and global transitions
        ├── App.jsx            # React Router and Route role-protection guards
        ├── components/        # Reusable Sidebars, Navbars, Loading Spinners
        ├── context/           # AuthContext for session management
        ├── layouts/           # DashboardLayout grid wrappers
        ├── pages/             # Auth pages, Customer pages, Admin pages
        └── services/          # Axios API request clients
```

---

## 🛠️ Step-by-Step Setup Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Java JDK 17** or higher
- **Node.js** (v18+) & **npm** (v9+)
- **Maven** (v3.8+)
- **MySQL Server** (v8.x)

---

### 2. Database Initialization
1. Start your local MySQL database server.
2. Log into the MySQL command line or any GUI (e.g., MySQL Workbench, DBeaver).
3. Open and run the database initialization scripts located in the `database/` directory:
   ```sql
   -- Run this script first to create database and tables
   SOURCE database/schema.sql;

   -- Run this script second to populate initial users, accounts, and transactions
   SOURCE database/data.sql;
   ```

---

### 3. Backend REST API Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Open `src/main/resources/application.properties` and verify/edit the database credentials to match your MySQL connection parameters:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD_HERE
   ```
3. Build the project and run the server using Maven:
   ```bash
   mvn clean spring-boot:run
   ```
4. The Spring Boot backend server will start running on **`http://localhost:8080`**.

---

### 4. Frontend Client Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the node packages listed in `package.json`:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. The React application will start running on **`http://localhost:5173`**. Open this URL in your web browser.

---

## 🔐 Credentials & Evaluation Guide

Use the following pre-configured credentials to login and explore roles:

### Customer Account
- **Username**: `john_doe`
- **Password**: `password`
- **Purpose**: Accesses the customer dashboard. John holds a Savings (`FV-10029381`) and Checking (`FV-10029382`) vault. Here you can deposit, withdraw, transfer credits to Jane Smith (`FV-20098311`), register new payees, and download official PDF statements.

### Administrator Account
- **Username**: `admin`
- **Password**: `password`
- **Purpose**: Accesses the admin cockpit. From here, you can search and look up all customer login profiles, freeze/unfreeze accounts, activate/deactivate customers, and review the global system transactions ledger.

---

## 🛡️ Key Architectural Features Included
1. **JWT Expiration & Verification Interceptors**: Automatically appends Bearer tokens to header calls and logs users out if sessions expire.
2. **Safe Transaction Audits**: All deposit, withdrawal, and transfer events deduct and credit funds atomically using JPA `@Transactional` database locks.
3. **Role Route Protection**: Protects client screens from admin routing, and guards administrative controllers behind role check filters.
4. **Statement Generation**: Utilizes the OpenPDF Java library to compile and format transaction statements dynamically to PDF.
5. **Polished Design aesthetics**: Glassmorphism dashboard indicators, responsive layouts, active path sidebar highlights, and custom dark mode selectors.
