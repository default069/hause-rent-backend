import React, { useEffect, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { Calendar, Users, CheckCircle2, Info } from 'lucide-react';
import { INITIAL_PROPERTIES } from '../data/mockData';
import { getHauseById, createUser } from '../api/endpoints';
import { Hause } from '../types/models';

export const CheckoutPage: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [house, setHouse] = useState<Hause>(
    location.state?.house ||
      INITIAL_PROPERTIES.find((p) => String(p.id) === String(id)) ||
      INITIAL_PROPERTIES[0]
  );

  const [step, setStep] = useState<1 | 2>(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState<'Business Travel/ Work' | 'Moving' | 'Holiday' | 'Other'>('Business Travel/ Work');
  const [employerOrNote, setEmployerOrNote] = useState('');
  const [onBehalf, setOnBehalf] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingComplete, setBookingComplete] = useState<string | null>(null);

  useEffect(() => {
    if (id && !location.state?.house) {
      getHauseById(id)
        .then(setHouse)
        .catch(() => {});
    }
  }, [id, location.state]);

  const monthlySubtotal = Number(house.price_per_month) + Number(house.utilities_price);
  const totalDue = monthlySubtotal + Number(house.cleaning_fee) + Number(house.deposit);

  const handleFinalBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createUser({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        role: 'guest',
        employer: employerOrNote
      });
      setBookingComplete(`Booking confirmed! Guest profile created via POST /user-create (ID: ${created.id ?? 'OK'}).`);
    } catch (err: any) {
      setBookingComplete(`Booking submitted locally (Backend response: ${err.message}).`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7">
          {step === 1 ? (
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 mb-8">Booking review</h1>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-700">Rent per month</span>
                  <span className="font-medium">£{house.price_per_month.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-700 inline-flex items-center gap-1">
                    Utilities per month <Info className="w-3.5 h-3.5 text-zinc-400" />
                  </span>
                  <span className="font-medium">£{house.utilities_price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-zinc-900 pt-1">
                  <span>Monthly subtotal</span>
                  <span>£{monthlySubtotal.toFixed(2)}</span>
                </div>

                <div className="pt-4 flex justify-between items-center">
                  <span className="text-zinc-700 inline-flex items-center gap-1">
                    One-time cleaning fee <Info className="w-3.5 h-3.5 text-zinc-400" />
                  </span>
                  <span className="font-medium">£{house.cleaning_fee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between font-bold text-zinc-900">
                  <span>Refundable security deposit</span>
                  <span>£{house.deposit.toFixed(2)}</span>
                </div>

                <div className="pt-6 border-t border-zinc-200 flex justify-between items-baseline">
                  <span className="text-xl font-bold text-zinc-900">Total</span>
                  <span className="text-xl font-bold text-zinc-900">£{totalDue.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-10 flex flex-col items-center">
                <button type="button" onClick={() => setStep(2)} className="btn-primary px-10 py-3.5">
                  Confirm and pay
                </button>
                <span className="mt-2 text-xs text-zinc-400">You won&apos;t be charged yet</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFinalBook} className="space-y-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-zinc-900">Guest details</h1>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[#064749] underline font-medium"
                >
                  ← Back to review
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-pill"
                />
                <input
                  type="text"
                  required
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-pill"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-pill"
                />
                <input
                  type="tel"
                  required
                  placeholder="+44 Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-pill"
                />
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-zinc-900">Purpose of stay</h3>
                {(['Business Travel/ Work', 'Moving', 'Holiday', 'Other'] as const).map((option) => (
                  <label key={option} className="flex items-center gap-3 text-sm text-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="purpose"
                      checked={purpose === option}
                      onChange={() => setPurpose(option)}
                      className="accent-[#064749] w-4 h-4"
                    />
                    <span>{option === 'Moving' ? 'Moving to this city or country' : option}</span>
                  </label>
                ))}

                {purpose === 'Business Travel/ Work' && (
                  <input
                    type="text"
                    placeholder="Name of Employer / Organisation"
                    value={employerOrNote}
                    onChange={(e) => setEmployerOrNote(e.target.value)}
                    className="input-pill mt-2"
                  />
                )}
                {purpose === 'Other' && (
                  <textarea
                    rows={3}
                    placeholder="Your text"
                    value={employerOrNote}
                    onChange={(e) => setEmployerOrNote(e.target.value)}
                    className="input-pill mt-2"
                  />
                )}
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2.5 text-sm text-zinc-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onBehalf}
                    onChange={(e) => setOnBehalf(e.target.checked)}
                    className="accent-[#064749] w-4 h-4"
                  />
                  <span>I&apos;m booking on behalf of someone else</span>
                </label>

                {onBehalf && (
                  <div className="space-y-3 pl-6">
                    <input
                      type="text"
                      placeholder="Name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="input-pill"
                    />
                    <input
                      type="email"
                      placeholder="Email of the guest"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="input-pill"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 space-y-3">
                <h2 className="text-2xl font-bold text-zinc-900">Payment method</h2>
                <select
                  required
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-pill"
                >
                  <option value="">Select payment method</option>
                  <option value="card">Credit / Debit Card (Visa, Mastercard)</option>
                  <option value="bank">Bank Transfer (SEPA / Faster Payments)</option>
                  <option value="corporate">Corporate Invoice</option>
                </select>
                <p className="text-xs text-zinc-500">
                  By clicking &ldquo;Book&rdquo; below, I have read and agreed to the key contract terms,
                  cancellation policy and apartment &amp; building rules.
                </p>
              </div>

              {bookingComplete ? (
                <div className="p-4 rounded-2xl bg-[#E2F1E8] text-[#064749] text-sm font-medium space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{bookingComplete}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="text-xs underline font-semibold"
                  >
                    Return to listings
                  </button>
                </div>
              ) : (
                <button type="submit" disabled={submitting} className="btn-primary px-10">
                  {submitting ? 'Creating guest & booking...' : 'Book'}
                </button>
              )}
            </form>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="bg-[#F4F4F4] rounded-3xl overflow-hidden shadow-sm">
            <img src={house.image_url} alt={house.title} className="w-full h-56 object-cover" />
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="block text-xs font-semibold text-zinc-500">Move in</span>
                  <span className="mt-1 inline-flex items-center gap-1.5 font-medium text-zinc-900">
                    <Calendar className="w-4 h-4 text-[#064749]" /> 31.12.2026
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-semibold text-zinc-500">Move out</span>
                  <span className="mt-1 inline-flex items-center gap-1.5 font-medium text-zinc-900">
                    <Calendar className="w-4 h-4 text-[#064749]" /> 28.02.2027
                  </span>
                </div>
              </div>

              <div className="text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-zinc-900">
                  <Users className="w-4 h-4 text-[#064749]" /> Guests {house.guests}
                </span>
                <p className="mt-2 text-xs text-zinc-600">All utilities are included</p>
              </div>

              <div className="border-t border-zinc-200 pt-4">
                <h4 className="text-sm font-bold text-zinc-900 mb-3">Payment timeline</h4>
                <div className="space-y-4 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-zinc-900">● Reserve this apartment</p>
                      <p className="text-zinc-500 pl-3">Due now</p>
                    </div>
                    <span className="font-bold text-zinc-900">£{totalDue.toFixed(2)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900">● After move-out</p>
                    <p className="text-zinc-500 pl-3">
                      Receive your £{house.deposit.toFixed(2)} deposit back within 30 days
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
