import React, { useMemo } from 'https://esm.sh/react@19.2.3';
import { Expense, Transaction, UserSettings, Todo, ExpenseType, Frequency } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip, 
  CartesianGrid 
} from 'https://esm.sh/recharts@3.6.0';

interface DashboardProps {
  expenses: Expense[];
  transactions: Transaction[];
  settings: UserSettings;
  todos: Todo[];
  onNavigate?: (tab?: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses = [], transactions = [], settings, todos = [], onNavigate }) => {
  const formatCurrency = (amount: number) => {
    return settings.currencyPosition === 'prefix' 
      ? `${settings.currencySymbol}${amount.toLocaleString()}`
      : `${amount.toLocaleString()} ${settings.currencySymbol}`;
  };

  const getPeriodsPassed = (start: string, frequency: Frequency) => {
    if (!start) return 1;
    const startDate = new Date(start);
    if (isNaN(startDate.getTime())) return 1;
    
    const today = new Date();
    today.setHours(23, 59, 59, 999);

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

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const monthTransactions = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [transactions, currentMonth, currentYear]);

  const stats = useMemo(() => {
    let totalBudgetTargets = 0;
    let totalBudgetSpent = 0;
    let totalFixedRequired = 0;
    let totalFixedPaid = 0;
    let totalLifetimeBalance = 0;

    if (Array.isArray(expenses)) {
      expenses.forEach(exp => {
        const periods = getPeriodsPassed(exp.createdAt, exp.frequency);
        const lifetimeRequired = (Number(exp.baseAmount) * periods) + (Number(exp.openingBalance) || 0);
        const lifetimePaid = transactions
          .filter(t => t.expenseId === exp.id)
          .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        
        const balance = lifetimeRequired - lifetimePaid;
        totalLifetimeBalance += balance;

        if (exp.type === ExpenseType.BUDGETED) {
          totalBudgetTargets += Number(exp.baseAmount) || 0;
          totalBudgetSpent += monthTransactions
            .filter(t => t.expenseId === exp.id)
            .reduce((a, c) => a + (Number(c.amount) || 0), 0);
        } else {
          totalFixedRequired += Number(exp.baseAmount) || 0;
          totalFixedPaid += monthTransactions
            .filter(t => t.expenseId === exp.id)
            .reduce((a, c) => a + (Number(c.amount) || 0), 0);
        }
      });
    }

    return { 
      savings: Math.max(0, totalBudgetTargets - totalBudgetSpent), 
      totalBudgetSpent, 
      totalBudgetTargets, 
      totalFixedPaid, 
      totalFixedRequired,
      totalLifetimeBalance
    };
  }, [expenses, transactions, monthTransactions]);

  const upcomingDues = useMemo(() => {
    if (!Array.isArray(expenses)) return [];
    return expenses
      .map(exp => {
        const periods = getPeriodsPassed(exp.createdAt, exp.frequency);
        const lifetimeRequired = (Number(exp.baseAmount) * periods) + (Number(exp.openingBalance) || 0);
        const lifetimePaid = transactions
          .filter(t => t.expenseId === exp.id)
          .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const balance = lifetimeRequired - lifetimePaid;
        return { ...exp, balance };
      })
      .filter(exp => exp.balance > 0 && exp.dueDate && exp.dueDate.trim() !== '')
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);
  }, [expenses, transactions]);

  const totalMonthly = monthTransactions.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const dailyData = useMemo(() => {
    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      amount: 0
    }));
    monthTransactions.forEach(t => {
      const day = new Date(t.date).getDate();
      if (day <= daysInMonth) {
        data[day - 1].amount += (Number(t.amount) || 0);
      }
    });
    return data;
  }, [monthTransactions, daysInMonth]);

  const purchaseStats = useMemo(() => {
    const list = Array.isArray(todos) ? todos : [];
    const total = list.reduce((acc, t) => acc + (Number(t.estimatedPrice) || 0), 0);
    const pending = list.filter(t => !t.completed).reduce((acc, t) => acc + (Number(t.estimatedPrice) || 0), 0);
    const completed = total - pending;
    return [
      { name: 'Purchased', value: completed, color: '#10b981' },
      { name: 'Pending', value: pending, color: '#f59e0b' }
    ];
  }, [todos]);

  if (expenses.length === 0 && todos.length === 0 && transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-6 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/40 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
          <svg className="w-10 h-10 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2">Ready to Budget?</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-8 leading-relaxed text-sm">
          XpensePro stores data <strong>only on this browser</strong> for maximum privacy.
        </p>
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 p-5 rounded-2xl mb-8 max-w-md text-left">
          <p className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-400 mb-2 tracking-widest">⚠️ Sync Important Note</p>
          <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed mb-3">
            Your data does <strong>not</strong> follow your Google account automatically. This is a local-first vault.
          </p>
          <button 
            onClick={() => onNavigate?.('settings')}
            className="text-[10px] font-black uppercase bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-3 py-1.5 rounded-lg"
          >
            How to transfer data?
          </button>
        </div>
        <button 
          onClick={() => onNavigate?.('expenses')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-2xl shadow-xl transition-all active:scale-95"
        >
          Get Started
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest">Overall Outstanding</p>
            <h2 className="text-4xl font-black mt-1">{formatCurrency(stats.totalLifetimeBalance)}</h2>
            <div className="mt-4 flex gap-4">
              <div>
                <p className="text-[10px] text-indigo-200 uppercase font-bold">Monthly Spending</p>
                <p className="text-sm font-bold">{formatCurrency(totalMonthly)}</p>
              </div>
              <div className="border-l border-indigo-500/30 pl-4">
                <p className="text-[10px] text-indigo-200 uppercase font-bold">Planned Savings</p>
                <p className="text-sm font-bold">{formatCurrency(stats.savings)}</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10" />
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
          <div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Upcoming Purchases</p>
            <h2 className="text-4xl font-black mt-1 text-amber-500">
              {formatCurrency(todos.filter(t => !t.completed).reduce((a,c) => a+(Number(c.estimatedPrice) || 0), 0))}
            </h2>
            <p className="text-[10px] text-slate-400 mt-2 font-medium">Estimated cost for {todos.filter(t => !t.completed).length} pending items</p>
          </div>
          <div className="mt-4 w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-500 transition-all duration-1000" 
              style={{ width: `${todos.length > 0 ? (todos.filter(t => t.completed).length / todos.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 text-sm uppercase tracking-wider">Daily Spending</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.2} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <YAxis hide />
                <Tooltip 
                  cursor={{fill: 'rgba(99, 102, 241, 0.05)'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(value: number) => [formatCurrency(value), '']}
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 text-sm uppercase tracking-wider">Purchase Overview</h3>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={purchaseStats} 
                  dataKey="value" 
                  innerRadius={60} 
                  outerRadius={80} 
                  paddingAngle={5}
                >
                  {purchaseStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-700 dark:text-slate-200">
                {todos.length}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Items</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider">Upcoming Dues</h3>
          <button 
            onClick={() => onNavigate?.('expenses')}
            className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:underline"
          >
            See All
          </button>
        </div>
        
        <div className="space-y-4">
          {upcomingDues.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-6 italic">No upcoming dues with dates found.</p>
          ) : (
            upcomingDues.map(due => (
              <div 
                key={due.id} 
                onClick={() => onNavigate?.('expenses')}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900/30 cursor-pointer transition-all"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 flex flex-col items-center justify-center">
                    <span className="text-sm font-black">{due.name ? due.name.charAt(0) : '?'}</span>
                    <span className="text-[7px] font-black uppercase">{due.frequency ? due.frequency.charAt(0) : 'N'}</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{due.name || 'Unnamed'}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">Due: {due.dueDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-rose-500">{formatCurrency(due.balance)}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase">Pending</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;