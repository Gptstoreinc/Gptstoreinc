import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { api } from '../../lib/api';
import { useWizard } from '../../store/wizard';

const US_STATES = 'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' ');

const schema = z.object({
  fullName: z.string().min(2, 'Enter your full legal name').regex(/\s/, 'First and last name, please'),
  dateOfBirth: z.string().min(1, 'Required').refine((v) => {
    const age = (Date.now() - new Date(v).getTime()) / (365.25 * 24 * 3600 * 1000);
    return age >= 18 && age < 120;
  }, 'You must be at least 18 to apply'),
  addressLine1: z.string().min(3, 'Enter your street address'),
  addressLine2: z.string().optional().default(''),
  city: z.string().min(1, 'Required'),
  state: z.string().length(2, 'Pick a state'),
  zip: z.string().regex(/^\d{5}$/, '5-digit ZIP code'),
});
type FormData = z.infer<typeof schema>;

// Small stand-in for USPS/Google address autocomplete.
const SUGGESTIONS = [
  { addressLine1: '2100 Market St', city: 'Philadelphia', state: 'PA', zip: '19103' },
  { addressLine1: '815 W 5th Ave', city: 'Columbus', state: 'OH', zip: '43212' },
  { addressLine1: '400 S Grand Ave', city: 'Los Angeles', state: 'CA', zip: '90071' },
];

export default function Step2() {
  const { applicationId, step2, saveStep, goToStep } = useWizard();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showSuggest, setShowSuggest] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: step2.fullName ?? '',
      dateOfBirth: step2.dateOfBirth ?? '',
      addressLine1: step2.addressLine1 ?? '',
      addressLine2: step2.addressLine2 ?? '',
      city: step2.city ?? '',
      state: step2.state ?? '',
      zip: step2.zip ?? '',
    },
  });

  const addr = watch('addressLine1');
  const matches = addr.length >= 2 && showSuggest
    ? SUGGESTIONS.filter((s) => s.addressLine1.toLowerCase().includes(addr.toLowerCase()) || addr.length <= 4)
    : [];

  const onSubmit = async (data: FormData) => {
    setServerError(null);
    try {
      await api.patch(`/api/applications/${applicationId}/step/2`, data);
      saveStep(2, data);
      goToStep(3);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="fc-card space-y-5 p-6 sm:p-8">
      <div>
        <h2 className="font-display text-xl font-semibold">About you</h2>
        <p className="mt-1 text-sm text-muted">Exactly as it appears on your ID — this is how we verify you later.</p>
      </div>

      <div>
        <label htmlFor="fullName" className="fc-label">Full legal name</label>
        <input id="fullName" className="fc-input" placeholder="Jordan A. Rivera" autoComplete="name" {...register('fullName')} />
        {errors.fullName && <p className="fc-error">{errors.fullName.message}</p>}
      </div>

      <div>
        <label htmlFor="dob" className="fc-label">Date of birth</label>
        <input id="dob" type="date" className="fc-input" autoComplete="bday" {...register('dateOfBirth')} />
        <p className="mt-1 text-xs text-muted">You must be 18+ (19+ in AL and NE).</p>
        {errors.dateOfBirth && <p className="fc-error">{errors.dateOfBirth.message}</p>}
      </div>

      <div className="relative">
        <label htmlFor="addr1" className="fc-label">Street address</label>
        <input
          id="addr1"
          className="fc-input"
          placeholder="Start typing your address…"
          autoComplete="off"
          {...register('addressLine1', {
            onChange: () => setShowSuggest(true),
          })}
          onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
        />
        {matches.length > 0 && (
          <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-edge bg-surface shadow-card">
            {matches.map((s) => (
              <li key={s.addressLine1}>
                <button
                  type="button"
                  className="w-full px-4 py-2.5 text-left text-sm transition hover:bg-raised"
                  onClick={() => {
                    setValue('addressLine1', s.addressLine1, { shouldValidate: true });
                    setValue('city', s.city, { shouldValidate: true });
                    setValue('state', s.state, { shouldValidate: true });
                    setValue('zip', s.zip, { shouldValidate: true });
                    setShowSuggest(false);
                  }}
                >
                  {s.addressLine1}, {s.city}, {s.state} {s.zip}
                  <span className="ml-2 text-xs text-muted">(simulated autocomplete)</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {errors.addressLine1 && <p className="fc-error">{errors.addressLine1.message}</p>}
      </div>

      <div>
        <label htmlFor="addr2" className="fc-label">Apt / unit <span className="font-normal text-muted">(optional)</span></label>
        <input id="addr2" className="fc-input" {...register('addressLine2')} />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="col-span-2">
          <label htmlFor="city" className="fc-label">City</label>
          <input id="city" className="fc-input" autoComplete="address-level2" {...register('city')} />
          {errors.city && <p className="fc-error">{errors.city.message}</p>}
        </div>
        <div>
          <label htmlFor="state" className="fc-label">State</label>
          <select id="state" className="fc-input" {...register('state')}>
            <option value="" disabled>—</option>
            {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.state && <p className="fc-error">{errors.state.message}</p>}
        </div>
        <div>
          <label htmlFor="zip" className="fc-label">ZIP</label>
          <input id="zip" inputMode="numeric" maxLength={5} className="fc-input" autoComplete="postal-code" {...register('zip')} />
          {errors.zip && <p className="fc-error">{errors.zip.message}</p>}
        </div>
      </div>

      {serverError && <p className="fc-error">{serverError}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={() => goToStep(1)} className="fc-btn-secondary flex-1">← Back</button>
        <button type="submit" disabled={isSubmitting} className="fc-btn-primary flex-[2]">
          {isSubmitting ? 'Saving…' : 'Continue →'}
        </button>
      </div>
    </form>
  );
}
