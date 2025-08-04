import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Send, ArrowRight } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

interface Account {
  id: string
  accountNumber: string
  type: 'savings' | 'checking'
  balance: number
  currency: string
}

interface TransferForm {
  fromAccountId: string
  toAccountNumber: string
  amount: number
  description: string
}

const Transfer = () => {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [transferring, setTransferring] = useState(false)
  const [selectedFromAccount, setSelectedFromAccount] = useState<Account | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransferForm>()

  const fromAccountId = watch('fromAccountId')
  const amount = watch('amount')

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    if (fromAccountId) {
      const account = accounts.find(acc => acc.id === fromAccountId)
      setSelectedFromAccount(account || null)
    }
  }, [fromAccountId, accounts])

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

  const onSubmit = async (data: TransferForm) => {
    setTransferring(true)
    try {
      await api.post('/transfers', data)
      toast.success('Transfer completed successfully')
      reset()
      setSelectedFromAccount(null)
      // Refresh accounts to update balances
      fetchAccounts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Transfer failed')
      console.error('Error making transfer:', error)
    } finally {
      setTransferring(false)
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Transfer Money</h1>
        <p className="text-gray-600">Transfer money between your accounts or to other accounts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transfer Form */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Make a Transfer</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Account
              </label>
              <select
                {...register('fromAccountId', { required: 'Please select a source account' })}
                className="input-field"
              >
                <option value="">Select an account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.type.charAt(0).toUpperCase() + account.type.slice(1)} - {account.accountNumber} (₹{account.balance.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
              {errors.fromAccountId && (
                <p className="mt-1 text-sm text-red-600">{errors.fromAccountId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To Account Number
              </label>
              <input
                {...register('toAccountNumber', {
                  required: 'Account number is required',
                  pattern: {
                    value: /^\d{10,}$/,
                    message: 'Please enter a valid account number (at least 10 digits)',
                  },
                })}
                type="text"
                placeholder="Enter recipient account number"
                className="input-field"
              />
              {errors.toAccountNumber && (
                <p className="mt-1 text-sm text-red-600">{errors.toAccountNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount
              </label>
              <input
                {...register('amount', {
                  required: 'Amount is required',
                  min: { value: 1, message: 'Amount must be at least ₹1' },
                  max: {
                    value: selectedFromAccount?.balance || 0,
                    message: 'Amount cannot exceed account balance',
                  },
                })}
                type="number"
                step="0.01"
                placeholder="Enter amount"
                className="input-field"
              />
              {errors.amount && (
                <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (Optional)
              </label>
              <input
                {...register('description')}
                type="text"
                placeholder="Enter transfer description"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={transferring}
              className="w-full btn-primary flex items-center justify-center"
            >
              {transferring ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Transfer
                </>
              )}
            </button>
          </form>
        </div>

        {/* Transfer Preview */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Transfer Preview</h2>
          {selectedFromAccount && amount ? (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">From</p>
                    <p className="font-medium text-gray-900">
                      {selectedFromAccount.type.charAt(0).toUpperCase() + selectedFromAccount.type.slice(1)} Account
                    </p>
                    <p className="text-sm text-gray-500">{selectedFromAccount.accountNumber}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">To</p>
                    <p className="font-medium text-gray-900">External Account</p>
                    <p className="text-sm text-gray-500">Account Number</p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-blue-600">Transfer Amount:</span>
                  <span className="text-lg font-semibold text-blue-900">
                    ₹{parseFloat(amount as any).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-blue-600">New Balance:</span>
                  <span className="text-sm font-medium text-blue-900">
                    ₹{(selectedFromAccount.balance - parseFloat(amount as any)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Transfer Information
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Transfers are processed immediately</li>
                        <li>Standard transfer fees may apply</li>
                        <li>Please verify account details before confirming</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Send className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No transfer preview</h3>
              <p className="mt-1 text-sm text-gray-500">
                Select an account and enter an amount to see transfer details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Transfer 