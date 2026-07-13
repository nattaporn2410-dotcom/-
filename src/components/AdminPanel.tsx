import React, { useState, useEffect } from 'react';
import { Submission } from '../types';
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  FileSpreadsheet,
  TrendingUp,
  CreditCard,
  Users,
  MessageSquare,
  ChevronRight,
  Info,
  RefreshCw,
  ArrowDown,
  Printer
} from 'lucide-react';
import { bahttext } from '../utils/bahttext';
import { ReceiptPreview } from './ReceiptPreview';

interface AdminPanelProps {
  onBackToUser: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToUser }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [showReceiptFor, setShowReceiptFor] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/submissions');
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data);
      }
    } catch (err) {
      console.error('Error fetching submissions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchSubmissions();
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    const handleLoginSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (email === 'eto.printing@gmail.com' && password === 'admin1234') {
        setIsLoggedIn(true);
        setLoginError('');
      } else {
        setLoginError('อีเมลหรือรหัสผ่านไม่ถูกต้อง โปรดตรวจสอบข้อมูลอีกครั้ง');
      }
    };

    return (
      <div className="max-w-md mx-auto my-12 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-fade-in" id="admin-login-card">
        <div className="bg-emerald-800 text-white p-6 text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-700/50 text-white flex items-center justify-center rounded-full mx-auto shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg">เข้าสู่ระบบตรวจสอบสำหรับเจ้าหน้าที่</h3>
          <p className="text-xs text-emerald-100/80 leading-relaxed">
            ระบบยืนยันการชำระเงิน <br />
            สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="p-6 space-y-4" id="admin-login-form">
          {loginError && (
            <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 text-rose-800 text-xs flex gap-2" id="login-error-alert">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">อีเมลเจ้าหน้าที่ (E-mail)</label>
            <input
              id="input-login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="eto.printing@gmail.com"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700/10 focus:border-emerald-700 bg-white text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">รหัสผ่าน (Password)</label>
            <input
              id="input-login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-700/10 focus:border-emerald-700 bg-white text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="text-center py-1">
            <span className="text-[11px] text-slate-400">ต้องเข้าด้วย E-mail : eto.printing@gmail.com รหัสผ่าน admin1234</span>
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg shadow-sm text-xs transition-all cursor-pointer text-center"
          >
            เข้าสู่ระบบควบคุมตรวจสอบ
          </button>

          <button
            id="btn-login-back"
            type="button"
            onClick={onBackToUser}
            className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium rounded-lg text-xs transition-all cursor-pointer text-center"
          >
            กลับสู่ระบบแจ้งชำระเงินของลูกค้า
          </button>
        </form>
      </div>
    );
  }

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes })
      });

      if (res.ok) {
        const updated = await res.json();
        // Update in list
        setSubmissions(submissions.map(sub => sub.id === id ? updated : sub));
        setSelectedSub(updated);
        setAdminNotes('');
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  // Simulate exporting to Google Sheets / CSV
  const handleExportCSV = () => {
    if (submissions.length === 0) return;

    const headers = ['ID', 'Payer Name', 'Faculty/Department', 'Phone', 'Email', 'Service Type', 'Amount (Baht)', 'Date & Time', 'Bank', 'Status', 'CreatedAt', 'Book No', 'Receipt No'];
    const rows = submissions.map(sub => [
      sub.id,
      sub.payerInfo.name,
      sub.payerInfo.department,
      sub.payerInfo.phone,
      sub.payerInfo.email,
      sub.transactionInfo.serviceType,
      sub.transactionInfo.totalAmount,
      sub.transactionInfo.paymentDateTime,
      sub.transactionInfo.transferBank,
      sub.status,
      sub.createdAt,
      sub.bookNo || '',
      sub.receiptNo || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ku_payment_sheets_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations for dashboard counters
  const totalSubmissions = submissions.length;
  const approvedSubmissions = submissions.filter(s => s.status === 'approved');
  const pendingSubmissions = submissions.filter(s => s.status === 'pending');
  const totalRevenue = approvedSubmissions.reduce((sum, s) => sum + s.transactionInfo.totalAmount, 0);

  // Filter list
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.payerInfo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.payerInfo.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.payerInfo.phone.includes(searchTerm) ||
      sub.id.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' ? true : sub.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6" id="admin-panel-root">
      
      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="admin-stats-grid">
        {/* Total revenue */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow transition-all">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium uppercase tracking-wider">ยอดเงินที่ยืนยันแล้ว</p>
            <p className="text-sm sm:text-lg font-bold text-slate-800">{totalRevenue.toLocaleString('th-TH')} บาท</p>
          </div>
        </div>

        {/* Pending list */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow transition-all">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium uppercase tracking-wider">รอการตรวจสอบ</p>
            <p className="text-sm sm:text-lg font-bold text-slate-800">{pendingSubmissions.length} รายการ</p>
          </div>
        </div>

        {/* Total count */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow transition-all">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium uppercase tracking-wider">ธุรกรรมทั้งหมด</p>
            <p className="text-sm sm:text-lg font-bold text-slate-800">{totalSubmissions} รายการ</p>
          </div>
        </div>

        {/* Approved count */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow transition-all">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium uppercase tracking-wider">ตรวจสอบเสร็จสิ้น</p>
            <p className="text-sm sm:text-lg font-bold text-slate-800">{approvedSubmissions.length} รายการ</p>
          </div>
        </div>
      </div>

      {/* Main Table Grid Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="admin-table-card">
        
        {/* Table Filters Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">รายการตรวจสอบสลิปของเจ้าหน้าที่</h3>
            <span className="text-xs text-slate-400 font-mono">({filteredSubmissions.length} รายการ)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <input
                id="admin-search-input"
                type="text"
                placeholder="ค้นหาชื่อ, คณะ, หรือไอดี..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-4 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-600 transition-all w-full sm:w-56"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>

            {/* Filter Status */}
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50 text-xs">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1 rounded-md font-medium capitalize cursor-pointer ${
                    statusFilter === filter ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {filter === 'all' ? 'ทั้งหมด' : filter === 'pending' ? 'รอดำเนินการ' : filter === 'approved' ? 'อนุมัติแล้ว' : 'ปฏิเสธ'}
                </button>
              ))}
            </div>

            {/* Export Sheets Button */}
            <button
              id="btn-export-csv"
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>บันทึก Google Sheets (CSV)</span>
            </button>

            <button
              onClick={fetchSubmissions}
              className="p-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer"
              title="รีเฟรชข้อมูล"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Data List Table */}
        {isLoading ? (
          <div className="py-16 text-center space-y-3" id="admin-table-loading">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-slate-100 border-t-emerald-700 mx-auto"></div>
            <p className="text-xs text-slate-500 font-medium">กำลังโหลดข้อมูลผู้ส่งชำระเงิน...</p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="py-16 text-center text-slate-500" id="admin-table-empty">
            <Info className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold">ไม่พบรายการส่งชำระเงิน</p>
            <p className="text-xs text-slate-400 mt-1">ไม่มีข้อมูลที่ตรงตามข้อกำหนดการค้นหาหรือตัวกรองที่เลือก</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-600 border-collapse">
              <thead>
                <tr className="bg-slate-50/70 text-slate-500 font-bold border-b border-slate-100">
                  <th className="py-3 px-4">ผู้ชำระเงิน / คณะ</th>
                  <th className="py-3 px-4">ประเภทบริการ / ยอดโอน</th>
                  <th className="py-3 px-4">ธนาคาร / วันเวลาที่ชำระ</th>
                  <th className="py-3 px-4 text-center">สถานะ</th>
                  <th className="py-3 px-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredSubmissions.map((sub) => {
                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/50 transition-all">
                      {/* Name / Faculty */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{sub.payerInfo.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{sub.payerInfo.department}</p>
                        </div>
                      </td>

                      {/* Service / Amount */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="font-semibold text-slate-900">{sub.transactionInfo.serviceType}</p>
                          <p className="text-xs font-bold text-emerald-800 mt-0.5">
                            {sub.transactionInfo.totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท
                          </p>
                        </div>
                      </td>

                      {/* Bank / Date */}
                      <td className="py-3.5 px-4">
                        <div>
                          <p className="text-slate-700">{sub.transactionInfo.transferBank}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{sub.transactionInfo.paymentDateTime.replace('T', ' ')}</p>
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold text-[10px] ${
                          sub.status === 'approved' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : sub.status === 'rejected' 
                            ? 'bg-rose-100 text-rose-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {sub.status === 'approved' ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              อนุมัติแล้ว
                            </>
                          ) : sub.status === 'rejected' ? (
                            <>
                              <XCircle className="w-3 h-3" />
                              ปฏิเสธ
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              รอตรวจสอบ
                            </>
                          )}
                        </span>
                      </td>

                      {/* Eye / Action Details Button */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          id={`btn-view-${sub.id}`}
                          onClick={() => {
                            setSelectedSub(sub);
                            setAdminNotes(sub.adminNotes || '');
                          }}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-700 hover:text-white text-slate-700 font-medium rounded-lg text-xs flex items-center justify-center gap-1 ml-auto cursor-pointer transition-all border border-slate-200/50 hover:border-emerald-700"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>ดูรายละเอียด</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal Dialog for selected submission */}
      {selectedSub && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" id="admin-detail-modal">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base">รายละเอียดและพรีวิวเอกสารอ้างอิง: {selectedSub.id}</h3>
                <span className="text-xs text-slate-400 font-mono">[{new Date(selectedSub.createdAt).toLocaleDateString()}]</span>
              </div>
              <button
                id="btn-close-modal"
                onClick={() => setSelectedSub(null)}
                className="p-1 text-slate-400 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Left Side: Information details */}
                <div className="md:col-span-7 space-y-5">
                  
                  {/* Payer Card */}
                  <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">1. ข้อมูลผู้ชำระเงิน</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-400">ชื่อ-นามสกุล</p>
                        <p className="font-semibold text-slate-800 text-sm mt-0.5">{selectedSub.payerInfo.name}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">หน่วยงาน/คณะ</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{selectedSub.payerInfo.department}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">เบอร์โทรศัพท์</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{selectedSub.payerInfo.phone}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">อีเมล</p>
                        <p className="font-semibold text-slate-800 mt-0.5 break-all">{selectedSub.payerInfo.email}</p>
                      </div>
                      <div className="col-span-2 border-t border-slate-100 pt-2 mt-1">
                        <p className="text-slate-400">ที่อยู่จัดส่งใบเสร็จ</p>
                        <p className="font-medium text-slate-700 leading-relaxed mt-1">
                          {selectedSub.payerInfo.billingAddress || '(ใช้ที่อยู่ตามคณะ)'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Transaction info Card */}
                  <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/40 space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">2. ข้อมูลการโอนเงิน</h4>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-400">ประเภทบริการ</p>
                        <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedSub.transactionInfo.serviceType}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">ยอดชำระที่ระบุ</p>
                        <p className="font-bold text-emerald-800 text-sm mt-0.5">{selectedSub.transactionInfo.totalAmount.toLocaleString('th-TH')} บาท</p>
                      </div>
                      <div>
                        <p className="text-slate-400">ธนาคารต้นทาง</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{selectedSub.transactionInfo.transferBank}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">วันเวลาที่ระบุโอน</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{selectedSub.transactionInfo.paymentDateTime.replace('T', ' ')} น.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side: Slip Image preview & Actions */}
                <div className="md:col-span-5 space-y-5">
                  {/* Slip Image Card */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 text-center relative overflow-hidden flex flex-col justify-between min-h-[300px]">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">หลักฐานสลิปการชำระเงิน</h4>
                    {selectedSub.transactionInfo.slipBase64_1 ? (
                      <div className="flex-1 flex items-center justify-center">
                        <img
                          id="admin-detail-slip-image"
                          src={selectedSub.transactionInfo.slipBase64_1}
                          alt="Slip verification"
                          className="max-h-[320px] rounded-lg shadow border border-slate-200 object-contain mx-auto"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                        <Clock className="w-10 h-10 mb-2 stroke-1" />
                        <p className="text-xs font-medium">ไม่พบไฟล์รูปสลิป</p>
                      </div>
                    )}
                    {selectedSub.transactionInfo.slipImageName1 && (
                      <p className="text-[10px] text-slate-400 mt-2 font-mono break-all text-center">{selectedSub.transactionInfo.slipImageName1}</p>
                    )}
                  </div>

                  {/* Actions & Decision Panel */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">การดำเนินงานเจ้าหน้าที่</h4>
                    
                    {/* Status current indicator */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400">สถานะปัจจุบัน:</span>
                      <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        selectedSub.status === 'approved' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : selectedSub.status === 'rejected' 
                          ? 'bg-rose-100 text-rose-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {selectedSub.status === 'approved' ? 'อนุมัติแล้ว' : selectedSub.status === 'rejected' ? 'ปฏิเสธ' : 'รอตรวจสอบ'}
                      </span>
                    </div>

                    {/* Official number display if approved */}
                    {selectedSub.status === 'approved' && selectedSub.receiptNo && (
                      <div className="space-y-2">
                        <div className="bg-slate-50 border border-slate-200 p-2 rounded text-[11px] space-y-0.5">
                          <p className="text-slate-400 font-medium">เล่มที่เอกสาร: <span className="font-semibold text-slate-800">{selectedSub.bookNo}</span></p>
                          <p className="text-slate-400 font-medium">เลขที่ใบเสร็จ: <span className="font-semibold text-emerald-800">{selectedSub.receiptNo}</span></p>
                        </div>
                        <button
                          id="btn-admin-view-receipt"
                          type="button"
                          onClick={() => setShowReceiptFor(selectedSub)}
                          className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Printer className="w-3.5 h-3.5 text-emerald-700" />
                          พิมพ์/ดูใบเสร็จรับเงินทางการ
                        </button>
                      </div>
                    )}

                    {/* Officer notes input */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">หมายเหตุเจ้าหน้าที่ (ถ้ามี)</label>
                      <textarea
                        id="input-admin-notes"
                        rows={2}
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="กรอกเหตุผลการปฏิเสธ หรือหมายเหตุแจ้งผู้จ่ายเงิน"
                        className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white text-slate-800 placeholder-slate-400"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        id="btn-admin-reject"
                        type="button"
                        onClick={() => handleUpdateStatus(selectedSub.id, 'rejected')}
                        disabled={isUpdating}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300 text-rose-700 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        ปฏิเสธการโอน
                      </button>
                      <button
                        id="btn-admin-approve"
                        type="button"
                        onClick={() => handleUpdateStatus(selectedSub.id, 'approved')}
                        disabled={isUpdating}
                        className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        อนุมัติสลิป & ออกใบเสร็จ
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-end gap-2.5 shrink-0">
              <button
                id="btn-close-modal-footer"
                type="button"
                onClick={() => setSelectedSub(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg text-xs cursor-pointer transition-all"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Viewer Overlay Modal */}
      {showReceiptFor && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col z-[60] p-4 overflow-y-auto" id="admin-receipt-preview-overlay">
          <div className="bg-white rounded-2xl max-w-4xl w-full mx-auto shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-emerald-800 text-white p-4 flex justify-between items-center shrink-0">
              <span className="font-bold text-sm sm:text-base flex items-center gap-1.5">
                <Printer className="w-5 h-5 text-amber-400" />
                ใบเสร็จรับเงินทางการ (Official Receipt)
              </span>
              <button
                id="btn-close-admin-receipt"
                onClick={() => setShowReceiptFor(null)}
                className="px-4 py-1.5 bg-emerald-900 hover:bg-emerald-950 text-white rounded-lg text-xs cursor-pointer transition-all font-semibold"
              >
                ✕ ปิดหน้าต่างพรีวิว
              </button>
            </div>
            
            {/* Scrollable Container */}
            <div className="p-6 overflow-y-auto flex-1 bg-slate-100">
              <ReceiptPreview
                payerInfo={showReceiptFor.payerInfo}
                transactionInfo={showReceiptFor.transactionInfo}
                verificationResult={showReceiptFor.verificationResult}
                bookNo={showReceiptFor.bookNo}
                receiptNo={showReceiptFor.receiptNo}
                isConfirmed={true}
                onReset={() => setShowReceiptFor(null)}
                onConfirmSubmit={() => {}}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminPanel;
