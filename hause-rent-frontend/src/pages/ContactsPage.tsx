import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export const ContactsPage: React.FC = () => {
  const [topic, setTopic] = useState("I'm a Customer");
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // There is no contact endpoint in the API, so hand the message to the visitor's mail app.
    const to = topic === "I'm a Landlord" ? 'supply@theflexliving.com' : 'reservations@theflexliving.com';
    const body = `${message}\n\n${name}\n${email}\n${phone}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div className="page !max-w-5xl pt-6 sm:pt-12">
      <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900">
        Please tell us a little about you
      </h1>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
        <form onSubmit={handleSubmit} className="md:col-span-7 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 mb-3">
              What would you like to contact us about?
            </h2>
            <div className="space-y-2.5">
              {["I'm a Customer", "I'm a Landlord", 'Something else'].map((item) => (
                <label key={item} className="flex items-center gap-3 text-sm text-zinc-700 cursor-pointer">
                  <input
                    type="radio"
                    name="topic"
                    checked={topic === item}
                    onChange={() => setTopic(item)}
                    className="accent-[#064749] w-4 h-4"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <input
            type="text"
            required
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            placeholder="+1 Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-pill"
          />
          <textarea
            rows={4}
            required
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="input-pill"
          />

          {sent && (
            <div className="p-4 rounded-2xl bg-[#E2F1E8] text-[#064749] text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>Your email app should open with the message. Press Send there.</span>
            </div>
          )}

          <button type="submit" className="btn-primary px-8">
              Send message
            </button>
        </form>

        <div className="md:col-span-5 space-y-8 text-sm">
          <div>
            <h3 className="font-bold text-zinc-900 text-base">Reservations:</h3>
            <p className="mt-1 text-zinc-700 break-all">reservations@theflexliving.com</p>
            <p className="text-zinc-700">0203 307 4477</p>
          </div>

          <div>
            <h3 className="font-bold text-zinc-900 text-base">For Landlords:</h3>
            <p className="mt-1 text-zinc-700 break-all">supply@theflexliving.com</p>
            <p className="text-zinc-700">0203 307 4477</p>
          </div>

          <div>
            <h3 className="font-bold text-zinc-900 text-base">For Maintenance:</h3>
            <p className="mt-1 text-zinc-700 break-all">maintenance@theflexliving.com</p>
            <p className="text-zinc-700">0203 307 4477</p>
          </div>
        </div>
      </div>
    </div>
  );
};
