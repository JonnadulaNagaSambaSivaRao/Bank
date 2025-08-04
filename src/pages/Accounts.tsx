import { useState, useEffect } from 'react'
import { Plus, Eye, EyeOff } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

interface Account {
  id: string
  accountNumber: string
  type: 'savings' | 'checking'
  balance: number
  currency: string
  status: 'active' | 'inactive'
  createdAt: string
}

const Accounts = () => {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [showBalances, setShowBalances] = useState(true)

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts')
      setAccounts(response.data)
    } catch (error) {
      toast.error('Failed to fetch accounts')
      console.error('Error fetching accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  const createAccount = async (type: 'savings' | 'checking') => {
    try {
      const response = await api.post('/accounts', { type })
      setAccounts([...accounts, response.data])
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} account created successfully`)
    } catch (error) {
      toast.error('Failed to create account')
      console.error('Error creating account:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Accounts</h1>
          <p className="text-gray-600">Manage your bank accounts</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowBalances(!showBalances)}
            className="btn-secondary flex items-center"
          >
            {showBalances ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {showBalances ? 'Hide' : 'Show'} Balances
          </button>
          <div className="relative">
            <button className="btn-primary flex items-center">
              <Plus className="h-4 w-4 mr-2" />
              New Account
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
              <div className="py-1">
                <button
                  onClick={() => createAccount('checking')}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Checking Account
                </button>
                <button
                  onClick={() => createAccount('savings')}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Savings Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => (
          <div key={account.id} className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {account.type.charAt(0).toUpperCase() + account.type.slice(1)} Account
                </h3>
                <p className="text-sm text-gray-500">{account.accountNumber}</p>
              </div>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  account.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {account.status}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Balance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {showBalances ? `₹${account.balance.toLocaleString('en-IN')}` : '••••••'}
                </p>
                <p className="text-sm text-gray-500">INR</p>
              </div>

              <div className="pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Created: {new Date(account.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No accounts</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first account.
          </p>
        </div>
      )}
    </div>
  )
}

export default Accounts 