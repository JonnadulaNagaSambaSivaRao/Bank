import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import sqlite3 from 'sqlite3'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Middleware
app.use(cors())
app.use(express.json())

// Database setup
const db = new sqlite3.Database('./banking.db')

// Initialize database tables
const initDatabase = () => {
  db.serialize(() => {
         // Users table
     db.run(`
       CREATE TABLE IF NOT EXISTS users (
         id TEXT PRIMARY KEY,
         email TEXT UNIQUE NOT NULL,
         password TEXT NOT NULL,
         firstName TEXT NOT NULL,
         lastName TEXT NOT NULL,
         aadharNumber TEXT UNIQUE,
         age INTEGER,
         gender TEXT CHECK(gender IN ('male', 'female', 'other')),
         phoneNumber TEXT,
         role TEXT DEFAULT 'customer',
         createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
       )
     `)

    // Accounts table
    db.run(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        accountNumber TEXT UNIQUE NOT NULL,
        type TEXT NOT NULL,
        balance REAL DEFAULT 0,
        currency TEXT DEFAULT 'INR',
        status TEXT DEFAULT 'active',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users (id)
      )
    `)

    // Transactions table
    db.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        accountId TEXT NOT NULL,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        reference TEXT UNIQUE NOT NULL,
        date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (accountId) REFERENCES accounts (id)
      )
    `)

    // Create admin user if not exists
    db.get("SELECT * FROM users WHERE email = 'admin@bank.com'", (err, row) => {
      if (!row) {
        const hashedPassword = bcrypt.hashSync('admin123', 10)
        db.run(
          'INSERT INTO users (id, email, password, firstName, lastName, role) VALUES (?, ?, ?, ?, ?, ?)',
          [uuidv4(), 'admin@bank.com', hashedPassword, 'Admin', 'User', 'admin']
        )
      }
    })
  })
}

initDatabase()

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access token required' })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' })
    }
    req.user = user
    next()
  })
}

// Generate account number
const generateAccountNumber = () => {
  return Math.floor(1000000000 + Math.random() * 9000000000).toString()
}

// Routes

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, aadharNumber, age, gender, phoneNumber } = req.body

    // Check if user already exists
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' })
      }
      if (row) {
        return res.status(400).json({ message: 'User already exists' })
      }

      // Check if Aadhar number already exists
      if (aadharNumber) {
        db.get('SELECT * FROM users WHERE aadharNumber = ?', [aadharNumber], async (err, aadharRow) => {
          if (err) {
            return res.status(500).json({ message: 'Database error' })
          }
          if (aadharRow) {
            return res.status(400).json({ message: 'Aadhar number already registered' })
          }
        })
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10)
      const userId = uuidv4()

             // Create user
       db.run(
         'INSERT INTO users (id, email, password, firstName, lastName, aadharNumber, age, gender, phoneNumber) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
         [userId, email, hashedPassword, firstName, lastName, aadharNumber, age, gender, phoneNumber],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Error creating user' })
          }

          // Create default checking account
          const accountId = uuidv4()
          const accountNumber = generateAccountNumber()
          
          db.run(
            'INSERT INTO accounts (id, userId, accountNumber, type, balance) VALUES (?, ?, ?, ?, ?)',
            [accountId, userId, accountNumber, 'checking', 1000],
            function(err) {
              if (err) {
                return res.status(500).json({ message: 'Error creating account' })
              }

              // Generate token
              const token = jwt.sign(
                { id: userId, email, firstName, lastName, role: 'customer' },
                JWT_SECRET,
                { expiresIn: '24h' }
              )

              res.json({
                token,
                user: { id: userId, email, firstName, lastName, role: 'customer' }
              })
            }
          )
        }
      )
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' })
      }
      if (!row) {
        return res.status(400).json({ message: 'Invalid credentials' })
      }

      const isValidPassword = await bcrypt.compare(password, row.password)
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Invalid credentials' })
      }

      const token = jwt.sign(
        { id: row.id, email: row.email, firstName: row.firstName, lastName: row.lastName, role: row.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      )

      res.json({
        token,
        user: { id: row.id, email: row.email, firstName: row.firstName, lastName: row.lastName, role: row.role }
      })
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const userId = req.user.id
  
  db.get('SELECT id, email, firstName, lastName, aadharNumber, age, gender, phoneNumber, role FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json({ user: user })
  })
})

app.put('/api/auth/profile', authenticateToken, (req, res) => {
  const { firstName, lastName, email, aadharNumber, age, gender, phoneNumber } = req.body
  const userId = req.user.id

  db.run(
    'UPDATE users SET firstName = ?, lastName = ?, email = ?, aadharNumber = ?, age = ?, gender = ?, phoneNumber = ? WHERE id = ?',
    [firstName, lastName, email, aadharNumber, age, gender, phoneNumber, userId],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error updating profile' })
      }
      
      // Return updated user data
      db.get('SELECT id, email, firstName, lastName, aadharNumber, age, gender, phoneNumber, role FROM users WHERE id = ?', [userId], (err, user) => {
        if (err) {
          return res.status(500).json({ message: 'Error fetching updated user data' })
        }
        res.json({ 
          message: 'Profile updated successfully',
          user: user
        })
      })
    }
  )
})

