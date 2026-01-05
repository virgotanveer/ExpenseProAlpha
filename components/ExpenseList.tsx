import React, { useState, useMemo } from 'https://esm.sh/react@19.2.3';
import { Expense, Transaction, UserSettings, PaymentMethod, ExpenseType, Frequency } from '../types';
import TransactionForm from './TransactionForm';
import { jsPDF } from 'https://esm.sh/jspdf@2.5.1';

interface ExpenseListProps {
  expenses: Expense[];
  transactions: Transaction[];
  settings: UserSettings;
  onEdit: (exp: Expense) => void;
  onDelete: (id: string) => void;
  onSaveTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ 
  expenses, 
  transactions, 
  settings, 
  onEdit, 
  onDelete,
  onSaveTransaction,
  onDeleteTransaction
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExpenseId, setSelectedExpenseId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [showTxForm, setShowTxForm] = useState(false);
  
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    const absAmount = Math.abs(amount);
    const formatted = settings.currencyPosition === 'prefix' 
      ? `${settings.currencySymbol}${absAmount.toLocaleString()}`
      : `${absAmount.toLocaleString()} ${settings.currencySymbol}`;
    return amount < 0 ? `-${formatted}` : formatted;
  };

  const getPeriodsPassed = (start: string, frequency: Frequency) => {
    const startDate = new Date(start);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    if (frequency === Frequency.NONE) return 1;

    const diffTime = today.getTime() - startDate.getTime();
    if (diffTime < 0) return 1;

    if (frequency === Frequency.DAILY) {
      return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
    if (frequency === Frequency.WEEKLY) {
      return Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7)) + 1;
    }
    if (frequency === Frequency.MONTHLY) {
      const months = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());
      return Math.max(1, months + 1);
    }
    return 1;
  };

  const calculateExpenseStats = (exp: Expense) => {
    const periods = getPeriodsPassed(exp.createdAt, exp.frequency);
    const lifetimeRequired = (exp.baseAmount * periods) + (exp.openingBalance || 0);
    const lifetimePaid = transactions
      .filter(t => t.expenseId === exp.id)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = lifetimeRequired - lifetimePaid;
    return { lifetimeRequired, lifetimePaid, balance, periods };
  };

  const filteredExpenses = expenses.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getLedger = (expenseId: string) => {
    return transactions
      .filter(t => t.expenseId === expenseId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const exportToPDF = (expense: Expense) => {
    const doc = new jsPDF();
    const ledger = getLedger(expense.id);
    const stats = calculateExpenseStats(expense);

    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229);
    doc.text('XpensePro Financial Statement', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Expense Name: ${expense.name}`, 14, 40);
    doc.text(`Type: ${expense.type} | Frequency: ${expense.frequency}`, 14, 46);
    doc.text(`Cycles Passed: ${stats.periods}`, 14, 52);
    doc.text(`Total Lifetime Due: ${formatCurrency(stats.lifetimeRequired)}`, 14, 58);
    doc.text(`Total Lifetime Paid: ${formatCurrency(stats.lifetimePaid)}`, 14, 64);
    
    const balColor = stats.balance > 0 ? [220, 38, 38] : [16, 185, 129];
    doc.setTextColor(balColor[0], balColor[1], balColor[2]);
    doc.setFont(undefined, 'bold');
    doc.text(`Current Carry Forward Balance: ${formatCurrency(stats.balance)} ${stats.balance > 0 ? '(Due)' : '(Credit)'}`, 14, 72);
    
    doc.setDrawColor(200);
    doc.line(14, 76, 196, 76);
    
    let y = 86;
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text('Date', 14, y);
    doc.text('Method', 50, y);
    doc.text('Notes', 85, y);
    doc.text('Amount', 170, y, { align: 'right' });
    
    y += 4;
    doc.line(14, y, 196, y);
    y += 8;

    doc.setFont(undefined, 'normal');
    ledger.forEach((tx) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(tx.date, 14, y);
      doc.text(tx.method, 50, y);
      doc.text(tx.notes?.substring(0, 35) || '-', 85, y);
      doc.text(formatCurrency(tx.amount), 170, y, { align: 'right' });
      y += 8;
    });

    doc.save(`${expense.name.replace(/\s+/g, '_')}_statement.pdf`);
  };

  const handleDeleteExpenseClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirmDeleteId === id) {
      onDelete(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  const handleDeleteTxClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirmDeleteTxId === id) {
      onDeleteTransaction(id);
      setConfirmDeleteTxId(null);
    } else {
      setConfirmDeleteTxId(id);
      setTimeout(() => setConfirmDeleteTxId(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <input 
          type="text" 
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-11 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white shadow-sm"
        />
        <svg className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      <div className="space-y-4">
        {filteredExpenses.map(exp => {
          const stats = calculateExpenseStats(exp);
          const isFixed = exp.type === ExpenseType.FIXED;

          return (
            <div key={exp.id} className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border transition-all hover:shadow-md overflow-hidden ${selectedExpenseId === exp.id ? 'ring-2 ring-indigo-500 border-transparent' : 'border-slate-100 dark:border-slate-700'}`}>
              <div 
                className="p-5 flex items-center justify-between cursor-pointer"
                onClick={() => {
                  setSelectedExpenseId(selectedExpenseId === exp.id ? null : exp.id);
                  setConfirmDeleteId(null);
                  setConfirmDeleteTxId(null);
                }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center ${
                    stats.balance > 0 
                      ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400' 
                      : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    <span className="text-lg font-black">{exp.name.charAt(0)}</span>
                    <span className="text-[8px] font-bold uppercase">{exp.frequency.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{exp.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                      {exp.type} • {formatCurrency(exp.baseAmount)}/{exp.frequency}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-black ${stats.balance > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {formatCurrency(stats.balance)}
                  </p>
                  <p className="text-[9px] font-black uppercase text-slate-400">
                    {stats.balance > 0 ? 'Due Balance' : 'Paid Ahead (Credit)'}
                  </p>
                </div>
              </div>

              {selectedExpenseId === exp.id && (
                <div className="border-t border-slate-100 dark:border-slate-700 p-6 bg-slate-50/50 dark:bg-slate-900/40 animate-in slide-in-from-top-2 duration-200">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Total Lifetime Due</p>
                      <p className="text-sm font-black text-slate-700 dark:text-slate-200">{formatCurrency(stats.lifetimeRequired)}</p>
                      <p className="text-[8px] text-slate-400 mt-1">Calculated for {stats.periods} cycles</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Total Lifetime Paid</p>
                      <p className="text-sm font-black text-slate-700 dark:text-slate-200">{formatCurrency(stats.lifetimePaid)}</p>
                      <p className="text-[8px] text-slate-400 mt-1">From {getLedger(exp.id).length} transactions</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Transaction Ledger</h5>
                    <div className="flex space-x-2">
                      <button onClick={(e) => { e.stopPropagation(); exportToPDF(exp); }} className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg shadow-sm border border-slate-200 dark:border-slate-600">
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); onEdit(exp); }} className="p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-700 rounded-lg shadow-sm border border-slate-200 dark:border-slate-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setEditingTx(null); setShowTxForm(true); }} className="px-3 py-1.5 bg-indigo-600 text-white text-[10px] font-black rounded-lg shadow-lg active:scale-95">
                        ADD ENTRY
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {getLedger(exp.id).length === 0 && <p className="text-center text-xs text-slate-400 py-4 italic">No transactions recorded yet.</p>}
                    {getLedger(exp.id).map(tx => (
                      <div 
                        key={tx.id} 
                        onClick={(e) => { e.stopPropagation(); setEditingTx(tx); setShowTxForm(true); }}
                        className="flex justify-between items-center p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm cursor-pointer hover:border-indigo-400 group transition-colors"
                      >
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{tx.notes || 'No description'}</p>
                          <p className="text-[9px] text-slate-400 font-bold">{tx.date} • {tx.method}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{formatCurrency(tx.amount)}</span>
                          <button 
                            type="button"
                            onClick={(e) => handleDeleteTxClick(e, tx.id)} 
                            className={`p-1.5 rounded-lg transition-all ${confirmDeleteTxId === tx.id ? 'bg-rose-500 text-white' : 'text-rose-400 opacity-0 group-hover:opacity-100'}`}
                          >
                             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    type="button"
                    onClick={(e) => handleDeleteExpenseClick(e, exp.id)}
                    className={`mt-6 w-full py-2.5 border text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${
                      confirmDeleteId === exp.id 
                      ? 'bg-rose-600 border-rose-600 text-white' 
                      : 'border-rose-100 dark:border-rose-900/30 text-rose-400 hover:bg-rose-50'
                    }`}
                  >
                    {confirmDeleteId === exp.id ? 'Tap again to CONFIRM DELETE' : 'Delete Entire Plan'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showTxForm && selectedExpenseId && (
        <TransactionForm 
          expenseId={selectedExpenseId}
          onClose={() => { setShowTxForm(false); setEditingTx(null); }}
          onSave={onSaveTransaction}
          initialData={editingTx || undefined}
          defaultAmount={expenses.find(e => e.id === selectedExpenseId)?.baseAmount}
        />
      )}
    </div>
  );
};

export default ExpenseList;