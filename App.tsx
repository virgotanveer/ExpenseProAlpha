import React, { useState, useEffect, useCallback } from 'https://esm.sh/react@19.2.3';
import { UserSettings, Expense, Transaction, Todo, Frequency } from './types';
import { getAllData, saveData, deleteData, initDB } from './db';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import TodoManager from './components/TodoManager';
import Settings from './components/Settings';
import ExpenseForm from './components/ExpenseForm';

const App: React.FC = () => {
  const [isInitialised, setIsInitialised] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>({
    currencySymbol: 'Rs ',
    currencyPosition: 'prefix',
    theme: 'dark',
    userName: 'User'
  });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'expenses' | 'todos' | 'settings'>('dashboard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();

  useEffect(() => {
    const loadAll = async () => {
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Database connection timed out")), 5000)
      );

      try {
        await Promise.race([loadAllData(), timeoutPromise]);
        setIsInitialised(true);
      } catch (err: any) {
        console.error("App Initialization Failed:", err);
        setDbError(err.message || "Failed to connect to local storage.");
        setIsInitialised(true);
      }
    };

    const loadAllData = async () => {
      const storedSettings = await getAllData<UserSettings>('settings');
      if (storedSettings.length > 0) setSettings(storedSettings[0]);
      
      const storedExpenses = await getAllData<Expense>('expenses');
      setExpenses(Array.isArray(storedExpenses) ? storedExpenses : []);
      
      const storedTransactions = await getAllData<Transaction>('transactions');
      setTransactions(Array.isArray(storedTransactions) ? storedTransactions : []);

      const storedTodos = await getAllData<Todo>('todos');
      setTodos(Array.isArray(storedTodos) ? storedTodos : []);
    };

    loadAll();
  }, []);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleSaveExpense = async (exp: Expense) => {
    await saveData('expenses', exp);
    setExpenses(prev => {
      const idx = prev.findIndex(e => e.id === exp.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = exp;
        return next;
      }
      return [...prev, exp];
    });
    setShowAddForm(false);
    setEditingExpense(undefined);
  };

  const handleUpdateSettings = async (newSettings: UserSettings) => {
    const settingsWithId = { ...newSettings, id: 'main' };
    await saveData('settings', settingsWithId);
    setSettings(newSettings);
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const relatedTxs = transactions.filter(t => t.expenseId === id);
      const db = await initDB();
      const tx = db.transaction(['transactions', 'expenses'], 'readwrite');
      
      const txStore = tx.objectStore('transactions');
      relatedTxs.forEach(t => txStore.delete(t.id));
      
      const expStore = tx.objectStore('expenses');
      expStore.delete(id);
      
      return new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => {
          setExpenses(prev => prev.filter(e => e.id !== id));
          setTransactions(prev => prev.filter(t => t.expenseId !== id));
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleSaveTransaction = async (tx: Transaction) => {
    try {
      await saveData('transactions', tx);
      setTransactions(prev => {
        const idx = prev.findIndex(t => t.id === tx.id);
        if (idx > -1) {
          const next = [...prev];
          next[idx] = tx;
          return next;
        }
        return [...prev, tx];
      });
    } catch (err) {
      console.error("Failed to save transaction", err);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await deleteData('transactions', id);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Failed to delete transaction", err);
    }
  };

  const handleSaveTodo = async (todo: Todo) => {
    await saveData('todos', todo);
    setTodos(prev => {
      const idx = prev.findIndex(t => t.id === todo.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = todo;
        return next;
      }
      return [...prev, todo];
    });
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteData('todos', id);
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error("Failed to delete todo", err);
    }
  };

  const handleImportData = (data: any) => {
    if (data.expenses) setExpenses(Array.isArray(data.expenses) ? data.expenses : []);
    if (data.transactions) setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    if (data.todos) setTodos(Array.isArray(data.todos) ? data.todos : []);
    if (data.settings) setSettings(data.settings);
  };

  if (!isInitialised) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h1 className="text-2xl font-black tracking-tighter text-indigo-400">XPENSEPRO</h1>
        <p className="text-slate-400 text-xs mt-2 animate-pulse">Initializing vault...</p>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="max-w-4xl mx-auto pb-24 px-4 pt-6">
        {dbError && (
          <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-600 dark:text-rose-400 text-sm font-medium">
            ⚠️ <strong>Storage Issue:</strong> {dbError}
          </div>
        )}
        
        {activeTab === 'dashboard' && (
          <Dashboard 
            expenses={expenses} 
            transactions={transactions} 
            settings={settings}
            todos={todos}
            onNavigate={(tab) => setActiveTab(tab || 'expenses')}
          />
        )}
        {activeTab === 'expenses' && (
          <ExpenseList 
            expenses={expenses} 
            transactions={transactions}
            settings={settings}
            onEdit={(e) => { setEditingExpense(e); setShowAddForm(true); }}
            onDelete={handleDeleteExpense}
            onSaveTransaction={handleSaveTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
        {activeTab === 'todos' && (
          <TodoManager 
            todos={todos}
            settings={settings}
            onSaveTodo={handleSaveTodo}
            onDeleteTodo={handleDeleteTodo}
          />
        )}
        {activeTab === 'settings' && (
          <Settings 
            settings={settings} 
            onUpdate={handleUpdateSettings} 
            expenses={expenses}
            transactions={transactions}
            onImport={handleImportData}
          />
        )}
      </div>

      {showAddForm && (
        <ExpenseForm 
          onClose={() => { setShowAddForm(false); setEditingExpense(undefined); }}
          onSave={handleSaveExpense}
          initialData={editingExpense}
        />
      )}

      {(activeTab === 'dashboard' || activeTab === 'expenses') && (
        <button 
          onClick={() => { setEditingExpense(undefined); setShowAddForm(true); }}
          className="fixed bottom-24 right-6 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center transition-transform active:scale-90 z-40"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </Layout>
  );
};

export default App;