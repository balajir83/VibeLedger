import React, { useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/initialData';

export function LogEntryModal() {
  const { isLogModalOpen, setLogModalOpen, addEntry, members } = useLedger();
  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [member, setMember] = useState('Maya');

  if (!isLogModalOpen) return null;

  const availableCategories =
    entryType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (nextType: 'expense' | 'income') => {
    setEntryType(nextType);
    const list = nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!list.some((c) => c.name === category)) {
      setCategory(list[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!title.trim() || Number.isNaN(parsed) || parsed <= 0) return;

    addEntry({
      type: entryType,
      title: title.trim(),
      amount: parsed,
      category,
      member,
    });

    setTitle('');
    setAmount('');
    setLogModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-30 bg-light-inverse-surface/60 flex items-end sm:items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="web-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setLogModalOpen(false);
      }}
    >
      <div className="w-full max-w-md rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 id="web-modal-title" className="font-headline text-headline-md text-light-on-surface">
            Log daily entry
          </h2>
          <button
            type="button"
            onClick={() => setLogModalOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container inline-flex items-center justify-center text-light-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label
              className={`flex items-center justify-center gap-1.5 p-2 rounded-sm border cursor-pointer transition-colors ${
                entryType === 'expense'
                  ? 'border-light-primary bg-light-surface-container'
                  : 'border-light-outline-variant bg-light-surface-container-low'
              }`}
            >
              <input
                type="radio"
                name="webEntryType"
                value="expense"
                checked={entryType === 'expense'}
                onChange={() => handleTypeChange('expense')}
                className="text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-lg text-light-on-surface">Expense</span>
            </label>
            <label
              className={`flex items-center justify-center gap-1.5 p-2 rounded-sm border cursor-pointer transition-colors ${
                entryType === 'income'
                  ? 'border-income bg-income-container'
                  : 'border-light-outline-variant bg-light-surface-container-low'
              }`}
            >
              <input
                type="radio"
                name="webEntryType"
                value="income"
                checked={entryType === 'income'}
                onChange={() => handleTypeChange('income')}
                className="text-income focus:ring-income"
              />
              <span className="font-label text-label-lg text-light-on-surface">Income</span>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-body text-body-sm text-light-on-surface">Description</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Trader Joe's Market"
              className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-surface">Amount ($)</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="45.00"
                className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-body text-body-sm text-light-on-surface">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {availableCategories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-body text-body-sm text-light-on-surface">Logged for</span>
            <select
              value={member}
              onChange={(e) => setMember(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {members.map((m) => (
                <option key={m.id} value={m.firstName}>
                  {m.name} ({m.shortAgeLabel})
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="mt-2 w-full py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg transition-colors cursor-pointer"
          >
            Save daily entry
          </button>
        </form>
      </div>
    </div>
  );
}
