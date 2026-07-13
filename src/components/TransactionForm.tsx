import React, { useRef, useState } from 'react';
import { TransactionInfo, SlipVerificationResult } from '../types';
import { generateMockSlip } from '../utils/mockSlipGenerator';
import {
  Upload,
  Calendar,
  CreditCard,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  ChevronRight,
  FileImage,
  Info,
  Save
} from 'lucide-react';

interface TransactionFormProps {
  payerName: string;
  data: TransactionInfo;
  onChange: (data: TransactionInfo) => void;
  onPrev: () => void;
  onNext: (verification?: SlipVerificationResult) => void;
}

export const SERVICE_TYPES = [
  'หนังสือ',
  'หนังสือปกแข็งงานวิจัย',
  'สติ๊กเกอร์',
  'ใบประกาศนียบัตร',
  'โบร์ชัวร์',
  'นามบัตร',
  'โปสเตอร์/ไวนิล',
  'อื่นๆ'
];

export const BANKS = [
  { id: 'ttb', name: 'ธนาคารทหารไทยธนชาต (ttb)' },
  { id: 'KBank', name: 'ธนาคารกสิกรไทย (KBank)' },
  { id: 'SCB', name: 'ธนาคารไทยพาณิชย์ (SCB)' },
  { id: 'BBL', name: 'ธนาคารกรุงเทพ (BBL)' },
  { id: 'KTB', name: 'ธนาคารกรุงไทย (KTB)' }
];

