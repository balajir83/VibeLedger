import React, { useMemo, useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/initialData';

function formatMoney(v: number) {
  return '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function DailyEntryView() {
  const { household, members, entries, addEntry, deleteEntry, setActiveTab } = useLedger();

  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('64.50');
  const [selectedCategory, setSelectedCategory] = useState('Groceries');
  const [description, setDescription] = useState('Whole Foods Market');
  const [date, setDate] = useState('2026-12-14');
  const [member, setMember] = useState('Maya (You)');
  const [note, setNote] = useState('');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoriesList =
    entryType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeSwitch = (nextType: 'expense' | 'income') => {
    setEntryType(nextType);
    const list = nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!list.some((c) => c.name === selectedCategory)) {
      setSelectedCategory(list[0].name);
    }
  };

  const handleQuickAdd = (delta: number) => {
    const cur = parseFloat(amount) || 0;
    setAmount((cur + delta).toFixed(2));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!description.trim() || Number.isNaN(amt) || amt <= 0) return;

    addEntry({
      type: entryType,
      title: description.trim(),
      amount: amt,
      category: selectedCategory,
      member,
      date,
      note,
    });

    setBannerMsg(
      `Saved ${entryType}: ${description.trim()} (${formatMoney(amt)}) in ${selectedCategory} for ${member}.`
    );
  };

  const filteredFeed = useMemo(() => {
    return entries.filter((item) => {
      if (ledgerFilter === 'expense' && item.amount >= 0) return false;
      if (ledgerFilter === 'income' && item.amount <= 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.member.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [entries, ledgerFilter, searchQuery]);

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            aria-label="Back to dashboard"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              Log daily entry
            </h1>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {household.name} · {household.userName}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-md border border-light-outline-variant whitespace-nowrap">
          {household.code}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-[1200px] w-full flex flex-col gap-section">
        {/* Saved Confirmation Banner */}
        {bannerMsg && (
          <div
            role="status"
            className="p-gutter-sm rounded bg-income-container text-on-income-container border border-income flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-md">{bannerMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              aria-label="Dismiss message"
              className="p-1 rounded-sm hover:bg-light-surface-container-lowest/40 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-section items-start">
          {/* Entry Form (Left 7 cols) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-section">
            {/* Entry Type Segmented Control */}
            <section
              aria-label="Entry type"
              className="grid grid-cols-2 p-1 rounded bg-light-surface-container-low border border-light-outline-variant gap-1"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={entryType === 'expense'}
                onClick={() => handleTypeSwitch('expense')}
                className={`py-2.5 px-3 rounded-sm font-label text-label-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  entryType === 'expense'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_upward
                </span>
                <span>Expense</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={entryType === 'income'}
                onClick={() => handleTypeSwitch('income')}
                className={`py-2.5 px-3 rounded-sm font-label text-label-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  entryType === 'income'
                    ? 'bg-income text-on-income'
                    : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_downward
                </span>
                <span>Income</span>
              </button>
            </section>

            {/* Amount Hero Card */}
            <article className="w-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-sm">
              <label
                htmlFor="amount-input"
                className="font-label text-label-lg text-light-on-surface-variant"
              >
                Amount
              </label>
              <div className="flex items-baseline gap-gutter-xs border-b border-light-outline-variant pb-2">
                <span
                  className={`font-display text-display-lg-mobile ${
                    entryType === 'expense' ? 'text-light-error' : 'text-income'
                  }`}
                >
                  $
                </span>
                <input
                  id="amount-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent border-0 p-0 font-display text-display-lg-mobile text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                />
              </div>
              <div
                className="flex items-center gap-gutter-sm pt-1 overflow-x-auto"
                aria-label="Quick amount increments"
              >
                {[10, 25, 50, 100].map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => handleQuickAdd(inc)}
                    className="shrink-0 px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-body text-body-sm tabular-nums cursor-pointer"
                  >
                    +${inc}
                  </button>
                ))}
              </div>
            </article>

            {/* Multiple Categories Selector */}
            <section aria-label="Category selection" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-light-on-surface">Category</h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedCategory} selected
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-gutter-sm">
                {categoriesList.map((cat) => {
                  const active = cat.name === selectedCategory;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`flex items-center gap-gutter-sm px-3 py-2.5 rounded border transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          active ? 'text-light-on-primary' : 'text-light-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        {cat.icon}
                      </span>
                      <span className="font-label text-label-lg truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Transaction Details */}
            <section
              aria-label="Entry details"
              className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="description-input"
                  className="font-label text-label-lg text-light-on-surface"
                >
                  Description
                </label>
                <input
                  id="description-input"
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Trader Joe's or Monthly Salary"
                  className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="date-input"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    Date
                  </label>
                  <input
                    id="date-input"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="member-select"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    Logged for
                  </label>
                  <select
                    id="member-select"
                    value={member}
                    onChange={(e) => setMember(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Maya (You)">Maya (You)</option>
                    <option value="Shared Household">Shared Household</option>
                    {members
                      .filter((m) => m.firstName !== 'Maya')
                      .map((m) => (
                        <option key={m.id} value={m.firstName}>
                          {m.firstName} ({m.shortAgeLabel})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="notes-input"
                  className="font-label text-label-lg text-light-on-surface"
                >
                  Note (optional)
                </label>
                <input
                  id="notes-input"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Weekly produce and pantry restock"
                  className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </section>

            {/* Primary Submit CTA */}
            <div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-3 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary font-label text-label-lg transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  check
                </span>
                <span>{entryType === 'expense' ? 'Save expense entry' : 'Save income entry'}</span>
              </button>
            </div>
          </form>

          {/* Live Daily Ledger Feed (Right 5 cols) */}
          <section
            aria-label="Recent daily ledger"
            className="lg:col-span-5 p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Recent daily ledger
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {filteredFeed.length} {filteredFeed.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <div
                className="flex items-center p-0.5 rounded bg-light-surface-container-low border border-light-outline-variant gap-0.5"
                role="tablist"
              >
                {(['all', 'expense', 'income'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={ledgerFilter === t}
                    onClick={() => setLedgerFilter(t)}
                    className={`px-2.5 py-1 rounded-sm font-label text-label-sm capitalize cursor-pointer transition-colors ${
                      ledgerFilter === t
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description, category, or member..."
              aria-label="Search ledger entries"
              className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />

            {filteredFeed.length === 0 ? (
              <div className="py-8 text-center font-body text-body-sm text-light-on-surface-variant">
                No ledger entries match your search.
              </div>
            ) : (
              <ul className="divide-y divide-light-outline-variant">
                {filteredFeed.map((item) => {
                  const isInc = item.amount > 0;
                  return (
                    <li
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <div className="w-9 h-9 shrink-0 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {item.icon}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-body text-body-md font-semibold text-light-on-surface truncate">
                            {item.title}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                            {item.category} · {item.member} · {item.time}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`font-body text-body-md font-semibold tabular-nums ${
                            isInc ? 'text-income' : 'text-light-error'
                          }`}
                        >
                          {isInc ? '+' : '-'}
                          {formatMoney(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteEntry(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1 text-light-on-surface-variant hover:text-light-error rounded cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
