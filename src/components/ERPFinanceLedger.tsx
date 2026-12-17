import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  Check, 
  DollarSign, 
  TrendingUp, 
  FileText, 
  User, 
  Calendar, 
  AlertCircle,
  Clock,
  Filter,
  DollarSign as CoinsIcon
} from "lucide-react";
import { ERPInvoice, ERPTeacherPayroll } from "../types";

export const ERPFinanceLedger: React.FC = () => {
  const {
    users,
    erpInvoices,
    addERPInvoice,
    payERPInvoice,
    deleteERPInvoice,
    erpPayrolls,
    addERPTeacherPayroll,
    updateERPTeacherPayroll,
    deleteERPTeacherPayroll,
    triggerPushSimulation
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<"invoices" | "payroll">("invoices");

  // Invoice creation form states
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [invStudentId, setInvStudentId] = useState("");
  const [invCategory, setInvCategory] = useState<"Tuition Fee" | "Lab Fee" | "Athletics Fee" | "Library Fee" | "Exam Fee">("Tuition Fee");
  const [invAmount, setInvAmount] = useState(1500);
  const [invDueDate, setInvDueDate] = useState("2026-06-30");

  // Pay invoice modal states
  const [payInvoice, setPayInvoice] = useState<ERPInvoice | null>(null);
  const [payMethod, setPayMethod] = useState<"Credit Card" | "Bank Transfer" | "Digital Wallet">("Credit Card");

  // Payroll creation states
  const [showAddPayroll, setShowAddPayroll] = useState(false);
  const [payTeacherId, setPayTeacherId] = useState("");
  const [payMonth, setPayMonth] = useState("June 2026");
  const [payBase, setPayBase] = useState(4500);
  const [payAllow, setPayAllow] = useState(300);
  const [payDeduct, setPayDeduct] = useState(450);

  const students = users.filter((u) => u.role === "student");
  const teachers = users.filter((u) => u.role === "teacher");

  // Ensure defaults
  React.useEffect(() => {
    if (students.length > 0 && !invStudentId) {
      setInvStudentId(students[0].id);
    }
  }, [students, invStudentId]);

  React.useEffect(() => {
    if (teachers.length > 0 && !payTeacherId) {
      setPayTeacherId(teachers[0].id);
    }
  }, [teachers, payTeacherId]);

  // Financial Metrics calculations
  const totalInvoiced = erpInvoices.reduce((acc, curr) => acc + curr.amount, 0);
  const totalCollected = erpInvoices.filter(i => i.status === "Paid").reduce((acc, curr) => acc + curr.amount, 0);
  const totalOutstanding = erpInvoices.filter(i => i.status !== "Paid").reduce((acc, curr) => acc + curr.amount, 0);
  const collectionRate = totalInvoiced > 0 ? (totalCollected / totalInvoiced) * 100 : 100;

  const handleIssueInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invStudentId || invAmount <= 0) return;

    const studentUser = users.find(u => u.id === invStudentId);
    if (!studentUser) return;

    addERPInvoice({
      studentId: invStudentId,
      studentName: studentUser.name,
      category: invCategory,
      amount: invAmount,
      dueDate: invDueDate
    });

    setShowAddInvoice(false);
  };

  const handleProcessInvoicePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoice) return;

    const txnId = `TXN-${Math.floor(100000000 + Math.random() * 900000000)}`;
    payERPInvoice(payInvoice.id, payMethod, txnId);
    setPayInvoice(null);
  };

  const handleCreatePayrollDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTeacherId || payBase <= 0) return;

    const teacherUser = users.find(u => u.id === payTeacherId);
    if (!teacherUser) return;

    addERPTeacherPayroll({
      teacherId: payTeacherId,
      teacherName: teacherUser.name,
      month: payMonth,
      baseSalary: payBase,
      allowances: payAllow,
      deductions: payDeduct
    });

    setShowAddPayroll(false);
    triggerPushSimulation("💼 Payroll Created", `Staged June payroll draft for ${teacherUser.name}`);
  };

  return (
    <div className="space-y-6" id="erp-finance-ledger">
      
      {/* FINANCIAL OVERVIEW STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="finance-stats-grid">
        <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Billed Receivables</span>
          <span className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
            ${totalInvoiced.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-550 flex items-center gap-1 mt-1 font-semibold">
            <TrendingUp className="h-3 w-3 text-emerald-500" /> Active ledger invoices
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Collections</span>
          <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1 block">
            ${totalCollected.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-550 flex items-center gap-1 mt-1 font-semibold">
            <Check className="h-3 w-3 text-emerald-500 font-bold" /> Settled fee credits
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Outstanding Arrears</span>
          <span className="text-2xl font-black font-mono text-orange-600 dark:text-orange-400 mt-1 block">
            ${totalOutstanding.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-550 flex items-center gap-1 mt-1 font-semibold">
            <Clock className="h-3 w-3 text-orange-500" /> Pending invoices
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Collection Rate</span>
          <span className="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1 block">
            {collectionRate.toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-550 flex items-center gap-1 mt-1 font-semibold">
            <TrendingUp className="h-3 w-3 text-indigo-500" /> Billed revenue conversions
          </span>
        </div>
      </div>

      {/* SUB MENU SWAP */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-805 pb-1">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveSubTab("invoices")}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeSubTab === "invoices"
                ? "border-emerald-550 text-emerald-700 dark:text-emerald-400"
                : "border-transparent text-slate-450 hover:text-slate-750"
            }`}
          >
            💳 Student Billing & Fees ({erpInvoices.length})
          </button>
          <button
            onClick={() => setActiveSubTab("payroll")}
            className={`px-4 py-2 text-xs font-black uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeSubTab === "payroll"
                ? "border-emerald-550 text-emerald-700 dark:text-emerald-400"
                : "border-transparent text-slate-450 hover:text-slate-750"
            }`}
          >
            💰 Faculty Payroll & Incomes ({erpPayrolls.length})
          </button>
        </div>

        <div>
          {activeSubTab === "invoices" ? (
            <button
              onClick={() => setShowAddInvoice(!showAddInvoice)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-emerald-950/20"
            >
              <Plus className="h-3.5 w-3.5" /> Issue Fee Invoice
            </button>
          ) : (
            <button
              onClick={() => setShowAddPayroll(!showAddPayroll)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-emerald-950/20"
            >
              <Plus className="h-3.5 w-3.5" /> Create Payroll Entry
            </button>
          )}
        </div>
      </div>

      {/* 1. FEES INVOICE SECTION */}
      {activeSubTab === "invoices" && (
        <div className="space-y-4">
          {/* ADD INVOICE DRAWER */}
          {showAddInvoice && (
            <form onSubmit={handleIssueInvoice} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-4 animate-fade-in" id="issue-invoice-form">
              <div className="md:col-span-5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <span className="text-xs font-black text-slate-750 dark:text-slate-350 uppercase tracking-widest">Bill Student Fee Statement</span>
              </div>
              
              <div className="md:col-span-2">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Student Account</label>
                <select
                  value={invStudentId}
                  onChange={(e) => setInvStudentId(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.studentInfo?.grade} • Roll {s.studentInfo?.rollNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Billing Category</label>
                <select
                  value={invCategory}
                  onChange={(e) => setInvCategory(e.target.value as any)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                >
                  <option value="Tuition Fee">Tuition Fee</option>
                  <option value="Lab Fee">Laboratory Fee</option>
                  <option value="Athletics Fee">Athletics & Club Fee</option>
                  <option value="Library Fee">Library Access Fee</option>
                  <option value="Exam Fee">National Exam Fee</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Amount ($)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={invAmount}
                  onChange={(e) => setInvAmount(Number(e.target.value))}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Payment Due Date</label>
                <input
                  type="date"
                  required
                  value={invDueDate}
                  onChange={(e) => setInvDueDate(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                />
              </div>

              <div className="md:col-span-5 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddInvoice(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Issue Invoice Statement
                </button>
              </div>
            </form>
          )}

          {/* INVOICES LIST TABLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-150 dark:border-slate-800">
                  <th className="py-2.5 px-4">Invoice ID / Date</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Due Date</th>
                  <th className="py-2.5 px-4">Amount</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                {erpInvoices.map((inv) => (
                  <tr key={inv.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold block text-slate-800 dark:text-white uppercase">{inv.id}</span>
                      <span className="text-[10px] text-slate-400 font-mono">Issued: {inv.issuedDate}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                      {inv.studentName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-350">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-slate-400" /> {inv.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {inv.dueDate}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-slate-900 dark:text-white">
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        inv.status === "Paid"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : inv.status === "Overdue"
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                          : "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.status !== "Paid" && (
                          <button
                            onClick={() => setPayInvoice(inv)}
                            className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold uppercase px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          onClick={() => {
                            deleteERPInvoice(inv.id);
                            triggerPushSimulation("🗑️ Statement Cleared", `Purged invoice ledger line for $${inv.amount}`);
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. FACULTY PAYROLL SECTION */}
      {activeSubTab === "payroll" && (
        <div className="space-y-4">
          {/* ADD PAYROLL DRAWER */}
          {showAddPayroll && (
            <form onSubmit={handleCreatePayrollDraft} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-4 animate-fade-in" id="create-payroll-form">
              <div className="md:col-span-5 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <span className="text-xs font-black text-slate-750 dark:text-slate-350 uppercase tracking-widest">Stage Faculty Salary Ledger Row</span>
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Faculty Member</label>
                <select
                  value={payTeacherId}
                  onChange={(e) => setPayTeacherId(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.teacherInfo?.department || "Faculty"})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Payroll Cycle Month</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. July 2026"
                  value={payMonth}
                  onChange={(e) => setPayMonth(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Base Salary ($)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={payBase}
                  onChange={(e) => setPayBase(Number(e.target.value))}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Allowances ($)</label>
                <input
                  type="number"
                  min={0}
                  value={payAllow}
                  onChange={(e) => setPayAllow(Number(e.target.value))}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Taxes / Deductions ($)</label>
                <input
                  type="number"
                  min={0}
                  value={payDeduct}
                  onChange={(e) => setPayDeduct(Number(e.target.value))}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold font-mono"
                />
              </div>

              <div className="md:col-span-5 flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddPayroll(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                >
                  Generate Payroll Draft
                </button>
              </div>
            </form>
          )}

          {/* PAYROLL DESK TABLE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-150 dark:border-slate-800">
                  <th className="py-2.5 px-4">Faculty Member</th>
                  <th className="py-2.5 px-4">Cycle Month</th>
                  <th className="py-2.5 px-4">Gross Figures</th>
                  <th className="py-2.5 px-4">Deductions</th>
                  <th className="py-2.5 px-4">Net Payout</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Administration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                {erpPayrolls.map((p) => {
                  const netPay = p.baseSalary + p.allowances - p.deductions;
                  return (
                    <tr key={p.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {p.teacherName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-650 dark:text-indigo-400">
                        {p.month}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">
                        Base: ${p.baseSalary} <br />
                        Allow: +${p.allowances}
                      </td>
                      <td className="py-3.5 px-4 text-rose-500 font-mono font-bold">
                        -${p.deductions}
                      </td>
                      <td className="py-3.5 px-4 text-slate-900 dark:text-white font-mono font-black">
                        ${netPay.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          p.status === "Paid"
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                            : p.status === "Released"
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        }`}>
                          {p.status}
                        </span>
                        {p.status === "Paid" && p.transactionId && (
                          <span className="text-[8px] font-mono text-slate-400 block mt-0.5">{p.transactionId}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {p.status === "Draft" && (
                            <button
                              onClick={() => {
                                updateERPTeacherPayroll(p.id, { status: "Released" });
                                triggerPushSimulation("✉️ Payslip Released", `June salary slips compiled and notified to ${p.teacherName}`);
                              }}
                              className="bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase px-2 py-1 rounded"
                            >
                              Release
                            </button>
                          )}
                          {p.status === "Released" && (
                            <button
                              onClick={() => {
                                updateERPTeacherPayroll(p.id, { status: "Paid" });
                                triggerPushSimulation("💸 Payroll Processed", `Deposited salaries net of $${netPay} to ${p.teacherName}`);
                              }}
                              className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase px-2 py-1 rounded"
                            >
                              Process Pay
                            </button>
                          )}
                          <button
                            onClick={() => {
                              deleteERPTeacherPayroll(p.id);
                              triggerPushSimulation("🗑️ Payroll Erased", `Removed payroll ledger record for teacher.`);
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer animate-fade-in"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROCESS PAYMENT OVERLAY MODAL */}
      {payInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
              💳 Manual payment console
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Processing fees payment for <strong className="text-slate-800 dark:text-slate-200">{payInvoice.studentName}</strong>. This registers the transaction into the global ledger immediately.
            </p>

            <form onSubmit={handleProcessInvoicePayment} className="space-y-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-black block">Bill Summary</span>
                <span className="text-xs text-slate-750 dark:text-slate-200 block font-semibold mt-1">{payInvoice.category} Statement</span>
                <span className="text-xl font-black font-mono text-emerald-600 mt-1 block">${payInvoice.amount} USD</span>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Select Ledger Channel</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-lg text-xs font-semibold"
                >
                  <option value="Credit Card">Credit Card Processing</option>
                  <option value="Bank Transfer">Direct Wire/ACH Transfer</option>
                  <option value="Digital Wallet">Digital Wallet (Apple/Google Pay)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-805">
                <button
                  type="button"
                  onClick={() => setPayInvoice(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Close Console
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer uppercase transition-all"
                >
                  Confirm Cash Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