export const TransactionForm: React.FC<TransactionFormProps> = ({
  payerName,
  data,
  onChange,
  onPrev,
  onNext
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [activeSlipSlot, setActiveSlipSlot] = useState<1 | 2>(1);
  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const fileInputRef2 = useRef<HTMLInputElement>(null);

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof TransactionInfo, string>>>({});

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'totalAmount') {
      onChange({ ...data, [name]: parseFloat(value) || 0 });
    } else {
      onChange({ ...data, [name]: value });
    }
    if (formErrors[name as keyof TransactionInfo]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };

  const handleServiceSelect = (service: string) => {
    onChange({ ...data, serviceType: service });
    if (formErrors.serviceType) {
      setFormErrors({ ...formErrors, serviceType: '' });
    }
  };

  // Convert File to Base64
  const processFile = (file: File, slot: 1 | 2) => {
    if (!file.type.startsWith('image/')) {
      setFormErrors({ ...formErrors, slipImageName1: 'กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น (.png, .jpg, .jpeg)' });
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result as string;
      if (slot === 1) {
        onChange({
          ...data,
          slipImageName1: file.name,
          slipBase64_1: base64String
        });
      } else {
        onChange({
          ...data,
          slipImageName2: file.name,
          slipBase64_2: base64String
        });
      }
    };
  };

  // Click to generate a highly tailored mock slip
  const handleGenerateMockSlip = () => {
    if (!data.transferBank) {
      setFormErrors({ ...formErrors, transferBank: 'กรุณาเลือกธนาคารก่อนเพื่อจำลองสลิป' });
      return;
    }
    if (data.totalAmount <= 0) {
      setFormErrors({ ...formErrors, totalAmount: 'กรุณากรอกจำนวนเงินมากกว่า 0 ก่อนเพื่อจำลองสลิป' });
      return;
    }
    if (!data.paymentDateTime) {
      setFormErrors({ ...formErrors, paymentDateTime: 'กรุณาระบุวันเวลาโอนเงินก่อนเพื่อจำลองสลิป' });
      return;
    }

    const selectedBankObj = BANKS.find(b => b.name === data.transferBank);
    const bankId = (selectedBankObj?.id || 'ttb') as any;

    const mockBase64 = generateMockSlip({
      bank: bankId,
      amount: data.totalAmount,
      senderName: payerName || 'ผู้ชำระเงินจำลอง',
      dateTime: data.paymentDateTime
    });

    if (mockBase64) {
      onChange({
        ...data,
        slipImageName1: `สลิปจำลอง_${bankId}_${data.totalAmount}บาท.png`,
        slipBase64_1: mockBase64
      });
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0], activeSlipSlot);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, slot: 1 | 2) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0], slot);
    }
  };

  const validateForm = () => {
    const errors: Partial<Record<keyof TransactionInfo, string>> = {};
    if (!data.serviceType) errors.serviceType = 'กรุณาเลือกประเภทบริการ';
    if (data.totalAmount <= 0) errors.totalAmount = 'ยอดเงินต้องมากกว่า 0 บาท';
    if (!data.paymentDateTime) errors.paymentDateTime = 'กรุณากรอกวันเวลาที่ชำระเงิน';
    if (!data.transferBank) errors.transferBank = 'กรุณาเลือกธนาคาร';
    if (!data.slipBase64_1) errors.slipImageName1 = 'กรุณาอัปโหลดหลักฐานการโอนเงิน (สลิปที่ 1)';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onNext();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" id="transaction-form">
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-emerald-800 text-sm flex gap-3">
        <CreditCard className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" id="tx-form-cc-icon" />
        <div>
          <p className="font-semibold">ขั้นตอนที่ 2: รายละเอียดธุรกรรมและการโอนเงิน</p>
          <p className="text-xs text-emerald-700/90 mt-0.5">ระบุรายละเอียดสิ่งของหรือบริการที่ชำระเงิน พร้อมอัปโหลดสลิปหลักฐานการโอนเพื่อตรวจสอบ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tx-form-grid">
        {/* Left Side: Input Form */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* ประเภทบริการที่ชำระ */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              ประเภทบริการที่ชำระ <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" id="service-type-grid">
              {SERVICE_TYPES.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => handleServiceSelect(service)}
                  className={`px-3 py-2 text-sm rounded-lg border text-center transition-all cursor-pointer ${
                    data.serviceType === service
                      ? 'bg-emerald-700 text-white border-emerald-700 font-medium shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
            {formErrors.serviceType && <p className="text-xs text-rose-500">{formErrors.serviceType}</p>}
          </div>

          {/* ระบุบริการอื่นๆ */}
          {data.serviceType === 'อื่นๆ' && (
            <div className="space-y-1.5" id="field-other-service">
              <label className="text-sm font-medium text-slate-700">ระบุบริการอื่นๆ (โปรดระบุรายละเอียด)</label>
              <input
                id="input-other-service"
                type="text"
                name="otherServiceDetails"
                value={data.otherServiceDetails || ''}
                onChange={handleTextChange}
                placeholder="ระบุชื่อสิ่งพิมพ์ หนังสือ หรือบริการอื่นๆ"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* จำนวนเงินรวม */}
            <div className="space-y-1.5" id="field-total-amount">
              <label className="text-sm font-medium text-slate-700">
                จำนวนเงินรวม (บาท) <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-total-amount"
                type="number"
                name="totalAmount"
                min="0.01"
                step="0.01"
                value={data.totalAmount || ''}
                onChange={handleTextChange}
                placeholder="ตัวอย่าง: 150.00"
                className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
                  formErrors.totalAmount ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200'
                }`}
              />
              {formErrors.totalAmount && <p className="text-xs text-rose-500">{formErrors.totalAmount}</p>}
            </div>

            {/* วันเวลาที่ชำระเงิน */}
            <div className="space-y-1.5" id="field-payment-time">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-1">
                <Calendar className="w-4 h-4 text-slate-400" />
                วันเวลาที่ชำระเงิน <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-payment-time"
                type="datetime-local"
                name="paymentDateTime"
                value={data.paymentDateTime}
                onChange={handleTextChange}
                className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
                  formErrors.paymentDateTime ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200'
                }`}
              />
              {formErrors.paymentDateTime && <p className="text-xs text-rose-500">{formErrors.paymentDateTime}</p>}
            </div>
          </div>

          {/* ธนาคารที่โอนเงิน */}
          <div className="space-y-1.5" id="field-transfer-bank">
            <label className="text-sm font-medium text-slate-700">
              ธนาคารที่โอนเงิน (โอนเข้าบัญชี มก.) <span className="text-rose-500">*</span>
            </label>
            <select
              id="input-transfer-bank"
              name="transferBank"
              value={data.transferBank}
              onChange={handleTextChange}
              className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
                formErrors.transferBank ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200'
              }`}
            >
              <option value="">-- เลือกธนาคารผู้โอน --</option>
              {BANKS.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
            {formErrors.transferBank && <p className="text-xs text-rose-500">{formErrors.transferBank}</p>}
          </div>


        </div>

        {/* Right Side: Slip Upload */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                แนบหลักฐานการชำระเงิน <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-xs" id="slip-tabs">
                <button
                  type="button"
                  onClick={() => setActiveSlipSlot(1)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    activeSlipSlot === 1 ? 'bg-white shadow text-slate-800' : 'text-slate-500'
                  }`}
                >
                  สลิปที่ 1 *
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlipSlot(2)}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    activeSlipSlot === 2 ? 'bg-white shadow text-slate-800' : 'text-slate-500'
                  }`}
                >
                  สลิปที่ 2 (ถ้ามี)
                </button>
              </div>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => {
                if (activeSlipSlot === 1) {
                  fileInputRef1.current?.click();
                } else {
                  fileInputRef2.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                dragActive ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
              } ${
                activeSlipSlot === 1 && data.slipBase64_1 
                  ? 'bg-slate-50/50' 
                  : 'bg-white'
              }`}
              id="upload-drag-zone"
            >
              <input
                id="file-input-1"
                ref={fileInputRef1}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 1)}
                className="hidden"
              />
              <input
                id="file-input-2"
                ref={fileInputRef2}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 2)}
                className="hidden"
              />

              {activeSlipSlot === 1 && data.slipBase64_1 ? (
                <div className="space-y-2 text-center" id="slip1-preview-container">
                  <img
                    id="img-preview-slip1"
                    src={data.slipBase64_1}
                    alt="Slip 1"
                    className="max-h-56 mx-auto rounded-lg shadow-sm border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                    <FileImage className="w-4 h-4" />
                    <span>{data.slipImageName1}</span>
                  </div>
                  <span className="inline-block text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 font-medium">
                    คลิกเพื่อเปลี่ยนรูปภาพ
                  </span>
                </div>
              ) : activeSlipSlot === 2 && data.slipBase64_2 ? (
                <div className="space-y-2 text-center" id="slip2-preview-container">
                  <img
                    id="img-preview-slip2"
                    src={data.slipBase64_2}
                    alt="Slip 2"
                    className="max-h-56 mx-auto rounded-lg shadow-sm border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                    <FileImage className="w-4 h-4" />
                    <span>{data.slipImageName2}</span>
                  </div>
                  <span className="inline-block text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 font-medium">
                    คลิกเพื่อเปลี่ยนรูปภาพ
                  </span>
                </div>
              ) : (
                <div className="space-y-3" id="upload-placeholder">
                  <div className="w-12 h-12 bg-slate-50 text-slate-400 flex items-center justify-center rounded-xl mx-auto shadow-sm">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-700">
                      ลากไฟล์มาวาง หรือคลิกเพื่ออัปโหลด
                    </p>
                    <p className="text-xs text-slate-400">
                      รองรับไฟล์ JPG, JPEG, PNG (ขนาดไม่เกิน 10MB)
                    </p>
                  </div>
                </div>
              )}
            </div>
            {formErrors.slipImageName1 && activeSlipSlot === 1 && (
              <p className="text-xs text-rose-500">{formErrors.slipImageName1}</p>
            )}
          </div>
        </div>
      </div>

      {/* Action footer */}
      <div className="flex justify-between items-center pt-6 border-t border-slate-100" id="tx-form-footer">
        <button
          id="btn-tx-prev"
          type="button"
          onClick={onPrev}
          className="px-5 py-2 border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          ย้อนกลับ
        </button>

        <button
          id="btn-tx-next"
          type="submit"
          className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          บันทึกและแจ้งชำระเงิน
        </button>
      </div>
    </form>
  );
};
export default TransactionForm;
