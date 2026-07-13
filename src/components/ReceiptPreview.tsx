import React from 'react';
import { PayerInfo, TransactionInfo, SlipVerificationResult } from '../types';
import { bahttext } from '../utils/bahttext';
import { Printer, CheckCircle, RotateCcw, Save } from 'lucide-react';

interface ReceiptPreviewProps {
  payerInfo: PayerInfo;
  transactionInfo: TransactionInfo;
  verificationResult?: SlipVerificationResult | null;
  bookNo?: string;
  receiptNo?: string;
  onReset: () => void;
  onConfirmSubmit: () => void;
  isSubmitting?: boolean;
  isConfirmed?: boolean;
}

export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  payerInfo,
  transactionInfo,
  verificationResult,
  bookNo = 'KU-2569/05',
  receiptNo = 'R-00412',
  onReset,
  onConfirmSubmit,
  isSubmitting = false,
  isConfirmed = false
}) => {
  const currentThaiDate = () => {
    const today = new Date();
    const MONTHS_THAI_FULL = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];
    return `${today.getDate()} ${MONTHS_THAI_FULL[today.getMonth()]} พ.ศ. ${today.getFullYear() + 543}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const bahtTextString = bahttext(transactionInfo.totalAmount);

  // Logo assets
  const kuLogoInCircle = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAU_wWMg_9AwTPQUPcFsVmWFqut1YqjdEEL7KvBJkqf15pzf9JJZxg8EIzXx0RKvcy4EUk3_-bK7qGGS2YU86BGrjqaWH74LPp20eUlqFFbpOMJGNHAw8zSeocZhSYHxyF4KT7L56L3Myrzpmn35D78RIJ7vuaLgcWAuWYet1kPakri9H_HV2OWXISkqyX5eomdTgrhc1Q1IF_Or2LEgErzkdkByhFvY2AdYei_HUfKB8Z_J-tQ9fJ1DzK5DYt742eijVU';

  return (
    <div className="space-y-6" id="receipt-preview-container">
      {/* Dynamic printable styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt-card, #printable-receipt-card * {
            visibility: visible;
          }
          #printable-receipt-card {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
        }
      `}</style>

      {/* Top Notification banner */}
      {!isConfirmed ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" id="banner-confirm">
          <div>
            <p className="font-semibold">ขั้นตอนที่ 3: ตรวจสอบและบันทึกข้อมูล</p>
            <p className="text-xs text-amber-700/90 mt-0.5">กรุณาตรวจทานความถูกต้องด้านล่าง หากถูกต้องแล้ว กด "ยืนยันการบันทึก" ข้อมูลจะถูกส่งให้เจ้าหน้าที่ตรวจสอบเพื่อออกเอกสารทางการ</p>
          </div>
          <button
            id="btn-confirm-submit"
            onClick={onConfirmSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/60 text-white font-medium rounded-lg text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                กำลังบันทึก...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                ยืนยันการบันทึกข้อมูล
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" id="banner-success">
          <div className="flex gap-2.5">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900">บันทึกข้อมูลสำเร็จแล้ว!</p>
              <p className="text-xs text-emerald-700/95 mt-0.5">ระบบได้ส่งข้อมูลของคุณและบันทึกใบเสร็จประวัติในฐานข้อมูลเรียบร้อยแล้ว คุณสามารถพิมพ์พรีวิวใบเสร็จนี้เก็บไว้ได้</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-print-receipt"
              onClick={handlePrint}
              className="px-4 py-2 bg-white border border-emerald-200 hover:bg-emerald-100/50 text-emerald-800 font-medium rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-700" />
              พิมพ์ใบเสร็จ (Print)
            </button>
            <button
              id="btn-restart-flow"
              onClick={onReset}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg text-xs shadow-sm transition-all flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ส่งข้อมูลใบเสร็จใหม่
            </button>
          </div>
        </div>
      )}

      {/* Official KU Receipt (ใบเสร็จรับเงิน) */}
      <div
        id="printable-receipt-card"
        className="bg-[#FAFAFA] border-2 border-slate-200 rounded-2xl p-6 sm:p-10 shadow-md max-w-3xl mx-auto font-sans text-slate-800 relative overflow-hidden"
      >
        {/* Background decorative KU Seal */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none">
          <img src={kuLogoInCircle} alt="KU Decorative Logo" className="w-[380px] h-[380px]" referrerPolicy="no-referrer" />
        </div>

        {/* Receipt Header Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-dashed border-slate-300 relative z-10">
          
          {/* Logo & KU info */}
          <div className="md:col-span-8 flex gap-4">
            <img
              id="receipt-ku-circle-logo"
              src={kuLogoInCircle}
              alt="KU Logo"
              className="w-16 h-16 shrink-0 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 leading-tight">มหาวิทยาลัยเกษตรศาสตร์</h2>
              <p className="text-xs font-semibold text-slate-700 leading-tight">สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์</p>
              <p className="text-[9px] text-slate-500 font-medium leading-none">Lifelong Learning Development Office, Kasetsart University</p>
              <p className="text-[10px] text-slate-500 leading-normal">
                50 ถนนงามวงศ์วาน แขวงลาดยาว เขตจตุจักร กรุงเทพฯ 10900<br />
                เลขประจำตัวผู้เสียภาษีอากร 0994000160759
              </p>
            </div>
          </div>

          {/* Book & Receipt numbers */}
          <div className="md:col-span-4 text-left md:text-right space-y-1 text-xs">
            <div className="flex justify-between md:justify-end md:gap-2">
              <span className="text-slate-500 font-medium">เล่มที่ / Book No.</span>
              <span className="font-bold text-slate-900">{bookNo}</span>
            </div>
            <div className="flex justify-between md:justify-end md:gap-2">
              <span className="text-slate-500 font-medium">เลขที่ / Receipt No.</span>
              <span className="font-bold text-emerald-800 text-sm">{receiptNo}</span>
            </div>
            <div className="flex justify-between md:justify-end md:gap-2 pt-1 border-t border-slate-200/60 md:border-t-0">
              <span className="text-slate-500 font-medium">วันที่ / Date</span>
              <span className="font-bold text-slate-900">{currentThaiDate()}</span>
            </div>
            {verificationResult?.transactionRef && (
              <div className="flex justify-between md:justify-end md:gap-2">
                <span className="text-slate-500 font-medium text-[10px]">เลขที่อ้างอิง / Ref No.</span>
                <span className="font-mono text-slate-800 text-[10px]">{verificationResult.transactionRef}</span>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="text-center py-5 relative z-10">
          <h1 className="text-xl font-bold tracking-wider text-slate-900">ใบเสร็จรับเงิน / RECEIPT</h1>
        </div>

        {/* Payer Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 text-xs border-b border-slate-200 relative z-10">
          <div className="space-y-1">
            <p className="text-slate-500 font-medium">ได้รับเงินจาก / Received From</p>
            <p className="text-sm font-bold text-slate-900">{payerInfo.name}</p>
            <p className="text-slate-600 font-medium">{payerInfo.department}</p>
            <p className="text-slate-500">โทร: {payerInfo.phone} | อีเมล: {payerInfo.email}</p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500 font-medium">ที่อยู่สำหรับออกใบเสร็จ / Billing Address</p>
            <p className="text-slate-700 leading-relaxed">
              {payerInfo.billingAddress || `กองกลาง มหาวิทยาลัยเกษตรศาสตร์ 50 ถนนงามวงศ์วาน แขวงลาดยาว เขตจตุจักร กรุงเทพฯ`}
            </p>
          </div>
        </div>

        {/* Receipt Table Items */}
        <div className="py-6 relative z-10" id="receipt-table-section">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                <th className="py-2.5 px-3 text-center w-12">ลำดับที่</th>
                <th className="py-2.5 px-3">รายการ / Description</th>
                <th className="py-2.5 px-3 text-right w-36">จำนวนเงิน / Amount (Baht)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 px-3 text-center text-slate-500 font-medium">1</td>
                <td className="py-3 px-3">
                  <p className="font-semibold text-slate-900">ค่าชำระ {transactionInfo.serviceType}</p>
                  {transactionInfo.otherServiceDetails && (
                    <p className="text-[10px] text-slate-500 mt-0.5">({transactionInfo.otherServiceDetails})</p>
                  )}
                  {transactionInfo.transferBank && (
                    <p className="text-[10px] text-slate-400 mt-0.5">ชำระผ่านช่องทาง: โอนเงินผ่าน {transactionInfo.transferBank}</p>
                  )}
                </td>
                <td className="py-3 px-3 text-right font-semibold text-slate-900 text-sm">
                  {transactionInfo.totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              {/* Empty padding spacer row */}
              <tr className="h-12">
                <td colSpan={3}></td>
              </tr>
              {/* Total Amount in Baht Text row */}
              <tr className="bg-slate-50/70 border-t border-slate-300 font-bold">
                <td className="py-2.5 px-3 text-slate-500" colSpan={2}>
                  จำนวนเงินตัวอักษร / Total in Words: <span className="text-emerald-800 font-semibold">{bahtTextString}</span>
                </td>
                <td className="py-2.5 px-3 text-right text-emerald-800 text-sm">
                  รวมเงิน / Total: {transactionInfo.totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer, Verification Stamps & Signatures */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-dashed border-slate-300 mt-6 relative z-10 text-xs">
          
          {/* Left: Info Note & Paid Channel */}
          <div className="space-y-3">
            <div className="bg-slate-100/80 rounded-lg p-3 text-[11px] text-slate-600 leading-relaxed border border-slate-200">
              <p className="font-semibold text-slate-700">การชำระเงินโอนได้รับการยืนยันความถูกต้อง</p>
              <p className="mt-0.5">
                • วันที่โอนเงิน: {transactionInfo.paymentDateTime.replace('T', ' ')} น.<br />
                • ธนาคาร: {transactionInfo.transferBank}<br />
                • สถานนะ: ✓ ตรวจสอบความถูกต้องเรียบร้อยแล้ว<br />
              </p>
            </div>
          </div>

          {/* Right: Signature Placeholder */}
          <div className="flex flex-col items-center justify-end text-center space-y-1.5 pt-4 md:pt-0">
            <div className="w-40 h-10 border-b border-slate-400 border-dashed relative flex items-center justify-center">
              {/* A beautiful simulated ink signature */}
              <span className="font-mono text-emerald-800 font-bold italic tracking-wide text-sm select-none opacity-85 rotate-[-4deg]">
                {payerInfo.name.split(' ')[0] ? `KU-Officer` : 'Verified'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">ผู้รับเงิน / Collector</p>
            <p className="text-[10px] text-slate-400">สำนักพัฒนาการเรียนรู้ตลอดชีวิต มหาวิทยาลัยเกษตรศาสตร์</p>
          </div>
        </div>

        {/* Official stamps */}
        <div className="absolute right-10 bottom-24 opacity-25 pointer-events-none select-none">
          <div className="w-24 h-24 rounded-full border-4 border-emerald-800 flex flex-col items-center justify-center text-center rotate-[-15deg]">
            <span className="text-[10px] font-bold text-emerald-800 tracking-tighter leading-none uppercase">OFFICIAL</span>
            <span className="text-xs font-black text-emerald-800 tracking-wider">RECEIVED</span>
            <span className="text-[9px] font-bold text-emerald-800 leading-none">KU-LIFELONG</span>
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      {!isConfirmed && (
        <div className="flex justify-between pt-6 border-t border-slate-100" id="receipt-preview-actions">
          <button
            id="btn-receipt-prev"
            type="button"
            onClick={onReset}
            className="px-5 py-2 border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
          >
            ย้อนกลับ
          </button>
          <button
            id="btn-receipt-confirm"
            type="button"
            onClick={onConfirmSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/60 text-white font-semibold rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isSubmitting ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการบันทึก (Confirm) ✓'}
          </button>
        </div>
      )}
    </div>
  );
};
export default ReceiptPreview;
