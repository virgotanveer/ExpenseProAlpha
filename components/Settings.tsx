import React from 'react';
import { UserSettings, Expense, Transaction, Todo } from '../types';

interface SettingsProps {
  settings: UserSettings;
  onUpdate: (s: UserSettings) => void;
  expenses: Expense[];
  transactions: Transaction[];
  onImport: (data: any) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate, expenses, transactions, onImport }) => {
  const currencies = [
    { symbol: 'Rs ', label: 'Pakistani Rupee (PKR)' },
    { symbol: '$', label: 'US Dollar (USD)' },
    { symbol: '€', label: 'Euro (EUR)' },
    { symbol: '£', label: 'British Pound (GBP)' },
    { symbol: '¥', label: 'Yen (JPY)' },
    { symbol: '₹', label: 'Indian Rupee (INR)' },
    { symbol: '₨', label: 'Rupee Unicode (₨)' },
  ];

  const handleExport = () => {
    const data = {
      expenses,
      transactions,
      settings,
      version: '1.1',
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xpensepro-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        onImport(data);
        alert('Data imported successfully!');
      } catch (err) {
        alert('Invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">General Settings</h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Display Name</label>
            <input 
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdate({ ...settings, userName: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Currency Symbol</label>
              <select 
                value={settings.currencySymbol}
                onChange={(e) => onUpdate({ ...settings, currencySymbol: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              >
                {currencies.map(c => <option key={c.symbol} value={c.symbol}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Symbol Position</label>
              <select 
                value={settings.currencyPosition}
                onChange={(e) => onUpdate({ ...settings, currencyPosition: e.target.value as any })}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
              >
                <option value="prefix">Prefix (Rs 100)</option>
                <option value="suffix">Suffix (100 Rs)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-100">Dark Mode</p>
              <p className="text-xs text-slate-400">Toggle dark/light theme choice</p>
            </div>
            <button 
              onClick={() => onUpdate({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              className={`w-14 h-8 rounded-full transition-colors relative ${settings.theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.theme === 'dark' ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">Data & Privacy</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">All your data is stored locally on this device. We recommend regular backups.</p>
        
        <div className="flex flex-col md:flex-row gap-4">
          <button 
            onClick={handleExport}
            className="flex-1 bg-white dark:bg-slate-700 border border-indigo-200 dark:border-slate-600 text-indigo-600 dark:text-indigo-400 font-semibold py-3 rounded-xl hover:bg-indigo-50 transition-colors flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export Backup
          </button>
          <label className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer flex items-center justify-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Import Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      <div className="text-center text-slate-400 text-xs py-4">
        XpensePro v1.1.0 • Privacy First Finance
      </div>
    </div>
  );
};

export default Settings;