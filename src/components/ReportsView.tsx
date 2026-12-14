import React, { useMemo, useState } from 'react';
import { useLedger } from '../context/LedgerContext';
import { CATEGORY_VARIANCE_BASELINE, INITIAL_ENTRIES } from '../data/initialData';
import { ReportPeriod } from '../types/ledger';

function formatMoney(val: number) {
  return '$' + Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const PERIOD_LABELS: Record<ReportPeriod, string> = {
  dec: 'Comparing Dec 2026 vs Nov 2026',
  nov: 'Comparing Nov 2026 vs Oct 2026',
  q4: 'Q4 2026 Consolidated (Oct – Dec)',
};

export function ReportsView() {
  const { household, members, entries, updateBudgetCaps } = useLedger();
  const [period, setPeriod] = useState<ReportPeriod>('dec');
  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [capsModalOpen, setCapsModalOpen] = useState(false);

  const [capDraft, setCapDraft] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    members.forEach((m) => {
      map[m.id] = m.budgetCap;
    });
    return map;
  });

  const initialEntryIds = useMemo(() => new Set(INITIAL_ENTRIES.map((e) => e.id)), []);

  const reportRows = useMemo(() => {
    const addedByMember: Record<string, { inc: number; exp: number }> = {};
    entries
      .filter((e) => !initialEntryIds.has(e.id))
      .forEach((e) => {
        if (!addedByMember[e.member]) {
          addedByMember[e.member] = { inc: 0, exp: 0 };
        }
        if (e.amount > 0) addedByMember[e.member].inc += e.amount;
        else addedByMember[e.member].exp += Math.abs(e.amount);
      });

    return members
      .filter((m) => m.included)
      .map((m) => {
        const extra = addedByMember[m.firstName] ?? { inc: 0, exp: 0 };
        let income = 0;
        let expenses = 0;
        let topCat = m.periods.dec.topCat;

        if (period === 'dec') {
          income = m.periods.dec.income + extra.inc;
          expenses = m.periods.dec.expenses + extra.exp;
          topCat = m.periods.dec.topCat;
        } else if (period === 'nov') {
          income = m.periods.nov.income;
          expenses = m.periods.nov.expenses;
          topCat = m.periods.nov.topCat;
        } else {
          income = m.periods.oct.income + m.periods.nov.income + m.periods.dec.income + extra.inc;
          expenses =
            m.periods.oct.expenses + m.periods.nov.expenses + m.periods.dec.expenses + extra.exp;
          topCat = m.periods.dec.topCat;
        }

        return {
          id: m.id,
          firstName: m.firstName,
          name: m.name,
          role: m.role.split('·')[0].trim(),
          ageGroup: m.ageGroup,
          shortAgeLabel: m.shortAgeLabel,
          income,
          expenses,
          topCat,
          budgetCap: m.budgetCap,
        };
      })
      .filter((row) => memberFilter === 'all' || row.firstName === memberFilter);
  }, [members, entries, initialEntryIds, period, memberFilter]);

  const totals = useMemo(() => {
    const totalInc = reportRows.reduce((s, m) => s + m.income, 0);
    const totalExp = reportRows.reduce((s, m) => s + m.expenses, 0);
    const totalNet = totalInc - totalExp;
    const netRate = totalInc > 0 ? Math.round((totalNet / totalInc) * 100) : 0;
    const maxBarVal = Math.max(
      ...reportRows.map((m) => Math.max(m.income, m.expenses)),
      1
    );
    return { totalInc, totalExp, totalNet, netRate, maxBarVal };
  }, [reportRows]);

  const budgetAlerts = useMemo(() => {
    const scale = period === 'q4' ? 3 : 1;
    let alertCount = 0;
    const items = reportRows.map((m) => {
      const cap = m.budgetCap * scale;
      const pct = cap > 0 ? Math.round((m.expenses / cap) * 100) : 0;
      const barW = Math.min(100, pct);
      let badgeClass = 'bg-income-container text-on-income-container';
      let barClass = 'bg-income';
      let statusLabel = 'Within cap';

      if (pct > 100) {
        alertCount++;
        badgeClass = 'bg-light-error-container text-light-on-error-container';
        barClass = 'bg-light-error';
        statusLabel = 'Over by ' + formatMoney(m.expenses - cap);
      } else if (pct >= 88) {
        alertCount++;
        badgeClass = 'bg-warning-container text-on-warning-container';
        barClass = 'bg-warning';
        statusLabel = pct + '% used';
      }

      return { ...m, cap, barW, badgeClass, barClass, statusLabel };
    });

    return { items, alertCount };
  }, [reportRows, period]);

  const categoryVariance = useMemo(() => {
    const memberFactor =
      memberFilter === 'all'
        ? 1
        : memberFilter === 'Maya'
          ? 0.44
          : memberFilter === 'Liam'
            ? 0.32
            : memberFilter === 'Arthur'
              ? 0.13
              : 0.11;

    return CATEGORY_VARIANCE_BASELINE.map((c) => {
      const nov = Math.round(c.nov * memberFactor);
      const dec = Math.round(c.dec * memberFactor);
      const diff = dec - nov;
      const pct = nov > 0 ? ((diff / nov) * 100).toFixed(1) : '0.0';
      const diffColor =
        diff > 0
          ? 'text-light-error'
          : diff < 0
            ? 'text-income'
            : 'text-light-on-surface-variant';
      const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
      const label =
        diff === 0
          ? '$0 (0.0%)'
          : `${sign}$${Math.abs(diff).toLocaleString()} (${sign}${Math.abs(Number(pct)).toFixed(1)}%)`;

      return { ...c, nov, dec, diffColor, label };
    });
  }, [memberFilter]);

  const openCapsModal = () => {
    const next: Record<string, number> = {};
    members.forEach((m) => {
      next[m.id] = m.budgetCap;
    });
    setCapDraft(next);
    setCapsModalOpen(true);
  };

  const handleSaveCaps = (e: React.FormEvent) => {
    e.preventDefault();
    updateBudgetCaps(capDraft);
    setCapsModalOpen(false);
  };

  const orderedMembersForChips = useMemo(() => {
    return members.filter((m) => m.included);
  }, [members]);

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
            User-wise comparison &amp; reports
          </h1>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <div
            className="flex items-center p-1 rounded bg-light-surface-container-low border border-light-outline-variant gap-1"
            role="tablist"
            aria-label="Report period"
          >
            {(
              [
                { id: 'dec', label: 'Dec 2026' },
                { id: 'nov', label: 'Nov 2026' },
                { id: 'q4', label: 'Q4 Summary' },
              ] as const
            ).map((tab) => {
              const active = period === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(tab.id)}
                  className={`py-1.5 px-3 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Reports Content */}
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-[1200px] w-full flex flex-col gap-section">
        {/* Member Filter Row */}
        <section
          aria-label="Filter report by member"
          className="flex items-center justify-between gap-gutter-md flex-wrap"
        >
          <div className="flex items-center gap-gutter-xs flex-wrap">
            <button
              type="button"
              aria-pressed={memberFilter === 'all'}
              onClick={() => setMemberFilter('all')}
              className={`px-3 py-1.5 rounded-full border font-body text-body-sm whitespace-nowrap transition-colors cursor-pointer ${
                memberFilter === 'all'
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              All ages ({orderedMembersForChips.length})
            </button>
            {orderedMembersForChips.map((m) => {
              const active = memberFilter === m.firstName;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMemberFilter(m.firstName)}
                  className={`px-3 py-1.5 rounded-full border font-body text-body-sm whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {m.firstName} ({m.shortAgeLabel})
                </button>
              );
            })}
          </div>

          <span className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
            {PERIOD_LABELS[period]}
          </span>
        </section>

        {/* 3-Metric Report Summary Strip */}
        <section
          aria-label="Comparison summary metrics"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
        >
          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                Combined income
              </span>
              <span className="px-2 py-0.5 rounded bg-income-container text-on-income-container font-label text-label-sm tabular-nums whitespace-nowrap">
                +6.7% MoM
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-income tabular-nums">
              +{formatMoney(totals.totalInc)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Gross inflows across selected members
            </span>
          </article>

          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                Combined expenses
              </span>
              <span className="px-2 py-0.5 rounded bg-income-container text-on-income-container font-label text-label-sm tabular-nums whitespace-nowrap">
                -4.1% MoM
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-light-error tabular-nums">
              -{formatMoney(totals.totalExp)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Total outflows across all categories
            </span>
          </article>

          <article className="h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">Net savings</span>
              <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap">
                {totals.netRate}% rate
              </span>
            </div>
            <p className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface tabular-nums">
              {formatMoney(totals.totalNet)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Retained surplus for selected period
            </span>
          </article>
        </section>

        {/* 2-Column Visual Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          {/* User-Wise Income vs Expenses Visual Comparison */}
          <section
            aria-label="User-wise income and expenses chart"
            className="lg:col-span-7 h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  User-wise income vs. expenses
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Side-by-side comparison across Adult, Gen Z, and Senior logins
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-income inline-block" />
                  Income
                </span>
                <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface">
                  <span className="w-2.5 h-2.5 rounded-sm bg-light-error inline-block" />
                  Expenses
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {reportRows.map((m) => {
                const incW = Math.max(6, Math.round((m.income / totals.maxBarVal) * 100));
                const expW = Math.max(6, Math.round((m.expenses / totals.maxBarVal) * 100));
                const net = m.income - m.expenses;
                return (
                  <div key={m.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-label text-label-lg text-light-on-surface">
                          {m.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                          {m.ageGroup}
                        </span>
                      </div>
                      <span className="font-label text-label-lg text-income tabular-nums">
                        Net +{formatMoney(net)}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-16 shrink-0 font-body text-body-sm text-light-on-surface-variant">
                        Income
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                        <div className="h-full bg-income rounded-full" style={{ width: `${incW}%` }} />
                      </div>
                      <span className="w-24 shrink-0 text-right font-body text-body-sm text-income tabular-nums">
                        +{formatMoney(m.income)}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-16 shrink-0 font-body text-body-sm text-light-on-surface-variant">
                        Expenses
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className="h-full bg-light-error rounded-full"
                          style={{ width: `${expW}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right font-body text-body-sm text-light-error tabular-nums">
                        -{formatMoney(m.expenses)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Monthly Trend Comparison */}
          <section
            aria-label="Monthly trend comparison"
            className="lg:col-span-5 h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Monthly comparison
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                Oct – Dec 2026
              </span>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {[
                {
                  title: 'Dec 2026 (Current)',
                  badge: '+27.0% net',
                  badgeCls: 'bg-income-container text-on-income-container',
                  inc: 'In +$8,450.00',
                  exp: 'Out -$4,969.50',
                  net: 'Net $3,480.50',
                  incW: 63,
                  expW: 37,
                },
                {
                  title: 'Nov 2026',
                  badge: '+17.6% net',
                  badgeCls: 'bg-income-container text-on-income-container',
                  inc: 'In +$7,920.00',
                  exp: 'Out -$5,180.00',
                  net: 'Net $2,740.00',
                  incW: 60,
                  expW: 40,
                },
                {
                  title: 'Oct 2026',
                  badge: 'Baseline',
                  badgeCls: 'bg-light-surface-container text-light-on-surface-variant',
                  inc: 'In +$7,640.00',
                  exp: 'Out -$5,310.00',
                  net: 'Net $2,330.00',
                  incW: 59,
                  expW: 41,
                },
              ].map((m) => (
                <div
                  key={m.title}
                  className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface">{m.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded ${m.badgeCls} font-label text-label-sm tabular-nums whitespace-nowrap`}
                    >
                      {m.badge}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm font-body text-body-sm tabular-nums flex-wrap">
                    <span className="text-income">{m.inc}</span>
                    <span className="text-light-error">{m.exp}</span>
                    <span className="text-light-on-surface">{m.net}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden flex">
                    <div className="h-full bg-income" style={{ width: `${m.incW}%` }} />
                    <div className="h-full bg-light-error" style={{ width: `${m.expW}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Detailed User-Wise Comparison Report Table */}
        <section
          aria-label="User-wise financial report table"
          className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
            <div className="flex flex-col">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                User-wise income &amp; expense report
              </h2>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Verified member breakdown with savings rate, MoM variance, and top category
              </span>
            </div>
            <span className="font-mono text-mono-md text-light-secondary">{household.code}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                  <th className="py-2.5 pr-3 font-label text-label-lg">Member</th>
                  <th className="py-2.5 px-3 font-label text-label-lg">Age group</th>
                  <th className="py-2.5 px-3 text-right font-label text-label-lg">Income</th>
                  <th className="py-2.5 px-3 text-right font-label text-label-lg">Expenses</th>
                  <th className="py-2.5 px-3 text-right font-label text-label-lg">Net saved</th>
                  <th className="py-2.5 px-3 text-right font-label text-label-lg">Savings rate</th>
                  <th className="py-2.5 pl-3 font-label text-label-lg">Top category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {reportRows.map((m) => {
                  const net = m.income - m.expenses;
                  const rate = m.income > 0 ? Math.round((net / m.income) * 100) : 0;
                  return (
                    <tr key={m.id}>
                      <td className="py-3 pr-3">
                        <div className="flex flex-col">
                          <span className="font-label text-label-lg text-light-on-surface">
                            {m.name}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {m.role}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex px-2.5 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface whitespace-nowrap">
                          {m.ageGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-label text-label-lg text-income tabular-nums whitespace-nowrap">
                        +{formatMoney(m.income)}
                      </td>
                      <td className="py-3 px-3 text-right font-label text-label-lg text-light-error tabular-nums whitespace-nowrap">
                        -{formatMoney(m.expenses)}
                      </td>
                      <td className="py-3 px-3 text-right font-label text-label-lg text-light-on-surface tabular-nums whitespace-nowrap">
                        +{formatMoney(net)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="px-2 py-0.5 rounded bg-income-container text-on-income-container font-label text-label-sm tabular-nums">
                          {rate}%
                        </span>
                      </td>
                      <td className="py-3 pl-3 font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                        {m.topCat}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2-Column Drilldown: Budget Limit Alerts + Category Monthly Variance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          <section
            aria-label="Member budget limit alerts"
            className="lg:col-span-5 h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Budget limit alerts
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Monthly spending caps per member
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap tabular-nums">
                  {budgetAlerts.alertCount}{' '}
                  {budgetAlerts.alertCount === 1 ? 'alert' : 'alerts'}
                </span>
                <button
                  type="button"
                  onClick={openCapsModal}
                  className="px-2.5 py-1 rounded bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container font-label text-label-sm whitespace-nowrap cursor-pointer"
                >
                  Edit caps
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {budgetAlerts.items.map((m) => (
                <div
                  key={m.id}
                  className="p-gutter-sm rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface">{m.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded ${m.badgeClass} font-label text-label-sm tabular-nums whitespace-nowrap`}
                    >
                      {m.statusLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    <span>{formatMoney(m.expenses)} spent</span>
                    <span>{formatMoney(m.cap)} cap</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full ${m.barClass} rounded-full`}
                      style={{ width: `${m.barW}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-label="Category monthly variance"
            className="lg:col-span-7 h-full p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Category monthly variance
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Dec 2026 vs. Nov 2026 spending shift by category
                </span>
              </div>
              <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                {categoryVariance.length} categories
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="py-2 pr-3 font-label text-label-lg">Category</th>
                    <th className="py-2 px-3 text-right font-label text-label-lg">Nov 2026</th>
                    <th className="py-2 px-3 text-right font-label text-label-lg">Dec 2026</th>
                    <th className="py-2 pl-3 text-right font-label text-label-lg">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {categoryVariance.map((c) => (
                    <tr key={c.name}>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-gutter-sm">
                          <span
                            className="material-symbols-outlined text-[18px] text-light-secondary"
                            aria-hidden="true"
                          >
                            {c.icon}
                          </span>
                          <span className="font-label text-label-lg text-light-on-surface">
                            {c.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-body text-body-md text-light-on-surface-variant tabular-nums">
                        ${c.nov.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-label text-label-lg text-light-on-surface tabular-nums">
                        ${c.dec.toLocaleString()}
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-label text-label-sm ${c.diffColor} tabular-nums whitespace-nowrap`}
                      >
                        {c.label}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* Edit Monthly Budget Caps Modal */}
      {capsModalOpen && (
        <div
          className="fixed inset-0 z-30 bg-light-inverse-surface/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="caps-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCapsModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <h2
                  id="caps-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Edit monthly budget caps
                </h2>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Update alert thresholds per family member
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCapsModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded bg-light-surface-container-low border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSaveCaps} className="flex flex-col gap-gutter-sm">
              <div className="grid grid-cols-2 gap-gutter-sm">
                {members.map((m) => (
                  <label key={m.id} className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface">
                      {m.firstName} ({m.shortAgeLabel})
                    </span>
                    <input
                      type="number"
                      min={100}
                      step={50}
                      value={capDraft[m.id] ?? m.budgetCap}
                      onChange={(e) =>
                        setCapDraft((prev) => ({
                          ...prev,
                          [m.id]: Math.max(100, parseFloat(e.target.value) || 100),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                ))}
              </div>
              <button
                type="submit"
                className="mt-2 w-full py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg transition-colors cursor-pointer"
              >
                Save budget caps
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
