# Banking Management System

A modern banking management system built with React, TypeScript, Tailwind CSS, and SQLite3. This application provides a complete banking experience with user authentication, account management, transaction history, and money transfers.

## Features

- 🔐 **User Authentication**: Secure login and registration with JWT tokens
- 💳 **Account Management**: Create and manage multiple bank accounts (checking/savings)
- 💰 **Money Transfers**: Transfer money between accounts with real-time balance updates
- 📊 **Transaction History**: View and export transaction history with search and filtering
- 📈 **Dashboard**: Overview of account balances, income, and expenses
- 👤 **Profile Management**: Update personal information and change passwords
- 🎨 **Modern UI**: Beautiful, responsive interface built with Tailwind CSS
- 🔒 **Security**: Password hashing, JWT authentication, and input validation

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form handling
- **Axios** for API requests
- **Lucide React** for icons
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express
- **SQLite3** for database
- **bcryptjs** for password hashing
- **jsonwebtoken** for authentication
- **CORS** for cross-origin requests
- **UUID** for unique identifiers

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd banking-management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   # Start the backend server (in one terminal)
   npm run server
   
   # Start the frontend development server (in another terminal)
   npm run dev
   ```

4. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
banking-management/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Layout.tsx      # Main layout with sidebar and header
│   │   ├── Sidebar.tsx     # Navigation sidebar
│   │   └── Header.tsx      # Top header bar
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx # Authentication context
│   ├── pages/              # Page components
│   │   ├── Dashboard.tsx   # Main dashboard
│   │   ├── Login.tsx       # Login page
│   │   ├── Register.tsx    # Registration page
│   │   ├── Accounts.tsx    # Account management
│   │   ├── Transactions.tsx # Transaction history
│   │   ├── Transfer.tsx    # Money transfer
│   │   └── Profile.tsx     # User profile
│   ├── services/           # API services
│   │   └── api.ts         # Axios configuration
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # App entry point
│   └── index.css          # Global styles
├── server/
│   └── index.js           # Express server with all routes
├── package.json           # Dependencies and scripts
├── vite.config.ts         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
└── README.md              # This file
```

## Database Schema

The application uses SQLite3 with the following tables:

### Users
- `id` (TEXT, PRIMARY KEY)
- `email` (TEXT, UNIQUE)
- `password` (TEXT, HASHED)
- `firstName` (TEXT)
- `lastName` (TEXT)
- `role` (TEXT, DEFAULT 'customer')
- `createdAt` (DATETIME)

### Accounts
- `id` (TEXT, PRIMARY KEY)
- `userId` (TEXT, FOREIGN KEY)
- `accountNumber` (TEXT, UNIQUE)
- `type` (TEXT - 'checking' or 'savings')
- `balance` (REAL)
- `currency` (TEXT, DEFAULT 'USD')
- `status` (TEXT, DEFAULT 'active')
- `createdAt` (DATETIME)

### Transactions
- `id` (TEXT, PRIMARY KEY)
- `accountId` (TEXT, FOREIGN KEY)
- `type` (TEXT - 'credit' or 'debit')
- `amount` (REAL)
- `description` (TEXT)
- `reference` (TEXT, UNIQUE)
- `date` (DATETIME)

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password
- `DELETE /api/auth/account` - Delete account

### Accounts
- `GET /api/accounts` - Get user accounts
- `POST /api/accounts` - Create new account

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/recent` - Get recent transactions

### Transfers
- `POST /api/transfers` - Make money transfer

## Default Admin Account

The system creates a default admin account:
- **Email**: admin@bank.com
- **Password**: admin123

## Available Scripts

- `npm run dev` - Start frontend development server
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build
- `npm run server` - Start backend server

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
JWT_SECRET=your-secret-key-here
```

## Features in Detail

### Dashboard
- Overview of total balance across all accounts
- Recent transaction summary
- Quick access to account information
- Visual statistics for income and expenses

### Account Management
- View all accounts with balances
- Create new checking or savings accounts
- Hide/show balance for privacy
- Account status indicators

### Transaction History
- Complete transaction history with search
- Filter by transaction type (credit/debit)
- Export transactions to CSV
- Detailed transaction information

### Money Transfers
- Transfer between your own accounts
- Transfer to external accounts
- Real-time balance preview
- Transaction validation and error handling

### Profile Management
- Update personal information
- Change password securely
- Account deletion (danger zone)
- Form validation and error handling

## Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive form validation
- **SQL Injection Protection**: Parameterized queries
- **CORS Configuration**: Proper cross-origin request handling

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository. 