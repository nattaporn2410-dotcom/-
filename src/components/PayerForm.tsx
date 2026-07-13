import React from 'react';
import { PayerInfo } from '../types';
import { User, Shield, Phone, Mail, MapPin } from 'lucide-react';

interface PayerFormProps {
  data: PayerInfo;
  onChange: (data: PayerInfo) => void;
  onNext: () => void;
}

export const DEPARTMENTS = [
  'สำนักพัฒนาการเรียนรู้ตลอดชีวิต',
  'คณะประมง',
  'คณะเกษตร',
  'คณะวิศวกรรมศาสตร์',
  'คณะวิทยาศาสตร์',
  'คณะบริหารธุรกิจ',
  'คณะมนุษยศาสตร์',
  'คณะสังคมศาสตร์',
  'คณะศึกษาศาสตร์',
  'คณะวนศาสตร์',
  'คณะสัตวแพทยศาสตร์',
  'คณะอุตสาหกรรมเกษตร',
  'คณะเศรษฐศาสตร์',
  'คณะเทคนิคการสัตวแพทย์',
  'คณะสิ่งแวดล้อม',
  'อื่นๆ'
];

export const PayerForm: React.FC<PayerFormProps> = ({ data, onChange, onNext }) => {
  const [errors, setErrors] = React.useState<Partial<Record<keyof PayerInfo, string>>>({});
  
  const mainDepartments = React.useMemo(() => DEPARTMENTS.filter(d => d !== 'อื่นๆ'), []);

  const [isOtherSelected, setIsOtherSelected] = React.useState<boolean>(() => {
    if (!data.department) return false;
    return !mainDepartments.includes(data.department);
  });

  const [customDepartment, setCustomDepartment] = React.useState<string>(() => {
    return mainDepartments.includes(data.department) ? '' : data.department;
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
    if (errors[name as keyof PayerInfo]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleDepartmentDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'อื่นๆ') {
      setIsOtherSelected(true);
      onChange({ ...data, department: customDepartment });
    } else {
      setIsOtherSelected(false);
      onChange({ ...data, department: value });
      if (errors.department) {
        setErrors({ ...errors, department: '' });
      }
    }
  };

  const handleCustomDepartmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomDepartment(value);
    onChange({ ...data, department: value });
    if (errors.department) {
      setErrors({ ...errors, department: '' });
    }
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof PayerInfo, string>> = {};
    if (!data.name.trim()) newErrors.name = 'กรุณากรอกชื่อ-นามสกุล';
    if (!data.department || !data.department.trim()) {
      newErrors.department = isOtherSelected ? 'กรุณาระบุหน่วยงาน/คณะ' : 'กรุณาเลือกหน่วยงาน/คณะ';
    }
    if (!data.phone.trim()) {
      newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์';
    } else if (!/^\d{9,10}$/.test(data.phone.replace(/[- ]/g, ''))) {
      newErrors.phone = 'เบอร์โทรศัพท์ไม่ถูกต้อง (ควรมี 9-10 หลัก)';
    }
    if (!data.email.trim()) {
      newErrors.email = 'กรุณากรอกอีเมล';
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onNext();
    }
  };

  return (
    <form id="payer-form" onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-emerald-800 text-sm flex gap-3">
        <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" id="payer-form-shield-icon" />
        <div>
          <p className="font-semibold">ขั้นตอนที่ 1: ข้อมูลผู้ชำระเงิน</p>
          <p className="text-xs text-emerald-700/90 mt-0.5">กรุณากรอกข้อมูลผู้ชำระเงินให้ครบถ้วนเพื่อใช้ออกใบเสร็จรับเงินอย่างเป็นทางการ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="payer-form-grid">
        {/* ชื่อ-นามสกุล */}
        <div className="space-y-1.5" id="form-field-name">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <User className="w-4 h-4 text-slate-400" id="payer-form-user-icon" />
            ชื่อ-นามสกุล <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-payer-name"
            type="text"
            name="name"
            value={data.name}
            onChange={handleChange}
            placeholder="ตัวอย่าง: นายสิริวัฒน์ พันธุ์ดี"
            className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
              errors.name ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200'
            }`}
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
        </div>

        {/* คณะ/หน่วยงาน */}
        <div className="space-y-1.5" id="form-field-department">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-slate-400" id="payer-form-shield-small-icon" />
            หน่วยงาน/คณะ <span className="text-rose-500">*</span>
          </label>
          <select
            id="input-payer-department"
            name="department"
            value={isOtherSelected ? 'อื่นๆ' : data.department}
            onChange={handleDepartmentDropdownChange}
            className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
              errors.department ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200'
            }`}
          >
            <option value="">-- เลือกคณะหรือหน่วยงาน --</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {isOtherSelected && (
            <div className="mt-2" id="form-field-custom-department">
              <input
                id="input-payer-custom-department"
                type="text"
                value={customDepartment}
                onChange={handleCustomDepartmentChange}
                placeholder="ระบุหน่วยงานหรือคณะของคุณ เช่น สถาบันวิจัยคอมพิวเตอร์"
                className={`w-full px-4 py-2 rounded-lg border bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all text-sm ${
                  errors.department ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
            </div>
          )}
          {errors.department && <p className="text-xs text-rose-500 mt-1">{errors.department}</p>}
        </div>

        {/* เบอร์โทรศัพท์ */}
        <div className="space-y-1.5" id="form-field-phone">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-slate-400" id="payer-form-phone-icon" />
            เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-payer-phone"
            type="tel"
            name="phone"
            value={data.phone}
            onChange={handleChange}
            placeholder="ตัวอย่าง: 0812345678"
            className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
              errors.phone ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200'
            }`}
          />
          {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
        </div>

        {/* อีเมล */}
        <div className="space-y-1.5" id="form-field-email">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-slate-400" id="payer-form-email-icon" />
            อีเมล <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-payer-email"
            type="email"
            name="email"
            value={data.email}
            onChange={handleChange}
            placeholder="ตัวอย่าง: siriwat.p@ku.th"
            className={`w-full px-4 py-2.5 rounded-lg border bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all ${
              errors.email ? 'border-rose-400 focus:ring-rose-500/10 focus:border-rose-500' : 'border-slate-200'
            }`}
          />
          {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
        </div>
      </div>

      {/* ที่อยู่สำหรับออกใบเสร็จ */}
      <div className="space-y-1.5" id="form-field-billing-address">
        <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-slate-400" id="payer-form-map-icon" />
          ที่อยู่สำหรับออกใบเสร็จ (เว้นว่างไว้หากใช้ที่อยู่ตามหน่วยงาน/คณะ)
        </label>
        <textarea
          id="input-payer-address"
          name="billingAddress"
          value={data.billingAddress}
          onChange={handleChange}
          rows={3}
          placeholder="กรอกที่อยู่แบบละเอียดเพื่อใช้จัดส่งเอกสารใบเสร็จทางไปรษณีย์ (หากต้องการ)"
          className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all"
        />
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-end pt-4" id="payer-form-actions">
        <button
          id="btn-payer-next"
          type="submit"
          className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer"
        >
          ถัดไป (ขั้นตอนที่ 2) →
        </button>
      </div>
    </form>
  );
};
export default PayerForm;
