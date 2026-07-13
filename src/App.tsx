import React, { useState, useEffect } from 'react';
import { PayerInfo, TransactionInfo, SlipVerificationResult, Submission } from './types';
import { PayerForm } from './components/PayerForm';
import { TransactionForm } from './components/TransactionForm';
import { ReceiptPreview } from './components/ReceiptPreview';
import { AdminPanel } from './components/AdminPanel';
// @ts-ignore
import fisheriesLogo from './assets/images/regenerated_image_1783928271801.png';
import {
  Shield,
  FileCheck,
  CreditCard,
  UserCheck,
  Building,
  History,
  Lock,
  Sparkles,
  Award,
  ChevronRight,
  CheckCircle,
  RotateCcw,
  AlertCircle,
  Save
} from 'lucide-react';

const INITIAL_PAYER_INFO: PayerInfo = {
  name: '',
  department: '',
  phone: '',
  email: '',
  billingAddress: ''
};

const INITIAL_TX_INFO: TransactionInfo = {
  serviceType: '',
  otherServiceDetails: '',
  totalAmount: 0,
  paymentDateTime: '',
  transferBank: '',
  slipImageName1: '',
  slipImageName2: '',
  slipBase64_1: '',
  slipBase64_2: ''
};

export default function App() {
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [step, setStep] = useState<number>(1);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Form states
  const [payerInfo, setPayerInfo] = useState<PayerInfo>(INITIAL_PAYER_INFO);
  const [transactionInfo, setTransactionInfo] = useState<TransactionInfo>(INITIAL_TX_INFO);
  const [slipVerification, setSlipVerification] = useState<SlipVerificationResult | null>(null);

  // Submission persistence states
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);
  const [createdSubmission, setCreatedSubmission] = useState<Submission | null>(null);

  // Logo URLs
  const kuLogoInCircle = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAU_wWMg_9AwTPQUPcFsVmWFqut1YqjdEEL7KvBJkqf15pzf9JJZxg8EIzXx0RKvcy4EUk3_-bK7qGGS2YU86BGrjqaWH74LPp20eUlqFFbpOMJGNHAw8zSeocZhSYHxyF4KT7L56L3Myrzpmn35D78RIJ7vuaLgcWAuWYet1kPakri9H_HV2OWXISkqyX5eomdTgrhc1Q1IF_Or2LEgErzkdkByhFvY2AdYei_HUfKB8Z_J-tQ9fJ1DzK5DYt742eijVU';
  const kuLogoText = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSjiHgHzIGMiGn7ZbsdVhqmCqGRxOorcrjpijJ4ASP7lxQ0o3BJkMV-QbIf1Hoecf0Brzdj_exBa5LJFvXfJoKNGyuZZkmF0IKU9IGis-8jKRPiwlLjYELLU0bTG2GOnlH5ZFdHqy6yp3Rt9fyasS1bzF8NrzloyHOMJtpolqsRg0qR-TSNKmoyyxeAkz8r-522RNgVWvGx93gxStQ4xstngmbaYQssriJzKd_eqWvoidaQP7gDxnprD4yFGouxwBKms4';

  // Handle confirming and saving submission to server-side DB
  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        payerInfo,
        transactionInfo,
        verificationResult: slipVerification
      };

      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const submission = await res.json();
        setCreatedSubmission(submission);
        setIsConfirmed(true);
      } else {
        alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล โปรดลองใหม่อีกครั้ง');
      }
    } catch (err) {
      console.error('Error submitting payload:', err);
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetFlow = () => {
    setPayerInfo(INITIAL_PAYER_INFO);
    setTransactionInfo(INITIAL_TX_INFO);
    setSlipVerification(null);
    setCreatedSubmission(null);
    setIsConfirmed(false);
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#F0F4F2] font-sans antialiased flex flex-col" id="app-root">
      
      {/* Premium Header Bar with KU Branding */}
      <header className="bg-[#005D2E] text-white shadow-md relative overflow-hidden shrink-0" id="app-header">
        {/* Subtle decorative leafy/gold overlay */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-emerald-800/40 to-transparent pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          
          {/* Brand logos and titles */}
          <div className="flex items-center gap-3.5 sm:gap-4 select-none">
            {/* Round Green KU Shield */}
            <img
              id="header-ku-shield-logo"
              src={kuLogoInCircle}
              alt="KU Circle Logo"
              className="w-14 h-14 bg-white rounded-full p-0.5 object-contain shadow-sm border border-emerald-600 shrink-0"
              referrerPolicy="no-referrer"
            />
            
            {/* Divider line */}
            <div className="h-10 w-px bg-emerald-500/40 shrink-0"></div>

            {/* Department Info & Texts */}
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-white">ระบบยืนยันการชำระเงิน</p>
              <p className="text-[10px] text-emerald-200/80 font-semibold flex flex-col gap-0.5">
                <span className="flex items-center gap-1">
                  <Building className="w-3 h-3 text-[#E2B231]" />
                  สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์
                </span>
                <span className="text-[9px] text-emerald-300/85 font-medium pl-4 leading-none">
                  Lifelong Learning Development Office, Kasetsart University
                </span>
              </p>
            </div>

            {/* Dolphin Fisheries logo next to it if we want to honor the requested assets */}
            <img
              id="header-fisheries-logo"
              src={fisheriesLogo}
              alt="Fisheries Logo"
              className="w-11 h-11 object-contain shrink-0 hidden md:block opacity-90 ml-2"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* User / Admin Mode Toggle Control */}
          <div className="flex items-center gap-3" id="header-controls">
            <div className="flex bg-emerald-800/60 p-1 rounded-xl border border-emerald-600/30 text-xs">
              <button
                id="btn-toggle-payer"
                onClick={() => setIsAdminMode(false)}
                className={`px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  !isAdminMode
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>สำหรับบุคคลทั่วไป (โอนเงิน)</span>
              </button>
              <button
                id="btn-toggle-admin"
                onClick={() => setIsAdminMode(true)}
                className={`px-4 py-2 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isAdminMode
                    ? 'bg-[#E2B231] text-[#005D2E] shadow-sm'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>หน้าเจ้าหน้าที่ (Admin View)</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 relative z-10">
        
        {!isAdminMode ? (
          /* PAYER TRANSACTION PROCESS FLOW */
          <div className="max-w-4xl mx-auto space-y-6" id="payer-section">
            
            {/* Step progress bar header */}
            {!isConfirmed && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex items-center justify-between" id="payer-progress-bar">
                <div className="grid grid-cols-2 w-full max-w-lg mx-auto relative">
                  {/* Horizontal progress background line */}
                  <div className="absolute top-4 left-0 right-0 h-1 bg-slate-100 rounded z-0"></div>
                  <div
                    className="absolute top-4 left-0 h-1 bg-emerald-700 rounded z-0 transition-all duration-300"
                    style={{ width: `${((step - 1) / 1) * 100}%` }}
                  ></div>

                  {/* Step 1 indicator */}
                  <button
                    onClick={() => !isConfirmed && setStep(1)}
                    disabled={isConfirmed}
                    className="flex flex-col items-center gap-2 text-center relative z-10 focus:outline-none cursor-pointer"
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      step >= 1 ? 'bg-emerald-700 text-white shadow-sm' : 'bg-slate-100 text-slate-400'
                    }`}>
                      1
                    </div>
                    <span className={`text-[10px] sm:text-xs font-bold ${step >= 1 ? 'text-emerald-800' : 'text-slate-400'}`}>ข้อมูลผู้จ่ายเงิน</span>
                  </button>

                  {/* Step 2 indicator */}
                  <button
                    onClick={() => !isConfirmed && payerInfo.name && setStep(2)}
                    disabled={isConfirmed || !payerInfo.name}
                    className="flex flex-col items-center gap-2 text-center relative z-10 focus:outline-none cursor-pointer"
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      step >= 2 ? 'bg-emerald-700 text-white shadow-sm' : 'bg-slate-100 text-slate-400'
                    }`}>
                      2
                    </div>
                    <span className={`text-[10px] sm:text-xs font-bold ${step >= 2 ? 'text-emerald-800' : 'text-slate-400'}`}>แจ้งชำระเงิน & แนบสลิป</span>
                  </button>
                </div>
              </div>
            )}

            {/* Flow Card Component Selector */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm" id="flow-card-container">
              {isConfirmed ? (
                /* GORGEOUS SUCCESS CARD FOR THE USER */
                <div className="text-center space-y-6 py-6" id="success-flow-container">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-600 flex items-center justify-center rounded-full mx-auto shadow-sm border border-emerald-100 animate-bounce">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-bold text-xl text-slate-800">บันทึกข้อมูลแจ้งชำระเงินสำเร็จแล้ว!</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                      ขอบคุณสำหรับการแจ้งชำระเงิน ระบบได้ทำการจัดเก็บหลักฐานของท่านเรียบร้อยแล้ว 
                      เจ้าหน้าที่ฝ่ายการเงิน สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์ 
                      จะทำการตรวจสอบความถูกต้องของยอดโอนและหลักฐานสลิป เพื่อดำเนินการอนุมัติและออกใบเสร็จรับเงินต่อไป
                    </p>
                  </div>

                  {/* Summary table */}
                  <div className="bg-slate-50 rounded-2xl p-5 text-xs max-w-md mx-auto text-left border border-slate-100 space-y-3 shadow-inner">
                    <p className="font-bold text-slate-700 border-b border-slate-200 pb-2 text-[11px] uppercase tracking-wider">สรุปรายละเอียดธุรกรรมแจ้งโอน:</p>
                    <div className="grid grid-cols-3 gap-y-2.5 text-slate-600">
                      <span className="font-medium text-slate-400">ผู้ชำระเงิน:</span>
                      <span className="col-span-2 font-semibold text-slate-800">{payerInfo.name}</span>
                      
                      <span className="font-medium text-slate-400">ประเภทบริการ:</span>
                      <span className="col-span-2 font-semibold text-slate-800">{transactionInfo.serviceType}</span>
                      
                      <span className="font-medium text-slate-400">จำนวนเงินแจ้งโอน:</span>
                      <span className="col-span-2 font-black text-emerald-800 text-sm">{transactionInfo.totalAmount.toLocaleString('th-TH')} บาท</span>
                      
                      <span className="font-medium text-slate-400">ธนาคารปลายทาง:</span>
                      <span className="col-span-2 font-semibold text-slate-800">{transactionInfo.transferBank}</span>

                      <span className="font-medium text-slate-400">วันเวลาที่โอนเงิน:</span>
                      <span className="col-span-2 font-semibold text-slate-800">{transactionInfo.paymentDateTime.replace('T', ' ')} น.</span>
                      
                      {transactionInfo.slipImageName1 && (
                        <>
                          <span className="font-medium text-slate-400">ชื่อไฟล์สลิปหลักฐาน:</span>
                          <span className="col-span-2 font-mono text-[10px] break-all text-slate-500">{transactionInfo.slipImageName1}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      id="btn-success-reset-flow"
                      onClick={handleResetFlow}
                      className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      แจ้งชำระเงินรายการอื่นเพิ่ม
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {step === 1 && (
                    <PayerForm
                      data={payerInfo}
                      onChange={setPayerInfo}
                      onNext={() => setStep(2)}
                    />
                  )}

                  {step === 2 && (
                    <TransactionForm
                      payerName={payerInfo.name}
                      data={transactionInfo}
                      onChange={setTransactionInfo}
                      onPrev={() => setStep(1)}
                      onNext={(verification) => {
                        if (verification) {
                          setSlipVerification(verification);
                        }
                        setShowConfirmModal(true);
                      }}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          /* ADMIN AUDITING & VERIFICATION INTERFACE */
          <div className="space-y-6" id="admin-section">
            <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-base sm:text-lg">ระบบควบคุมตรวจสอบสำหรับเจ้าหน้าที่ (Admin Dashboard)</h2>
                  <p className="text-xs text-slate-400">ตรวจสอบความถูกต้องของสลิปที่โอนเข้ามา ดำเนินการอนุมัติเพื่อออกใบเสร็จรับเงินทางการ</p>
                </div>
              </div>
              
              <button
                id="btn-admin-view-payer"
                onClick={() => setIsAdminMode(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>กลับไปหน้ายื่นสลิปชำระเงิน</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <AdminPanel onBackToUser={() => setIsAdminMode(false)} />
          </div>
        )}
      </main>

      {/* Confirmation Popup Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" id="user-confirm-modal">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl overflow-hidden flex flex-col transform transition-all">
            {/* Modal Header */}
            <div className="bg-[#005D2E] text-white p-4 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-1.5">
                <Save className="w-5 h-5 text-[#E2B231]" />
                ยืนยันการแจ้งชำระเงิน
              </h3>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="p-1 text-emerald-200 hover:text-white bg-emerald-800/60 rounded-lg cursor-pointer transition-all"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 flex items-center justify-center rounded-full mx-auto shadow-sm border border-amber-100">
                <AlertCircle className="w-6 h-6 animate-pulse" />
              </div>
              
              <div className="text-center space-y-2">
                <p className="font-bold text-slate-800 text-sm">คุณยืนยันต้องการแจ้งชำระเงินรายการนี้ใช่หรือไม่?</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  โปรดตรวจสอบความถูกต้องของข้อมูลทั้งหมดและรูปสลิปให้เรียบร้อย 
                  เมื่อส่งข้อมูลแล้ว เจ้าหน้าที่ฝ่ายการเงินจะเข้าตรวจเช็คหลักฐานเพื่ออนุมัติและดำเนินการออกใบเสร็จต่อไป
                </p>
              </div>

              {/* Minimal summary info */}
              <div className="bg-slate-50 rounded-xl p-4 text-[11px] text-slate-600 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">ผู้ชำระเงิน:</span>
                  <span className="font-bold text-slate-700">{payerInfo.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ยอดเงินโอน:</span>
                  <span className="font-bold text-emerald-700">{transactionInfo.totalAmount.toLocaleString('th-TH')} บาท</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ธนาคาร:</span>
                  <span className="font-bold text-slate-700">{transactionInfo.transferBank}</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 border-t border-slate-100 p-4 flex justify-end gap-2 shrink-0">
              <button
                id="btn-confirm-cancel"
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold rounded-lg text-xs cursor-pointer transition-all disabled:opacity-50"
              >
                ยกเลิก
              </button>
              
              <button
                id="btn-confirm-ok"
                type="button"
                onClick={async () => {
                  await handleConfirmSubmit();
                  setShowConfirmModal(false);
                }}
                disabled={isSubmitting}
                className="px-5 py-2 bg-[#005D2E] hover:bg-emerald-800 text-white font-bold rounded-lg text-xs cursor-pointer transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังบันทึก...
                  </>
                ) : (
                  <>
                    <span>ยืนยันการส่งข้อมูล</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Aesthetic Footer with KU guidelines */}
      <footer className="bg-slate-800 text-slate-400 text-xs py-6 border-t border-slate-700 shrink-0 mt-auto" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={kuLogoInCircle} alt="KU Seal" className="w-8 h-8 opacity-40 grayscale" referrerPolicy="no-referrer" />
            <div className="space-y-0.5">
              <p className="font-bold text-slate-300">สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์</p>
              <p className="text-[10px] text-slate-400 font-medium">Lifelong Learning Development Office, Kasetsart University</p>
              <p className="text-[10px] text-slate-500">© 2026 Kasetsart University. All rights reserved.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[10px]" id="footer-notes">
            <span className="text-slate-500">•</span>
            <span>ข้อมูลถูกต้องตามระเบียบพัสดุและวิเคราะห์ใบเสร็จทางการ</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
