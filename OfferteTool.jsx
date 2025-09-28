"use client";
import React, { useState } from 'react';

const prices = {
  preProduction: 180,
  crew: { niek: 375, sven: 300 },
  gear: { fx6: 270, fx3: 110, audio: 55, gimbal: 55, lenses: 60, lightset: 75, spot600w: 90, drone: 60 },
  post: { montage: 390, storage: 75 },
  travel: 0.32,
};

const companyInfo = {
  name: "Grid Content",
  address: "Bijsterhuizen 2414, 6604 LL Wijchen",
  kvk: "75911353",
  btw: "NL003018858B51",
  iban: "NL71 KNAB 0405 8460 45",
};

export default function OfferteTool() {
  const [client, setClient] = useState('');
  const [project, setProject] = useState('');
  const [km, setKm] = useState(0);
  const [counts, setCounts] = useState({
    pre: 0, niek: 0, sven: 0, fx6: 0, fx3: 0, audio: 0, gimbal: 0, lenses: 0, lightset: 0, spot600w: 0, drone: 0, montage: 0, storage: 0
  });

  const handleChange = (key, value) => {
    setCounts(prev => ({ ...prev, [key]: Number(value) }));
  };

  const subtotal = {
    pre: counts.pre * prices.preProduction,
    crew: counts.niek * prices.crew.niek + counts.sven * prices.crew.sven,
    gear:
      counts.fx6 * prices.gear.fx6 +
      counts.fx3 * prices.gear.fx3 +
      counts.audio * prices.gear.audio +
      counts.gimbal * prices.gear.gimbal +
      counts.lenses * prices.gear.lenses +
      counts.lightset * prices.gear.lightset +
      counts.spot600w * prices.gear.spot600w +
      counts.drone * prices.gear.drone,
    post: counts.montage * prices.post.montage + counts.storage * prices.post.storage,
    travel: km * prices.travel
  };

  const total = Object.values(subtotal).reduce((a,b)=>a+b,0);

  const exportPDF = async () => {
    // Dynamic import to avoid SSR issues
    const { jsPDF } = await import('jspdf');

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    // Draw a full-width header bar as gradient-like (we'll use solid color)
    doc.setFillColor(91, 33, 182); // purple
    doc.rect(0, 0, 210, 22, 'F');

    // Try to fetch logo and add it if available
    try {
      const res = await fetch('/logo.png');
      if (res.ok) {
        const blob = await res.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result;
          try {
            doc.addImage(dataUrl, 'PNG', 12, 3, 40, 16);
          } catch (e) {
            // ignore image errors
            console.error('addImage error', e);
          }
          // Title text
          doc.setTextColor(255,255,255);
          doc.setFontSize(16);
          doc.text('Offerte Videoproductie', 60, 14);

          // Body content
          doc.setTextColor(0,0,0);
          doc.setFontSize(12);
          doc.text(`Klant: ${client || '-'}`, 20, 38);
          doc.text(`Project: ${project || '-'}`, 20, 46);

          let y = 58;
          const rows = [
            ['Pre-productie', subtotal.pre],
            ['Crew', subtotal.crew],
            ['Apparatuur', subtotal.gear],
            ['Post-productie', subtotal.post],
            ['Reiskosten', subtotal.travel]
          ];
          rows.forEach(([label, val]) => {
            doc.text(`${label}: € ${val.toFixed(2)}`, 20, y);
            y += 8;
          });

          y += 6;
          doc.setFontSize(14);
          doc.setTextColor(91, 33, 182);
          doc.text(`Totaal: € ${total.toFixed(2)}`, 20, y);

          // Footer company info
          doc.setFontSize(10);
          doc.setTextColor(120);
          doc.text(`${companyInfo.name} | ${companyInfo.address} | KvK: ${companyInfo.kvk} | BTW: ${companyInfo.btw} | IBAN: ${companyInfo.iban}`, 20, 285);

          doc.save('offerte.pdf');
        };
        reader.readAsDataURL(blob);
        return;
      }
    } catch (err) {
      // ignore logo fetch error
      console.error('logo fetch error', err);
    }

    // If no logo, proceed without it
    doc.setTextColor(255,255,255);
    doc.setFontSize(16);
    doc.text('Offerte Videoproductie', 12, 14);

    doc.setTextColor(0,0,0);
    doc.setFontSize(12);
    doc.text(`Klant: ${client || '-'}`, 20, 38);
    doc.text(`Project: ${project || '-'}`, 20, 46);

    let y = 58;
    const rows = [
      ['Pre-productie', subtotal.pre],
      ['Crew', subtotal.crew],
      ['Apparatuur', subtotal.gear],
      ['Post-productie', subtotal.post],
      ['Reiskosten', subtotal.travel]
    ];
    rows.forEach(([label, val]) => {
      doc.text(`${label}: € ${val.toFixed(2)}`, 20, y);
      y += 8;
    });

    y += 6;
    doc.setFontSize(14);
    doc.setTextColor(91, 33, 182);
    doc.text(`Totaal: € ${total.toFixed(2)}`, 20, y);

    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`${companyInfo.name} | ${companyInfo.address} | KvK: ${companyInfo.kvk} | BTW: ${companyInfo.btw} | IBAN: ${companyInfo.iban}`, 20, 285);

    doc.save('offerte.pdf');
  };

  return (
    <div className="min-h-screen flex items-start justify-center p-8">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Offerte Generator</h1>
          <p className="text-sm text-gray-500">Vul snel in en exporteer direct naar PDF</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input className="border p-2 rounded" placeholder="Klantnaam" value={client} onChange={(e)=>setClient(e.target.value)} />
          <input className="border p-2 rounded" placeholder="Projectnaam" value={project} onChange={(e)=>setProject(e.target.value)} />

          <input type="number" className="border p-2 rounded" placeholder="Kilometers" value={km} onChange={(e)=>setKm(Number(e.target.value))} />

          <div className="space-y-2">
            <label className="block text-sm font-medium">Pre-productie (aantal blokken van 4u)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.pre} onChange={(e)=>handleChange('pre', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Cameraman Niek (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.niek} onChange={(e)=>handleChange('niek', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Cameraman Sven (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.sven} onChange={(e)=>handleChange('sven', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">FX6 (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.fx6} onChange={(e)=>handleChange('fx6', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">FX3 (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.fx3} onChange={(e)=>handleChange('fx3', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Audio set (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.audio} onChange={(e)=>handleChange('audio', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Gimbal (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.gimbal} onChange={(e)=>handleChange('gimbal', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Lenzen set (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.lenses} onChange={(e)=>handleChange('lenses', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Kleine lichtset F22c (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.lightset} onChange={(e)=>handleChange('lightset', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">600W spot (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.spot600w} onChange={(e)=>handleChange('spot600w', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Drone (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.drone} onChange={(e)=>handleChange('drone', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Montage (dagen)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.montage} onChange={(e)=>handleChange('montage', e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Dataopslag & muziek (0 of 1)</label>
            <input type="number" className="border p-2 rounded w-24" value={counts.storage} onChange={(e)=>handleChange('storage', e.target.value)} />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-lg font-bold">Totaal: €{total.toFixed(2)}</div>
          <div className="flex items-center gap-3">
            <button onClick={exportPDF} className="bg-indigo-600 text-white px-4 py-2 rounded">Exporteer als PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
}
