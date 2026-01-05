import React, { useState, useEffect } from 'react';
import { Expense, Frequency, PaymentMethod, ExpenseType } from '../types';

interface ExpenseFormProps {
  onClose: () => void;
  onSave: (exp: Expense) => void;
  initialData?: Expense;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<Expense>>({
    name: '',
    baseAmount: 0,
    openingBalance: 0,
    type: ExpenseType.FIXED,
    category: 'General',
    frequency: Frequency.MONTHLY,
    paymentMethod: PaymentMethod.CASH,
    notes: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        baseAmount: Number(initialData.baseAmount) || 0,
        openingBalance: Number(initialData.openingBalance) || 0,
        type: initialData.type || ExpenseType.FIXED,
        frequency: initialData.frequency || Frequency.MONTHLY,
        name: initialData.name || '',
      });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newExp: Expense = {
      id: initialData?.id || `exp-${Date.now()}`,
      name: formData.name || 'Unnamed',
      baseAmount: Number(formData.baseAmount) || 0,
      openingBalance: Number(formData.openingBalance) || 0,
      type: formData.type || ExpenseType.FIXED,
      category: formData.category || 'General',
      frequency: formData.frequency || Frequency.NONE,
      dueDate: formData.dueDate,
      paymentMethod: formData.paymentMethod || PaymentMethod.CASH,
      notes: formData.notes || '',
      createdAt: initialData?.createdAt || new Date().toISOString(),
      lastGeneratedDate: initialData?.lastGeneratedDate
    };
    onSave(newExp);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-t-3xl md:rounded-3xl shadow-2xl animate-in slide-in-from-bottom-full duration-300 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-indigo-50/50 dark:bg-slate-700/50">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{initialData ? 'Edit Plan' : 'New Monthly Plan'}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto no-scrollbar">
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData({...formData, type: ExpenseType.FIXED})}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formData.type === ExpenseType.FIXED ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}
            >
              Fixed (Bills)
            </button>
            <button
              type="button"
              onClick={() => setFormData({...formData, type: ExpenseType.BUDGETED})}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formData.type === ExpenseType.BUDGETED ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}
            >
              Budgeted (Savings)
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              placeholder={formData.type === ExpenseType.FIXED ? "e.g. Electricity Bill" : "e.g. Grocery Shop"}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                {formData.type === ExpenseType.FIXED ? 'Basic Amount' : 'Budget Target'}
              </label>
              <input 
                required
                type="number" 
                value={formData.baseAmount || ''}
                onChange={e => setFormData({...formData, baseAmount: Number(e.target.value)})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Previous Balance / Credit</label>
              <input 
                type="number" 
                value={formData.openingBalance || ''}
                onChange={e => setFormData({...formData, openingBalance: Number(e.target.value)})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                placeholder="Existing debt..."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Frequency</label>
              <select 
                value={formData.frequency}
                onChange={e => setFormData({...formData, frequency: e.target.value as Frequency})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white appearance-none"
              >
                <option value={Frequency.MONTHLY}>Monthly</option>
                <option value={Frequency.WEEKLY}>Weekly</option>
                <option value={Frequency.DAILY}>Daily</option>
                <option value={Frequency.NONE}>Once</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Due Date</label>
              <input 
                type="date" 
                value={formData.dueDate || ''}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Notes</label>
            <textarea 
              value={formData.notes || ''}
              onChange={e => setFormData({...formData, notes: e.target.value})}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white h-20 resize-none"
              placeholder="Notes for your records..."
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95"
          >
            {initialData ? 'Update Plan' : 'Add to Plans'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;