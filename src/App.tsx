import { useState } from 'react';

const EMAILJS_SERVICE_ID = 'service_vd57qe1';
const EMAILJS_TEMPLATE_ID = 'template_9ifq44b';
const EMAILJS_PUBLIC_KEY = 'cRBB3xHifEEJn7wsa';

interface Ghat {
  id: number;
  name: string;
  bank: 'Rajamahendravaram' | 'Kovvur';
  type: 'Reserved' | 'Open';
  capacity: number;
  booked: number;
  parking: string;
}

interface PassRecord {
  passId: string;
  pilgrimName: string;
  email: string;
  phone: string;
  originCity: string;
  highwayCorridor: string;
  vehicleNumber: string;
  groupSize: number;
  travelDate: string;
  assignedGhat: string;
  bank: string;
  assignedParking: string;
  badgeColor: string;
  badgeLabel: string;
}

const GHAT_COORDS: Record<string, [number, number]> = {
  'Pushkar Ghat': [17.0051, 81.7712],
  'Kotilingala Ghat': [17.0124, 81.7689],
  'Markandeya Ghat': [17.0018, 81.7725],
  'Saraswati Ghat': [16.9985, 81.7741],
  'Gowthami Ghat': [16.9932, 81.7768],
  'Kovvur Gosapada Ghat': [17.0112, 81.7315],
  'Padmavathi Ghat': [17.0082, 81.7701],
  'VIP / VVIP Ghat': [17.0065, 81.7708],
};

const INITIAL_GHATS: Ghat[] = [
  { id: 1, name: 'Pushkar Ghat', bank: 'Rajamahendravaram', type: 'Reserved', capacity: 15000, booked: 11200, parking: 'P1 - Arts College Ground' },
  { id: 2, name: 'Kotilingala Ghat', bank: 'Rajamahendravaram', type: 'Reserved', capacity: 18000, booked: 13400, parking: 'P2 - VL Puram Hub' },
  { id: 3, name: 'Markandeya Ghat', bank: 'Rajamahendravaram', type: 'Reserved', capacity: 8000, booked: 3100, parking: 'P3 - Kambala Cheruvu' },
  { id: 4, name: 'Saraswati Ghat', bank: 'Rajamahendravaram', type: 'Reserved', capacity: 9000, booked: 3800, parking: 'P4 - Danavaipeta Zone' },
  { id: 5, name: 'Gowthami Ghat', bank: 'Rajamahendravaram', type: 'Reserved', capacity: 10000, booked: 4200, parking: 'P5 - Morampudi Junction' },
  { id: 6, name: 'Kovvur Gosapada Ghat', bank: 'Kovvur', type: 'Reserved', capacity: 12000, booked: 4900, parking: 'K1 - Kovvur Toll Plaza Bay' },
  { id: 7, name: 'Padmavathi Ghat', bank: 'Rajamahendravaram', type: 'Open', capacity: 10000, booked: 6500, parking: 'Open Walk-In Zone A' },
  { id: 8, name: 'VIP - VVIP Ghat', bank: 'Rajamahendravaram', type: 'Open', capacity: 7000, booked: 4100, parking: 'Open Walk-In Zone B' },
];

const DAY_BADGES: Record<string, { color: string; label: string }> = {
  '2027-06-26': { color: '#16A34A', label: 'EMERALD GREEN - DAY 1 (JUNE 26 OPENING)' },
  '2027-06-27': { color: '#2563EB', label: 'ROYAL BLUE - DAY 2 (JUNE 27)' },
  '2027-06-28': { color: '#D97706', label: 'SAFFRON AMBER - DAY 3 (JUNE 28 PEAK)' },
  '2027-06-29': { color: '#7C3AED', label: 'TEMPLE VIOLET - DAY 4 (JUNE 29)' },
  '2027-06-30': { color: '#0D9488', label: 'GODAVARI TEAL - DAY 5 (JUNE 30)' },
  '2027-07-01': { color: '#DC2626', label: 'VERMILION RED - DAY 6 (JULY 1)' },
  '2027-07-02': { color: '#4F46E5', label: 'INDIGO BLUE - DAY 7 (JULY 2)' },
  '2027-07-03': { color: '#059669', label: 'JADE GREEN - DAY 8 (JULY 3)' },
  '2027-07-04': { color: '#B45309', label: 'MARIGOLD GOLD - DAY 9 (JULY 4)' },
  '2027-07-05': { color: '#9333EA', label: 'ROYAL PURPLE - DAY 10 (JULY 5)' },
  '2027-07-06': { color: '#0284C7', label: 'RIVER CYAN - DAY 11 (JULY 6)' },
  '2027-07-07': { color: '#BE123C', label: 'CRIMSON ROSE - DAY 12 (JULY 7 CLOSING)' },
};

