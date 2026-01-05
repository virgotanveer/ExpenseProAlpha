import React, { useState, useMemo } from 'react';
import { Todo, UserSettings } from '../types';

interface TodoManagerProps {
  todos: Todo[];
  settings: UserSettings;
  onSaveTodo: (todo: Todo) => void;
  onDeleteTodo: (id: string) => void;
}

const TodoManager: React.FC<TodoManagerProps> = ({ todos = [], settings, onSaveTodo, onDeleteTodo }) => {
  const [newTodo, setNewTodo] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const formatCurrency = (amount: number) => {
    return settings.currencyPosition === 'prefix' 
      ? `${settings.currencySymbol}${amount.toLocaleString()}`
      : `${amount.toLocaleString()} ${settings.currencySymbol}`;
  };

  const totals = useMemo(() => {
    if (!Array.isArray(todos)) return { total: 0, pending: 0, completed: 0 };
    const total = todos.reduce((acc, t) => acc + (Number(t.estimatedPrice) || 0), 0);
    const pending = todos
      .filter(t => !t.completed)
      .reduce((acc, t) => acc + (Number(t.estimatedPrice) || 0), 0);
    const completed = total - pending;
    return { total, pending, completed };
  }, [todos]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    
    const todo: Todo = {
      id: `todo-${Date.now()}`,
      text: newTodo.trim(),
      estimatedPrice: Number(newPrice) || 0,
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    onSaveTodo(todo);
    setNewTodo('');
    setNewPrice('');
  };

  const sortedTodos = useMemo(() => {
    if (!Array.isArray(todos)) return [];
    return [...todos].sort((a, b) => {
      if (a.completed === b.completed) {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      }
      return a.completed ? 1 : -1;
    });
  }, [todos]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Total Estimates Card */}
      {Array.isArray(todos) && todos.length > 0 && (
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-indigo-900/40 dark:to-slate-900 p-5 rounded-2xl shadow-lg border border-slate-700/50 flex justify-around items-center text-white">
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300 mb-1">Total Estimated</p>
            <p className="text-xl font-black">{formatCurrency(totals.total)}</p>
          </div>
          <div className="h-8 w-px bg-slate-700"></div>
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">To Spend</p>
            <p className="text-xl font-black">{formatCurrency(totals.pending)}</p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Purchase List</h3>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex flex-col md:flex-row gap-2">
            <input 
              type="text"
              required
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="What do you need to buy?"
              className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
            />
            <div className="flex gap-2">
              <input 
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Est. Price"
                className="w-32 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              />
              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center whitespace-nowrap font-bold"
              >
                Add Item
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {(!Array.isArray(todos) || todos.length === 0) && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
               <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Your purchase list is empty.</p>
            <p className="text-xs text-slate-400 mt-1">Plan your shopping ahead of time.</p>
          </div>
        )}

        {sortedTodos.map(todo => (
          <div 
            key={todo.id} 
            className={`flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-800 border transition-all ${
              todo.completed 
                ? 'opacity-60 border-transparent bg-slate-50 dark:bg-slate-900' 
                : 'border-slate-100 dark:border-slate-700 shadow-sm hover:border-indigo-200'
            }`}
          >
            <div className="flex items-center flex-1 mr-4 overflow-hidden">
              <button 
                onClick={() => onSaveTodo({...todo, completed: !todo.completed})}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-3 flex-shrink-0 transition-colors ${
                  todo.completed 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : 'border-slate-300 dark:border-slate-600'
                }`}
              >
                {todo.completed && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-slate-800 dark:text-slate-100 font-semibold truncate ${todo.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                  {todo.text}
                </p>
                {(Number(todo.estimatedPrice) !== 0) && (
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${todo.completed ? 'text-slate-400' : 'text-indigo-500'}`}>
                    Estimate: {formatCurrency(Number(todo.estimatedPrice) || 0)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center">
              {(Number(todo.estimatedPrice) !== 0) && (
                <span className={`mr-4 font-black text-sm whitespace-nowrap ${todo.completed ? 'text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                  {formatCurrency(Number(todo.estimatedPrice) || 0)}
                </span>
              )}
              <button 
                onClick={() => onDeleteTodo(todo.id)}
                className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TodoManager;