app.put('/api/auth/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    const userId = req.user.id

    // Verify current password
    db.get('SELECT password FROM users WHERE id = ?', [userId], async (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' })
      }

      const isValidPassword = await bcrypt.compare(currentPassword, row.password)
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Current password is incorrect' })
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10)

      db.run(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, userId],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Error updating password' })
          }
          res.json({ message: 'Password updated successfully' })
        }
      )
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.delete('/api/auth/account', authenticateToken, (req, res) => {
  const userId = req.user.id

  db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Error deleting account' })
    }
    res.json({ message: 'Account deleted successfully' })
  })
})

// Account routes
app.get('/api/accounts', authenticateToken, (req, res) => {
  const userId = req.user.id

  db.all('SELECT * FROM accounts WHERE userId = ?', [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }
    res.json(rows)
  })
})

app.post('/api/accounts', authenticateToken, (req, res) => {
  const { type } = req.body
  const userId = req.user.id
  const accountId = uuidv4()
  const accountNumber = generateAccountNumber()

  db.run(
    'INSERT INTO accounts (id, userId, accountNumber, type, balance) VALUES (?, ?, ?, ?, ?)',
    [accountId, userId, accountNumber, type, 0],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error creating account' })
      }

      db.get('SELECT * FROM accounts WHERE id = ?', [accountId], (err, row) => {
        if (err) {
          return res.status(500).json({ message: 'Database error' })
        }
        res.json(row)
      })
    }
  )
})

// Transaction routes
app.get('/api/transactions', authenticateToken, (req, res) => {
  const userId = req.user.id

  db.all(`
    SELECT t.*, a.accountNumber 
    FROM transactions t 
    JOIN accounts a ON t.accountId = a.id 
    WHERE a.userId = ? 
    ORDER BY t.date DESC
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }
    res.json(rows)
  })
})

app.get('/api/transactions/recent', authenticateToken, (req, res) => {
  const userId = req.user.id

  db.all(`
    SELECT t.*, a.accountNumber 
    FROM transactions t 
    JOIN accounts a ON t.accountId = a.id 
    WHERE a.userId = ? 
    ORDER BY t.date DESC 
    LIMIT 10
  `, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }
    res.json(rows)
  })
})

// Transfer routes
app.post('/api/transfers', authenticateToken, (req, res) => {
  const { fromAccountId, toAccountNumber, amount, description } = req.body
  const userId = req.user.id

  // Verify account ownership
  db.get('SELECT * FROM accounts WHERE id = ? AND userId = ?', [fromAccountId, userId], (err, fromAccount) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' })
    }
    if (!fromAccount) {
      return res.status(400).json({ message: 'Account not found' })
    }
    if (fromAccount.balance < amount) {
      return res.status(400).json({ message: 'Insufficient funds' })
    }

    // Find destination account
    db.get('SELECT * FROM accounts WHERE accountNumber = ?', [toAccountNumber], (err, toAccount) => {
      if (err) {
        return res.status(500).json({ message: 'Database error' })
      }
      if (!toAccount) {
        return res.status(400).json({ message: 'Destination account not found' })
      }

      // Start transaction
      db.serialize(() => {
        db.run('BEGIN TRANSACTION')

        // Update source account balance
        db.run(
          'UPDATE accounts SET balance = balance - ? WHERE id = ?',
          [amount, fromAccountId],
          function(err) {
            if (err) {
              db.run('ROLLBACK')
              return res.status(500).json({ message: 'Transfer failed' })
            }

            // Update destination account balance
            db.run(
              'UPDATE accounts SET balance = balance + ? WHERE id = ?',
              [amount, toAccount.id],
              function(err) {
                if (err) {
                  db.run('ROLLBACK')
                  return res.status(500).json({ message: 'Transfer failed' })
                }

                // Create debit transaction
                const debitId = uuidv4()
                const debitRef = `TXN-${Date.now()}-DEBIT`
                db.run(
                  'INSERT INTO transactions (id, accountId, type, amount, description, reference) VALUES (?, ?, ?, ?, ?, ?)',
                  [debitId, fromAccountId, 'debit', amount, description || 'Transfer to ' + toAccountNumber, debitRef],
                  function(err) {
                    if (err) {
                      db.run('ROLLBACK')
                      return res.status(500).json({ message: 'Transfer failed' })
                    }

                    // Create credit transaction
                    const creditId = uuidv4()
                    const creditRef = `TXN-${Date.now()}-CREDIT`
                    db.run(
                      'INSERT INTO transactions (id, accountId, type, amount, description, reference) VALUES (?, ?, ?, ?, ?, ?)',
                      [creditId, toAccount.id, 'credit', amount, description || 'Transfer from ' + fromAccount.accountNumber, creditRef],
                      function(err) {
                        if (err) {
                          db.run('ROLLBACK')
                          return res.status(500).json({ message: 'Transfer failed' })
                        }

                        db.run('COMMIT')
                        res.json({ message: 'Transfer completed successfully' })
                      }
                    )
                  }
                )
              }
            )
          }
        )
      })
    })
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
}) 