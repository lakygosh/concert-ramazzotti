interface FormData {
  firstName: string;
  lastName: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  confirmEmail: string;
}

interface Props {
  data: FormData;
  onChange: (data: FormData) => void;
  errors: Partial<Record<keyof FormData, string>>;
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  required,
  type = 'text',
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 bg-surface border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary ${
          error ? 'border-red-500' : 'border-surface-lighter'
        }`}
      />
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function CustomerForm({ data, onChange, errors }: Props) {
  const update = (field: keyof FormData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Your Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="First Name" name="firstName" value={data.firstName} onChange={(v) => update('firstName', v)} error={errors.firstName} required />
        <Field label="Last Name" name="lastName" value={data.lastName} onChange={(v) => update('lastName', v)} error={errors.lastName} required />
      </div>
      <Field label="Company" name="company" value={data.company} onChange={(v) => update('company', v)} />
      <Field label="Address Line 1" name="addressLine1" value={data.addressLine1} onChange={(v) => update('addressLine1', v)} error={errors.addressLine1} required />
      <Field label="Address Line 2" name="addressLine2" value={data.addressLine2} onChange={(v) => update('addressLine2', v)} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Postal Code" name="postalCode" value={data.postalCode} onChange={(v) => update('postalCode', v)} error={errors.postalCode} required />
        <Field label="City" name="city" value={data.city} onChange={(v) => update('city', v)} error={errors.city} required />
        <Field label="Country" name="country" value={data.country} onChange={(v) => update('country', v)} error={errors.country} required />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Email" name="email" type="email" value={data.email} onChange={(v) => update('email', v)} error={errors.email} required />
        <Field label="Confirm Email" name="confirmEmail" type="email" value={data.confirmEmail} onChange={(v) => update('confirmEmail', v)} error={errors.confirmEmail} required />
      </div>
    </div>
  );
}
