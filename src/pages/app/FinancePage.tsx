import React, { useMemo, useState } from 'react';
import { CheckCircle2, Plus, ReceiptIndianRupee } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import {
  Button,
  Card,
  ModalDialog,
  RestrictedAccessNotice,
  StatCard,
  StatusBadge,
  toneForStatus,
} from '../../components/ui/Primitives';
import { useAppStore } from '../../store/AppStoreContext';
import {
  computeOrgMetrics,
  getInvoiceOutstanding,
  getInvoicePaidAmount,
} from '../../lib/calculations';
import { formatDateShort, formatINR, formatPct } from '../../lib/formatters';
import { getRoleDefinition } from '../../lib/permissions';
import { Expense, Invoice, Payment } from '../../types/domain';

export const FinancePage: React.FC = () => {
  const {
    db,
    activeOrg,
    orgEmployees,
    orgLeads,
    orgClients,
    orgInvoices,
    orgPayments,
    orgExpenses,
    orgFeedbacks,
    switchRole,
    generateInvoice,
    recordPayment,
    addExpense,
  } = useAppStore();

  const roleDef = getRoleDefinition(db.activeRole);
  const [activeTab, setActiveTab] = useState<'invoices' | 'expenses'>('invoices');
  const [statusFilter, setStatusFilter] = useState('All');

  const [newInvOpen, setNewInvOpen] = useState(false);
  const [invClientId, setInvClientId] = useState(orgClients[0]?.id ?? '');
  const [invTitle, setInvTitle] = useState('');
  const [invType, setInvType] = useState<'advance' | 'final' | 'standard'>('advance');
  const [invAmount, setInvAmount] = useState('60000');
  const [invDue, setInvDue] = useState('2026-12-20');

  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<Payment['method']>('Bank Transfer (NEFT/RTGS)');
  const [payRef, setPayRef] = useState('');

  const [expOpen, setExpOpen] = useState(false);
  const [expCat, setExpCat] = useState<Expense['category']>('Delivery Labour');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('25000');

  const metrics = useMemo(
    () =>
      computeOrgMetrics({
        planId: activeOrg.planId,
        leads: orgLeads,
        invoices: orgInvoices,
        payments: orgPayments,
        expenses: orgExpenses,
        employees: orgEmployees,
        feedbacks: orgFeedbacks,
      }),
    [activeOrg.planId, orgLeads, orgInvoices, orgPayments, orgExpenses, orgEmployees, orgFeedbacks]
  );

  if (!roleDef.canViewFinance) {
    return (
      <AppShell>
        <div className="py-12">
          <RestrictedAccessNotice
            moduleName="Finance, Invoicing & Accounting"
            currentRoleLabel={roleDef.label}
            onSwitchToAdmin={() => switchRole('org_admin')}
          />
        </div>
      </AppShell>
    );
  }

  const filteredInvoices = orgInvoices.filter(
    (inv) => statusFilter === 'All' || inv.status === statusFilter
  );

  const openPaymentModal = (inv: Invoice) => {
    const out = getInvoiceOutstanding(inv, orgPayments);
    setPayInvoice(inv);
    setPayAmount(String(out));
    setPayRef(`NEFT-${inv.invoiceNumber}`);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-pine">
              Finance, Invoicing &amp; Accounting
            </h1>
            <p className="mt-0.5 text-xs text-slate-muted">
              Tracks invoiced totals, collected payments, recognized revenue, expenses, and net profit.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setExpOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Log Expense
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setInvClientId(orgClients[0]?.id ?? '');
                setNewInvOpen(true);
              }}
            >
              <ReceiptIndianRupee className="h-3.5 w-3.5" />
              Create Invoice
            </Button>
          </div>
        </div>

        {/* Accounting Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Invoiced"
            value={formatINR(metrics.totalInvoiced)}
            sublabel={`Total billed across ${orgInvoices.length} invoices`}
          />
          <StatCard
            label="Payments Collected"
            value={formatINR(metrics.paymentsCollected)}
            sublabel="Actual cash received from clients"
          />
          <StatCard
            label="Outstanding Balance"
            value={formatINR(metrics.outstandingBalance)}
            sublabel={`Unpaid total (${formatINR(metrics.overdueAmount)} overdue)`}
          />
          <StatCard
            label="Recognized Revenue"
            value={formatINR(metrics.recognizedRevenue)}
            sublabel={`Earned from paid or delivered work (Expenses: ${formatINR(metrics.totalExpenses)})`}
          />
          <StatCard
            label="Net Profit & Margin"
            value={formatINR(metrics.profit)}
            sublabel={`Recognized revenue minus expenses (${formatPct(metrics.profitMarginPct)})`}
            highlight
          />
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('invoices')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                activeTab === 'invoices' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
              }`}
            >
              Invoices &amp; Payments ({orgInvoices.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('expenses')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                activeTab === 'expenses' ? 'bg-pine text-white' : 'text-slate-muted hover:text-pine'
              }`}
            >
              Operating Expenses ({orgExpenses.length})
            </button>
          </div>

          {activeTab === 'invoices' && (
            <select
              aria-label="Filter invoices by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-pine"
            >
              <option value="All">All Invoice Statuses</option>
              {['Sent', 'Partially Paid', 'Paid', 'Overdue'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>

        {activeTab === 'invoices' ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-ivory/80 text-[11px] uppercase tracking-wide text-slate-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Invoice #</th>
                    <th className="px-4 py-3 font-semibold">Client &amp; Milestone</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 text-right font-semibold">Total</th>
                    <th className="px-4 py-3 text-right font-semibold">Paid</th>
                    <th className="px-4 py-3 text-right font-semibold">Outstanding</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((inv) => {
                    const client = orgClients.find((c) => c.id === inv.clientId);
                    const paid = getInvoicePaidAmount(inv.id, orgPayments);
                    const outstanding = getInvoiceOutstanding(inv, orgPayments);

                    return (
                      <tr key={inv.id} className="hover:bg-ivory/40">
                        <td className="px-4 py-3 font-semibold text-pine">{inv.invoiceNumber}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-pine">{client?.companyName ?? 'Client'}</div>
                          <div className="text-[11px] text-slate-muted">{inv.title}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatDateShort(inv.dueDate)}
                          {inv.daysOverdue > 0 && inv.status === 'Overdue' && (
                            <div className="text-[11px] font-semibold text-red-700">
                              {inv.daysOverdue}d overdue
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-pine tabular-nums">
                          {formatINR(inv.totalAmount)}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-700 tabular-nums">
                          {formatINR(paid)}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-pine tabular-nums">
                          {formatINR(outstanding)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge tone={toneForStatus(inv.status)}>{inv.status}</StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {outstanding > 0 ? (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => openPaymentModal(inv)}
                            >
                              Record Payment
                            </Button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-ivory/80 text-[11px] uppercase tracking-wide text-slate-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                    <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orgExpenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="px-4 py-3 text-slate-600">{formatDateShort(exp.incurredAt)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge>{exp.category}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 font-medium text-pine">{exp.description}</td>
                      <td className="px-4 py-3 text-right font-semibold text-pine tabular-nums">
                        {formatINR(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Create Invoice Modal */}
      <ModalDialog
        open={newInvOpen}
        onClose={() => setNewInvOpen(false)}
        title="Create Customer Invoice"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            generateInvoice({
              clientId: invClientId,
              title: invTitle || 'Milestone Invoice',
              type: invType,
              amount: Math.max(500, Number(invAmount) || 60000),
              dueDate: invDue,
            });
            setNewInvOpen(false);
            setInvTitle('');
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Client</span>
            <select
              value={invClientId}
              onChange={(e) => setInvClientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
            >
              {orgClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Milestone Title</span>
            <input
              required
              value={invTitle}
              onChange={(e) => setInvTitle(e.target.value)}
              placeholder="e.g., 50% Advance Kickoff Milestone"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="text-xs font-medium text-pine">Type</span>
              <select
                value={invType}
                onChange={(e) => setInvType(e.target.value as 'advance' | 'final' | 'standard')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
              >
                <option value="advance">Advance</option>
                <option value="final">Final</option>
                <option value="standard">Standard</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Amount (₹)</span>
              <input
                type="number"
                required
                min={500}
                value={invAmount}
                onChange={(e) => setInvAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-pine">Due Date</span>
              <input
                type="date"
                required
                value={invDue}
                onChange={(e) => setInvDue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setNewInvOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Issue Invoice
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Record Payment Modal */}
      <ModalDialog
        open={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={`Record Payment — ${payInvoice?.invoiceNumber ?? ''}`}
        subtitle={payInvoice?.title}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!payInvoice) return;
            recordPayment({
              invoiceId: payInvoice.id,
              amount: Math.max(1, Number(payAmount) || 0),
              method: payMethod,
              reference: payRef,
            });
            setPayInvoice(null);
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Payment Amount (₹)</span>
            <input
              type="number"
              required
              min={1}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Payment Method (Simulated)</span>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as Payment['method'])}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
            >
              <option value="Bank Transfer (NEFT/RTGS)">Bank Transfer (NEFT/RTGS)</option>
              <option value="UPI">UPI</option>
              <option value="Corporate Card">Corporate Card</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Reference ID</span>
            <input
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setPayInvoice(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm Payment
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Log Expense Modal */}
      <ModalDialog
        open={expOpen}
        onClose={() => setExpOpen(false)}
        title="Log Operating Expense"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addExpense({
              category: expCat,
              description: expDesc,
              amount: Math.max(100, Number(expAmount) || 0),
            });
            setExpOpen(false);
            setExpDesc('');
          }}
          className="space-y-3.5"
        >
          <label className="block">
            <span className="text-xs font-medium text-pine">Category</span>
            <select
              value={expCat}
              onChange={(e) => setExpCat(e.target.value as Expense['category'])}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-pine"
            >
              <option value="Delivery Labour">Delivery Labour</option>
              <option value="Cloud & Software">Cloud &amp; Software</option>
              <option value="Contractor">Contractor</option>
              <option value="Operations">Operations</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Description</span>
            <input
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              placeholder="e.g., Frontend engineering sprint allocation"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pine">Amount (₹)</span>
            <input
              type="number"
              required
              min={100}
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-pine tabular-nums"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setExpOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Record Expense
            </Button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
};