export default function App() {
  const [tab, setTab] = useState<'pilgrim' | 'police'>('pilgrim');
  const [ghats, setGhats] = useState<Ghat[]>(INITIAL_GHATS);
  const [bookings, setBookings] = useState<PassRecord[]>([]);
  const [passCard, setPassCard] = useState<PassRecord | null>(null);
  const [emailStatus, setEmailStatus] = useState<string>('');
  const [form, setForm] = useState({
    pilgrimName: '',
    email: '',
    phone: '',
    originCity: 'Hyderabad',
    highwayCorridor: 'NH-65 to NH-16 (Hyderabad - Vijayawada - RJY)',
    vehicleNumber: '',
    groupSize: 4,
    travelDate: '2027-06-28',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reserved = ghats.filter((g) => g.type === 'Reserved');
    const bestGhat = reserved.reduce((min, g) =>
      g.booked / g.capacity < min.booked / min.capacity ? g : min
    );

    const groupCount = Math.max(1, Number(form.groupSize));
    setGhats((prev) =>
      prev.map((g) => (g.id === bestGhat.id ? { ...g, booked: g.booked + groupCount } : g))
    );

    const badge = DAY_BADGES[form.travelDate] || { color: '#0D9488', label: 'GODAVARI TEAL PASS' };
    const newPass: PassRecord = {
      passId: 'GM27-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      pilgrimName: form.pilgrimName,
      email: form.email,
      phone: form.phone,
      originCity: form.originCity,
      highwayCorridor: form.highwayCorridor,
      vehicleNumber: form.vehicleNumber.toUpperCase(),
      groupSize: groupCount,
      travelDate: form.travelDate,
      assignedGhat: bestGhat.name,
      bank: bestGhat.bank,
      assignedParking: bestGhat.parking,
      badgeColor: badge.color,
      badgeLabel: badge.label,
    };

    setPassCard(newPass);
    setBookings((prev) => [newPass, ...prev]);
    if (!newPass.email) {
      setEmailStatus('Your registration is confirmed! Here are the details — save or screenshot this visual pass for 1-second offline gate entry.');
    } else if (EMAILJS_SERVICE_ID === 'service_vd57qe1') {
      setEmailStatus('Pass confirmed! Add your free EmailJS keys in src/App.tsx to auto-send to ' + newPass.email);
    } else {
      setEmailStatus('Sending confirmation email to ' + newPass.email + '...');
      fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: newPass.email,
            pass_id: newPass.passId,
            pilgrim_name: newPass.pilgrimName,
            group_size: newPass.groupSize,
            assigned_ghat: newPass.assignedGhat,
            bank: newPass.bank,
            assigned_parking: newPass.assignedParking,
            travel_date: newPass.travelDate,
            vehicle_number: newPass.vehicleNumber,
            badge_label: newPass.badgeLabel
          }
        })
      }).then(r => setEmailStatus(r.ok ? 'Confirmation email sent to ' + newPass.email + '!' : 'EmailJS key check needed.'));
    }
  };

  const totalHeadcount = ghats.reduce((sum, g) => sum + g.booked, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-amber-900 text-white px-6 py-4 shadow">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Godavari Mahotsavam 2027 - Smart-Pass and Crowd Radar</h1>
            <p className="text-xs text-amber-200">June 26 to July 7, 2027 - Jamaundry and Kovvur (33-Ghat Load Balancer)</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTab('pilgrim')} className={`px-4 py-2 rounded text-sm font-semibold cursor-pointer ${tab === 'pilgrim' ? 'bg-amber-500 text-slate-950' : 'bg-amber-800 hover:bg-amber-700'}`}>Pilgrim Smart-Pass Portal</button>
            <button onClick={() => setTab('police')} className={`px-4 py-2 rounded text-sm font-semibold cursor-pointer ${tab === 'police' ? 'bg-amber-500 text-slate-950' : 'bg-amber-800 hover:bg-amber-700'}`}>Police and RQC Command Center</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {tab === 'pilgrim' ? (
          <div className="grid md:grid-cols-2 gap-8">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow border space-y-4">
              <h2 className="text-lg font-bold text-amber-900">Pre-Arrival Travel and Ghat Allocation</h2>
              <p className="text-xs text-slate-600">Voluntary registration assigns the least-crowded reserved ghat and closest parking zone - zero mobile signal required at the ghat gate.</p>

              <div>
                <label className="block text-xs font-semibold mb-1">Primary Pilgrim Name</label>
                <input required placeholder="e.g., Srinivas Rao" className="w-full border rounded px-3 py-2 text-sm" value={form.pilgrimName} onChange={(e) => setForm({ ...form, pilgrimName: e.target.value })} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Email (Optional - For Auto-Confirmation)</label>
                  <input
                    type="email"
                    placeholder="Optional: pilgrim@gmail.com"
                    className="w-full border rounded px-3 py-2 text-sm mb-3"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <label className="block text-xs font-semibold mb-1">Mobile Number</label>
                  <input required placeholder="9876543210" className="w-full border rounded px-3 py-2 text-sm" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Family / Group Size</label>
                  <input type="number" min={1} max={50} required className="w-full border rounded px-3 py-2 text-sm" value={form.groupSize} onChange={(e) => setForm({ ...form, groupSize: Number(e.target.value) })} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Origin City</label>
                  <input required className="w-full border rounded px-3 py-2 text-sm" value={form.originCity} onChange={(e) => setForm({ ...form, originCity: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Vehicle Number / Mode</label>
                  <input required placeholder="TS09AB1234 or APSRTC" className="w-full border rounded px-3 py-2 text-sm" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Highway Corridor</label>
                <select className="w-full border rounded px-3 py-2 text-sm" value={form.highwayCorridor} onChange={(e) => setForm({ ...form, highwayCorridor: e.target.value })}>
                  <option>NH-65 to NH-16 (Hyderabad - Vijayawada - RJY)</option>
                  <option>NH-16 North (Visakhapatnam - Tuni - RJY)</option>
                  <option>NH-216 Coastal (Kakinada - Amalapuram - RJY)</option>
                  <option>APSRTC Special Pilgrim Bus / Indian Railways</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Snanam Date</label>
                <select className="w-full border rounded px-3 py-2 text-sm" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })}>
                  <option value="2027-06-26">June 26, 2027 (Day 1 - Opening)</option>
                  <option value="2027-06-27">June 27, 2027 (Day 2)</option>
                  <option value="2027-06-28">June 28, 2027 (Day 3 - Peak)</option>
                  <option value="2027-06-29">June 29, 2027 (Day 4)</option>
                  <option value="2027-06-30">June 30, 2027 (Day 5)</option>
                  <option value="2027-07-01">July 1, 2027 (Day 6)</option>
                  <option value="2027-07-02">July 2, 2027 (Day 7)</option>
                  <option value="2027-07-03">July 3, 2027 (Day 8)</option>
                  <option value="2027-07-04">July 4, 2027 (Day 9)</option>
                  <option value="2027-07-05">July 5, 2027 (Day 10)</option>
                  <option value="2027-07-06">July 6, 2027 (Day 11)</option>
                  <option value="2027-07-07">July 7, 2027 (Day 12 - Closing)</option>
                </select>
              </div>

              <button type="submit" className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer">Generate Offline Visual Smart-Pass</button>
            </form>

            <div>
              {passCard ? (
                <div className="rounded-xl overflow-hidden shadow-lg border-2 border-slate-900 bg-white">
                  <div style={{ backgroundColor: passCard.badgeColor }} className="p-4 text-white text-center">
                    <p className="text-xs uppercase tracking-widest font-bold">Zero-Network Gate Visual Pass</p>
                    <h3 className="text-lg font-extrabold mt-1">{passCard.badgeLabel}</h3>
                  </div>
                  <div className="p-6 space-y-3 text-sm">
                    <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Pass ID</span><span className="font-mono font-bold">{passCard.passId}</span></div>
                    <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Assigned Ghat</span><span className="font-bold text-amber-900">{passCard.assignedGhat} ({passCard.bank})</span></div>
                    <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Allocated Parking</span><span className="font-semibold">{passCard.assignedParking}</span></div>
                    <div className="flex justify-between border-b pb-2"><span className="text-slate-500">Pilgrim and Group</span><span>{passCard.pilgrimName} ({passCard.groupSize} Members)</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Vehicle / Date</span><span>{passCard.vehicleNumber} - {passCard.travelDate}</span></div>
                    {emailStatus && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-900 font-medium">
                        {emailStatus}
                      </div>
                    )}
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">Show this color-coded screen or screenshot at the ghat barricade - no mobile internet required for 1-second police verification.
                    </div>
                                        <div className="space-y-2 pt-2">
                      <p className="text-xs font-bold text-slate-700">Live Ghat Location &amp; Route ({passCard.originCity} to {passCard.assignedGhat})</p>
                      <iframe
                        title="Assigned Ghat Live Map"
                        className="w-full h-44 rounded-lg border"
                        loading="lazy"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${(GHAT_COORDS[passCard.assignedGhat]?.[1] || 81.7712) - 0.012},${(GHAT_COORDS[passCard.assignedGhat]?.[0] || 17.0051) - 0.008},${(GHAT_COORDS[passCard.assignedGhat]?.[1] || 81.7712) + 0.012},${(GHAT_COORDS[passCard.assignedGhat]?.[0] || 17.0051) + 0.008}&layer=mapnik&marker=${GHAT_COORDS[passCard.assignedGhat]?.[0] || 17.0051},${GHAT_COORDS[passCard.assignedGhat]?.[1] || 81.7712}`}
                      />
                      <a
                        href={"https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(passCard.originCity) + "&destination=" + encodeURIComponent(passCard.assignedGhat + ", " + passCard.bank + ", Andhra Pradesh")}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center font-semibold py-2 px-3 rounded-lg text-xs"
                      >
                        Open Live Route Map ({passCard.originCity} to {passCard.assignedGhat})
                      </a>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <a
                        href={"https://api.whatsapp.com/send?phone=91" + passCard.phone.replace(/[^0-9]/g, "").slice(-10) + "&text=" + encodeURIComponent("Godavari Mahotsavam 2027 Smart-Pass\nPass ID: " + passCard.passId + "\nPilgrim: " + passCard.pilgrimName + " (" + passCard.groupSize + " Members)\nAssigned Ghat: " + passCard.assignedGhat + "\nParking: " + passCard.assignedParking + "\nDate: " + passCard.travelDate)} target="_blank"
                        rel="noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-center font-semibold py-2 px-3 rounded-lg text-xs"
                      >
                        Send to WhatsApp (Free)
                      </a>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer"
                      >
                        Save / Print Pass
                      </button></div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center border-2 border-dashed rounded-xl p-8 text-center text-slate-500 text-sm">Submit a sample family journey on the left to test automatic ghat load-balancing and offline visual badge generation.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl border shadow-sm"><p className="text-xs text-slate-500">Forecasted Pilgrim Headcount</p><p className="text-2xl font-bold text-amber-900 mt-1">{totalHeadcount.toLocaleString()}</p></div>
              <div className="bg-white p-4 rounded-xl border shadow-sm"><p className="text-xs text-slate-500">Ghat Load-Balancing Mode</p><p className="text-base font-bold text-emerald-700 mt-1">Auto-Routing to Lowest Density</p></div>
              <div className="bg-white p-4 rounded-xl border shadow-sm"><p className="text-xs text-slate-500">Gate Verification Protocol</p><p className="text-base font-bold text-slate-800 mt-1">1-Sec Offline Color Badge</p></div>
            </div>

            <div className="bg-white p-6 rounded-xl border shadow-sm">
              <h2 className="text-lg font-bold mb-4">Live Ghat Capacity and Auto-Balancing Status</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {ghats.map((g) => {
                  const pct = Math.round((g.booked / g.capacity) * 100);
                  return (
                    <div key={g.id} className="border rounded-lg p-3">
                      <div className="flex justify-between text-sm font-semibold">
                        <span>{g.name} ({g.bank})</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${g.type === 'Reserved' ? 'bg-amber-100 text-amber-900' : 'bg-slate-200 text-slate-700'}`}>{g.type}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Parking: {g.parking}</p>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full mt-2 overflow-hidden">
                        <div className={`h-full ${pct > 75 ? 'bg-red-600' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <p className="text-xs text-right mt-1 font-mono">{g.booked.toLocaleString()} / {g.capacity.toLocaleString()} ({pct}%)</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {bookings.length > 0 && (
              <div className="bg-white p-6 rounded-xl border shadow-sm">
                <h3 className="text-base font-bold mb-3">Recent Pre-Arrival Surge Registrations</h3>
                <div className="space-y-2">
                  {bookings.map((b) => (
                    <div key={b.passId} className="flex flex-wrap justify-between border-b pb-2 text-xs">
                      <span className="font-mono font-bold">{b.passId}</span>
                      <span>{b.pilgrimName} ({b.groupSize})</span>
                      <span>{b.highwayCorridor}</span>
                      <span>{b.vehicleNumber}</span>
                      <span className="font-semibold text-amber-900">{b.assignedGhat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
