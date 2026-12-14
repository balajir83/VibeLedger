import { useMemo, useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { INITIAL_ENTRIES, MONTHLY_COMPARISON_BASELINE } from '../data/initialData';

function formatMoney(v: number) {
  return '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function DashboardView() {
  const {
    scope,
    setScope,
    currentMonth,
    prevMonth,
    nextMonth,
    household,
    members,
    entries,
    deleteEntry,
    categories,
    setLogModalOpen,
    setActiveTab,
  } = useLedger();

  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const includedMembers = useMemo(
    () => members.filter((m) => m.included),
    [members]
  );

  const includedNames = useMemo(
    () => new Set(includedMembers.map((m) => m.firstName)),
    [includedMembers]
  );

  const initialEntryIds = useMemo(
    () => new Set(INITIAL_ENTRIES.map((e) => e.id)),
    []
  );

  const summary = useMemo(() => {
    const isFam = scope === 'family';
    const monthBaseline = MONTHLY_COMPARISON_BASELINE[currentMonth] ?? {
      income: 8450,
      expenses: 4969.5,
    };

    const allMembersCount = Math.max(members.length, 1);
    const includedRatio = isFam ? includedMembers.length / allMembersCount : 1;

    const baseIncome = isFam
      ? currentMonth === 'Dec 2026'
        ? Math.round(8450 * includedRatio * 100) / 100
        : Math.round(monthBaseline.income * includedRatio * 100) / 100
      : currentMonth === 'Nov 2026'
        ? 3900
        : currentMonth === 'Oct 2026'
          ? 3800
          : 4120;

    const baseExpense = isFam
      ? currentMonth === 'Dec 2026'
        ? Math.round(4969.5 * includedRatio * 100) / 100
        : Math.round(monthBaseline.expenses * includedRatio * 100) / 100
      : currentMonth === 'Nov 2026'
        ? 2620
        : currentMonth === 'Oct 2026'
          ? 2570
          : 2500;

    const addedEntries = entries.filter(
      (e) =>
        !initialEntryIds.has(e.id) &&
        e.month === currentMonth &&
        (isFam ? includedNames.has(e.member) : e.member === 'Maya')
    );

    const addedInc = addedEntries
      .filter((e) => e.amount > 0)
      .reduce((s, e) => s + e.amount, 0);
    const addedExp = addedEntries
      .filter((e) => e.amount < 0)
      .reduce((s, e) => s + Math.abs(e.amount), 0);

    const inc = baseIncome + addedInc;
    const exp = baseExpense + addedExp;
    const net = inc - exp;
    const rate = inc > 0 ? Math.round((net / inc) * 100) : 0;

    return { inc, exp, net, rate };
  }, [scope, currentMonth, entries, initialEntryIds, includedMembers.length, members.length, includedNames]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (scope === 'personal' && e.member !== 'Maya') return false;
      if (scope === 'family') {
        if (!includedNames.has(e.member)) return false;
        if (memberFilter !== 'all' && e.member !== memberFilter) return false;
      }
      if (categoryFilter && e.category !== categoryFilter) return false;
      return true;
    });
  }, [entries, scope, memberFilter, categoryFilter, includedNames]);

  const memberFilterOptions = useMemo(() => {
    return [
      { key: 'all', label: `All ages (${includedMembers.length})` },
      ...includedMembers.map((m) => ({
        key: m.firstName,
        label:
          m.shortAgeLabel === 'Gen Z' || m.shortAgeLabel === 'Senior'
            ? `${m.firstName} (${m.shortAgeLabel})`
            : m.firstName,
      })),
    ];
  }, [includedMembers]);

  const comparisonMonths = [
    {
      label: 'Oct 2026',
      saved: '30% saved',
      income: '+$7,640.00',
      expenses: '-$5,310.00',
      incPct: 59,
      expPct: 41,
      current: currentMonth === 'Oct 2026',
    },
    {
      label: 'Nov 2026',
      saved: '35% saved',
      income: '+$7,920.00',
      expenses: '-$5,180.00',
      incPct: 60,
      expPct: 40,
      current: currentMonth === 'Nov 2026',
    },
    {
      label: currentMonth === 'Dec 2026' ? 'Dec 2026 (Current)' : 'Dec 2026',
      saved: '41% saved',
      income: '+$8,450.00',
      expenses: '-$4,969.50',
      incPct: 63,
      expPct: 37,
      current: currentMonth === 'Dec 2026',
    },
  ];

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
        <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface truncate">
            {scope === 'family' ? 'Consolidated family ledger' : 'My personal ledger (Maya)'}
          </h1>
          <div className="flex items-center gap-gutter-xs shrink-0" aria-label="Month selector">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <span className="font-label text-label-lg text-light-on-surface px-1.5 tabular-nums whitespace-nowrap">
              {currentMonth}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm flex-wrap">
          {/* Scope Switcher */}
          <div
            className="flex items-center p-1 rounded bg-light-surface-container-low border border-light-outline-variant gap-1"
            role="tablist"
            aria-label="View scope"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'family'}
              onClick={() => setScope('family')}
              className={`py-1.5 px-3 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'family'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Consolidated
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'personal'}
              onClick={() => setScope('personal')}
              className={`py-1.5 px-3 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'personal'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              My view (Maya)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLogModalOpen(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-secondary hover:border-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Log daily entry</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-[1200px] w-full flex flex-col gap-section">
        {/* 3-Metric Monthly Summary Strip */}
        <section
          aria-label="Monthly totals"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
        >
          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                {scope === 'family' ? 'Net monthly balance' : 'My net balance'}
              </span>
              <span className="px-2 py-0.5 rounded bg-income-container text-on-income-container font-body text-body-sm tabular-nums whitespace-nowrap">
                {summary.rate}% saved
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface tabular-nums">
              {formatMoney(summary.net)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {scope === 'family'
                ? `Combined across ${includedMembers.length} age-inclusive logins`
                : `${household.userName} · Personal login`}
            </span>
          </article>

          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">Monthly income</span>
              <span className="material-symbols-outlined text-[20px] text-income" aria-hidden="true">
                arrow_downward
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-income tabular-nums">
              +{formatMoney(summary.inc)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Salary, freelance &amp; household credits
            </span>
          </article>

          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                Monthly expenses
              </span>
              <span
                className="material-symbols-outlined text-[20px] text-light-error"
                aria-hidden="true"
              >
                arrow_upward
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-light-error tabular-nums">
              -{formatMoney(summary.exp)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tracked daily across {categories.length + 1} categories
            </span>
          </article>
        </section>

        {/* Monthly Comparison (Oct–Dec 2026) */}
        <section
          aria-label="Monthly comparison"
          className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-md flex-wrap">
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Monthly comparison (Oct – Dec 2026)
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Month-over-month income, expenses, and net savings trend
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <span className="px-2.5 py-1 rounded bg-income-container text-on-income-container font-label text-label-sm tabular-nums whitespace-nowrap">
                Income +6.7% vs Nov
              </span>
              <span className="px-2.5 py-1 rounded bg-income-container text-on-income-container font-label text-label-sm tabular-nums whitespace-nowrap">
                Expenses -4.1% vs Nov
              </span>
              <span className="px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap">
                Net +27.0%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {comparisonMonths.map((m) => (
              <div
                key={m.label}
                className={`p-gutter-sm rounded-sm bg-light-surface-container-low border flex flex-col gap-1.5 ${
                  m.current ? 'border-light-primary' : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span
                    className={`font-label text-label-lg ${
                      m.current ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {m.label}
                  </span>
                  <span
                    className={`font-body text-body-sm tabular-nums ${
                      m.current ? 'text-income font-semibold' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {m.saved}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm font-body text-body-sm tabular-nums">
                  <span className="text-income">{m.income}</span>
                  <span className="text-light-error">{m.expenses}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden flex">
                  <div className="h-full bg-income" style={{ width: `${m.incPct}%` }} />
                  <div className="h-full bg-light-error" style={{ width: `${m.expPct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2-Column Split: Categories + Family Breakdown (Left) | Daily Ledger (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
          {/* Left Column: Categories & Family Member Contributions */}
          <div className="lg:col-span-5 flex flex-col gap-section">
            <section
              aria-label="Category budgets"
              className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Monthly categories
                </h2>
                {categoryFilter && (
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(null)}
                    className="font-label text-label-lg text-light-secondary hover:text-light-primary cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {categories.map((cat) => {
                  const factor = scope === 'family' ? 1 : 0.48;
                  const spent = Math.round(cat.spent * factor);
                  const budget = Math.round(cat.budget * factor);
                  const pct = Math.min(100, Math.round((spent / Math.max(budget, 1)) * 100));
                  const selected = categoryFilter === cat.name;
                  const bar = pct >= 95 ? 'bg-light-error' : 'bg-light-primary';

                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setCategoryFilter(selected ? null : cat.name)}
                      className={`w-full text-left p-gutter-sm rounded border hover:bg-light-surface-container-low flex flex-col gap-1.5 transition-colors cursor-pointer ${
                        selected
                          ? 'border-light-primary bg-light-surface-container-low'
                          : 'border-light-outline-variant bg-light-surface-container-lowest'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <div className="flex items-center gap-gutter-sm">
                          <span
                            className="material-symbols-outlined text-[18px] text-light-secondary"
                            aria-hidden="true"
                          >
                            {cat.icon}
                          </span>
                          <span className="font-label text-label-lg text-light-on-surface">
                            {cat.name}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          ${spent.toLocaleString()} / ${budget.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                        <div className={`h-full ${bar} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {scope === 'family' && (
              <section
                aria-label="Mapped family members"
                className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Mapped family members
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('family')}
                    className="font-mono text-mono-md text-light-secondary hover:text-light-primary cursor-pointer"
                  >
                    {household.code}
                  </button>
                </div>

                <ul className="divide-y divide-light-outline-variant">
                  {includedMembers.map((m) => (
                    <li
                      key={m.id}
                      className="py-2.5 flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-lg text-light-on-surface truncate">
                          {m.name} ({m.shortAgeLabel})
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {m.role}
                        </span>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <span className="block font-body text-body-sm text-income">
                          +{formatMoney(m.periods.dec.income)}
                        </span>
                        <span className="block font-body text-body-sm text-light-error">
                          -{formatMoney(m.periods.dec.expenses)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right Column: Daily Income & Expenses Ledger */}
          <section
            aria-label="Daily ledger entries"
            className="lg:col-span-7 p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Daily income &amp; expenses
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {filteredEntries.length}{' '}
                  {filteredEntries.length === 1 ? 'entry shown' : 'entries shown'}
                  {categoryFilter ? ` · Filtered by ${categoryFilter}` : ''}
                </span>
              </div>

              {scope === 'family' && (
                <div
                  className="flex items-center gap-gutter-xs flex-wrap"
                  aria-label="Filter by family member"
                >
                  {memberFilterOptions.map((opt) => {
                    const active = memberFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMemberFilter(opt.key)}
                        className={`px-3 py-1 rounded-full border font-body text-body-sm whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {filteredEntries.length === 0 ? (
              <div className="py-10 text-center flex flex-col items-center gap-gutter-sm">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  No entries match this filter yet.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMemberFilter('all');
                    setCategoryFilter(null);
                  }}
                  className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                      <th className="py-2 pr-3 font-label text-label-lg">Entry</th>
                      <th className="py-2 px-3 font-label text-label-lg">Category</th>
                      <th className="py-2 px-3 font-label text-label-lg">Member</th>
                      <th className="py-2 pl-3 text-right font-label text-label-lg">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredEntries.map((r) => {
                      const isInc = r.amount > 0;
                      const amtClass = isInc ? 'text-income' : 'text-light-error';
                      const signed = (isInc ? '+' : '-') + formatMoney(r.amount);
                      return (
                        <tr key={r.id} className="group hover:bg-light-surface-container-low/50">
                          <td className="py-3 pr-3">
                            <div className="flex flex-col">
                              <span className="font-label text-label-lg text-light-on-surface">
                                {r.title}
                              </span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">
                                {r.time}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="inline-flex px-2.5 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface whitespace-nowrap">
                              {r.category}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                            {r.member}
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-2">
                              <span
                                className={`font-label text-label-lg ${amtClass} tabular-nums`}
                              >
                                {signed}
                              </span>
                              {!initialEntryIds.has(r.id) && (
                                <button
                                  type="button"
                                  onClick={() => deleteEntry(r.id)}
                                  aria-label={`Remove ${r.title}`}
                                  className="text-light-on-surface-variant hover:text-light-error p-1 rounded cursor-pointer"
                                >
                                  <span
                                    className="material-symbols-outlined text-[16px]"
                                    aria-hidden="true"
                                  >
                                    delete
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
