
import React, { useState } from 'react';
import { CategoryBudget, Expense, Transaction, UserSettings } from '../types';

interface BudgetManagerProps {
  budgets: CategoryBudget[];
  expenses: Expense[];
  transactions: Transaction[];
  onSaveBudget: (b: CategoryBudget) => void;
  settings: UserSettings;
}

const BudgetManager: React.FC<BudgetManagerProps> = ({ budgets, expenses, transactions, onSaveBudget, settings }) => {
  const [selectedCat, setSelectedCat] = useState('Food');
  const [limit, setLimit] = useState(0);

  const formatCurrency = (amount: number) => {
    return settings.currencyPosition === 'prefix' 
      ? `${settings.currencySymbol}${amount.toLocaleString()}`
      : `${amount.toLocaleString()} ${settings.currencySymbol}`;
  };

  const categories = ['Food', 'Rent', 'Utilities', 'Entertainment', 'Transport', 'Health', 'Shopping', 'General'];

  const handleAdd = () => {
    onSaveBudget({ category: selectedCat, limit });
    setLimit(0);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Set Category Budget</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select 
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
          >
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
          <input 
            type="number"
            value={limit || ''}
            onChange={(e) => setLimit(Number(e.target.value))}
            placeholder="Limit Amount"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
          />
          <button 
            onClick={handleAdd}
            className="bg-indigo-600 text-white rounded-xl px-6 py-3 font-semibold hover:bg-indigo-700 transition-colors"
          >
            Set Budget
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {budgets.length === 0 && (
          <p className="text-center text-slate-400 py-12">No budgets set. Use the form above to add limits to categories.</p>
        )}
        {budgets.map(b => {
          const spent = transactions
            .filter(t => expenses.find(e => e.id === t.expenseId)?.category === b.category)
            .reduce((acc, curr) => acc + curr.amount, 0);
          const percent = Math.min((spent / b.limit) * 100, 100);
          
          return (
            <div key={b.category} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">{b.category}</h4>
                  <p className="text-xs text-slate-400">Total Spent: {formatCurrency(spent)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{formatCurrency(b.limit)}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Monthly Limit</p>
                </div>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${spent > b.limit ? 'bg-rose-500' : spent > b.limit * 0.8 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${percent}%` }}
                />
              </div>
              {spent > b.limit && (
                <p className="text-[10px] text-rose-500 mt-2 font-medium">Over budget by {formatCurrency(spent - b.limit)}!</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetManager;
