
import React, { useState } from 'react';
import { Transaction, PaymentMethod } from '../types';

interface TransactionFormProps {
  expenseId: string;
  onClose: () => void;
  onSave: (tx: Transaction) => void;
  initialData?: Transaction;
  defaultAmount?: number;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ 
  expenseId, 
  onClose, 
  onSave, 
  initialData,
  defaultAmount = 0 
}) => {
  const [formData, setFormData] = useState<Partial<Transaction>>(initialData || {
    amount: defaultAmount,
    date: new Date().toISOString().split('T')[0],
    method: PaymentMethod.CASH,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tx: Transaction = {
      id: initialData?.id || `tx-${Date.now()}`,
      expenseId,
      amount: Number(formData.amount) || 0,
      date: formData.date || new Date().toISOString().split('T')[0],
      method: formData.method || PaymentMethod.CASH,
      notes: formData.notes,
      receipt: formData.receipt
    };
    onSave(tx);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 dark:text-slate-100">
            {initialData ? 'Edit Transaction' : 'New Transaction'}
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Amount</label>
              <input 
                required
                type="number"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date</label>
              <input 
                required
                type="date"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {[PaymentMethod.CASH, PaymentMethod.ONLINE, PaymentMethod.CREDIT].map(method => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setFormData({...formData, method})}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                    formData.method === method 
                      ? 'bg-indigo-600 border-indigo-600 text-white' 
                      : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Notes / Details</label>
            <textarea 
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white h-24 resize-none"
              placeholder="What was this for?"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all active:scale-95"
          >
            {initialData ? 'Update' : 'Add to Ledger'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
