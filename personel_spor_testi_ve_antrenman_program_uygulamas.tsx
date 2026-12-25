import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Users,
  Sliders,
  BookmarkCheck,
  Sparkles,
  Download,
  Copy,
  Printer,
  Trash2,
  Eye,
  Upload,
  Search,
  RotateCcw,
  ShieldCheck,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Menu,
  X,
  Plus,
  ArrowRight,
  Clock,
  Dumbbell,
  UserCheck,
  FileText
} from 'lucide-react';

// --- 1. VARSAYILAN YAŞ STANDARTLARI ---
const DEFAULT_STANDARDS = {
  '18-25': { sinav: 45, mekik: 50, barfiks: 10, kosu_3000m: 13.5 },
  '26-30': { sinav: 40, mekik: 45, barfiks: 9, kosu_3000m: 14.0 },
  '31-35': { sinav: 35, mekik: 40, barfiks: 8, kosu_3000m: 14.5 },
  '36-42': { sinav: 30, mekik: 35, barfiks: 7, kosu_3000m: 15.0 }
};

// --- 2. ÖRNEK BAŞLANGIÇ PERSONEL KAYITLARI ---
const INITIAL_PERSONNEL = [
  {
    id: 'p-1',
    adSoyad: 'Ahmet Yılmaz',
    rutbe: 'P.Uzm.Çvş.',
    yas: 32,
    boy: 178,
    kilo: 84,
    vki: 26.5,
    sinav: 33,
    mekik: 42,
    barfiks: 8,
    kosu: '15:12'
  },
  {
    id: 'p-2',
    adSoyad: 'Mehmet Demir',
    rutbe: 'Astsb.Kd.Çvş.',
    yas: 28,
    boy: 175,
    kilo: 70,
    vki: 22.9,
    sinav: 44,
    mekik: 48,
    barfiks: 11,
    kosu: '13:18'
  },
  {
    id: 'p-3',
    adSoyad: 'Burak Kaya',
    rutbe: 'P.Uzm.Onb.',
    yas: 23,
    boy: 182,
    kilo: 88,
    vki: 26.6,
    sinav: 39,
    mekik: 44,
    barfiks: 7,
    kosu: '14:15'
  },
  {
    id: 'p-4',
    adSoyad: 'Serkan Aydın',
    rutbe: 'Yzb.',
    yas: 38,
    boy: 176,
    kilo: 76,
    vki: 24.5,
    sinav: 34,
    mekik: 38,
    barfiks: 8,
    kosu: '14:25'
  }
];

// --- 3. YARDIMCI FONKSİYONLAR ---
const getAgeGroup = (age) => {
  const num = Number(age) || 18;
  if (num >= 36) return '36-42';
  if (num >= 31) return '31-35';
  if (num >= 26) return '26-30';
  return '18-25';
};

const parseRunTime = (val) => {
  const str = String(val || '').trim();
  if (!str) return NaN;
  if (str.includes(':')) {
    const parts = str.split(':');
    const min = parseFloat(parts[0]);
    const sec = parseFloat(parts[1] || '0');
    if (isNaN(min) || isNaN(sec)) return NaN;
    return Number((min + sec / 60).toFixed(2));
  }
  return parseFloat(str.replace(',', '.'));
};

const formatMinutesToClock = (decMinutes) => {
  if (isNaN(decMinutes) || decMinutes <= 0) return '-';
  const mins = Math.floor(decMinutes);
  const secs = Math.round((decMinutes - mins) * 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

const getBmiInfo = (bmi) => {
  const val = Number(bmi);
  if (!val || isNaN(val) || val <= 0) {
    return { label: 'Bilinmiyor', color: 'bg-slate-700/50 text-slate-300 border-slate-600' };
  }
  if (val < 18.5) {
    return { label: 'Zayıf', color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
  }
  if (val < 25.0) {
    return { label: 'Normal', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
  }
  if (val < 30.0) {
    return { label: 'Fazla Kilolu', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
  }
  return { label: 'Obezite', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' };
};

const evaluatePerson = (person, standards) => {
  const group = getAgeGroup(person.yas);
  const target = standards[group] || DEFAULT_STANDARDS[group];
  const sinav = Number(person.sinav) || 0;
  const mekik = Number(person.mekik) || 0;
  const barfiks = Number(person.barfiks) || 0;
  const kosuDec = parseRunTime(person.kosu);
  const validKosu = !isNaN(kosuDec) && kosuDec > 0;

  const results = [
    {
      key: 'sinav',
      label: 'Şınav',
      value: sinav,
      target: target.sinav,
      displayValue: `${sinav} tekrar`,
      displayTarget: `${target.sinav} tekrar`,
      passed: sinav >= target.sinav,
      diff: sinav - target.sinav,
      diffText: `${sinav - target.sinav >= 0 ? '+' : ''}${sinav - target.sinav}`,
      pct: Math.min(100, Math.round((sinav / Math.max(1, target.sinav)) * 100))
    },
    {
      key: 'mekik',
      label: 'Mekik',
      value: mekik,
      target: target.mekik,
      displayValue: `${mekik} tekrar`,
      displayTarget: `${target.mekik} tekrar`,
      passed: mekik >= target.mekik,
      diff: mekik - target.mekik,
      diffText: `${mekik - target.mekik >= 0 ? '+' : ''}${mekik - target.mekik}`,
      pct: Math.min(100, Math.round((mekik / Math.max(1, target.mekik)) * 100))
    },
    {
      key: 'barfiks',
      label: 'Barfiks',
      value: barfiks,
      target: target.barfiks,
      displayValue: `${barfiks} tekrar`,
      displayTarget: `${target.barfiks} tekrar`,
      passed: barfiks >= target.barfiks,
      diff: barfiks - target.barfiks,
      diffText: `${barfiks - target.barfiks >= 0 ? '+' : ''}${barfiks - target.barfiks}`,
      pct: Math.min(100, Math.round((barfiks / Math.max(1, target.barfiks)) * 100))
    },
    {
      key: 'kosu_3000m',
      label: '3000m Koşu',
      value: validKosu ? kosuDec : 0,
      target: target.kosu_3000m,
      displayValue: validKosu ? `${formatMinutesToClock(kosuDec)} (${kosuDec.toFixed(1)} dk)` : 'Geçersiz',
      displayTarget: `${formatMinutesToClock(target.kosu_3000m)} (${target.kosu_3000m.toFixed(1)} dk)`,
      passed: validKosu ? kosuDec <= target.kosu_3000m : false,
      diff: validKosu ? Number((target.kosu_3000m - kosuDec).toFixed(2)) : 0,
      diffText: validKosu
        ? `${target.kosu_3000m - kosuDec >= 0 ? '+' : ''}${(target.kosu_3000m - kosuDec).toFixed(1)} dk`
        : '-',
      pct: validKosu ? Math.min(100, Math.round((target.kosu_3000m / kosuDec) * 100)) : 0
    }
  ];

  const anyFailed = results.some((r) => !r.passed);
  return {
    group,
    results,
    mode: anyFailed ? 'GELISIM' : 'KORUMA',
    kosuEksik: !results[3].passed,
    failedBranches: results.filter((r) => !r.passed).map((r) => r.label)
  };
};

// Basit ve güvenli Markdown -> React/HTML görüntüleyici
const MarkdownViewer = ({ content }) => {
  if (!content) return null;
  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Tablo algılama
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const headers = tableLines[0].split('|').filter(Boolean).map((c) => c.trim());
      const rows = tableLines
        .slice(2)
        .map((r) => r.split('|').filter(Boolean).map((c) => c.trim()));
      elements.push(
        <div key={`t-${i}`} className="overflow-x-auto my-4 rounded-xl border border-slate-700/80">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/90 text-slate-100">
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3 py-2.5 font-semibold border-b border-slate-700">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-slate-900/60' : 'bg-slate-900/30'}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-slate-300">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} className="text-base font-bold text-amber-400 mt-4 mb-2">
          {renderInline(line.replace('### ', ''))}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} className="text-lg font-bold text-sky-400 mt-5 mb-2 border-b border-slate-800 pb-1">
          {renderInline(line.replace('## ', ''))}
        </h2>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h1 key={i} className="text-xl font-bold text-white mt-4 mb-3 border-b border-slate-700 pb-2">
          {renderInline(line.replace('# ', ''))}
        </h1>
      );
    } else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      elements.push(
        <li key={i} className="ml-5 list-disc text-slate-300 text-sm my-1 leading-relaxed">
          {renderInline(line.trim().slice(2))}
        </li>
      );
    } else if (line.trim() === '---') {
      elements.push(<hr key={i} className="border-slate-800 my-4" />);
    } else if (line.trim() !== '') {
      elements.push(
        <p key={i} className="text-slate-300 text-sm my-1.5 leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
    i++;
  }

  return <div>{elements}</div>;
};

const renderInline = (text) => {
  const parts = String(text).split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-white font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 text-xs">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

// --- 4. ANA UYGULAMA BİLEŞENİ ---
export default function App() {
  const [activeTab, setActiveTab] = useState('evaluate'); // evaluate | list | standards | saved
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Standartlar (localStorage ile kalıcı)
  const [standards, setStandards] = useState(() => {
    try {
      const saved = localStorage.getItem('spor_standards_v1');
      return saved ? JSON.parse(saved) : DEFAULT_STANDARDS;
    } catch {
      return DEFAULT_STANDARDS;
    }
  });

  // Personel Listesi
  const [personnelList, setPersonnelList] = useState(() => {
    try {
      const saved = localStorage.getItem('spor_personnel_v1');
      return saved ? JSON.parse(saved) : INITIAL_PERSONNEL;
    } catch {
      return INITIAL_PERSONNEL;
    }
  });

  // Kayıtlı Programlar
  const [savedPrograms, setSavedPrograms] = useState(() => {
    try {
      const saved = localStorage.getItem('spor_programs_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Form Durumu
  const [form, setForm] = useState({
    adSoyad: 'Ahmet Yılmaz',
    rutbe: 'P.Uzm.Çvş.',
    yas: 32,
    boy: 178,
    kilo: 84,
    vki: 26.5,
    sinav: 33,
    mekik: 42,
    barfiks: 8,
    kosu: '15:12'
  });

  // Aktif Üretilen Program
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedProgram, setGeneratedProgram] = useState(null);
  const [selectedSavedProgram, setSelectedSavedProgram] = useState(null);

  // Arama & Filtreleme (Personel Listesi)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | GELISIM | KORUMA

  // Bildirimler (Toast)
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('spor_standards_v1', JSON.stringify(standards));
    } catch {}
  }, [standards]);

  useEffect(() => {
    try {
      localStorage.setItem('spor_personnel_v1', JSON.stringify(personnelList));
    } catch {}
  }, [personnelList]);

  useEffect(() => {
    try {
      localStorage.setItem('spor_programs_v1', JSON.stringify(savedPrograms));
    } catch {}
  }, [savedPrograms]);

  // Canlı Değerlendirme
  const evaluation = useMemo(() => evaluatePerson(form, standards), [form, standards]);
  const bmiInfo = useMemo(() => getBmiInfo(form.vki), [form.vki]);

  // Boy / Kilo değişince VKİ otomatik hesapla
  const handleHeightWeightChange = (field, value) => {
    const updated = { ...form, [field]: value };
    let b = parseFloat(updated.boy);
    const k = parseFloat(updated.kilo);
    if (!isNaN(b) && !isNaN(k) && b > 0 && k > 0) {
      if (b > 3) b = b / 100;
      updated.vki = Number((k / (b * b)).toFixed(1));
    }
    setForm(updated);
  };

  // --- GEMINI API İLE PROGRAM ÜRETİMİ ---
  const handleGenerateProgram = async () => {
    if (!form.adSoyad.trim()) {
      showToast('Lütfen personelin Ad Soyad bilgisini girin.', 'warning');
      return;
    }
    const kosuDec = parseRunTime(form.kosu);
    if (isNaN(kosuDec) || kosuDec <= 0) {
      showToast('Lütfen 3000m koşu süresini doğru formatta girin (örn: 14.5 veya 14:30).', 'warning');
      return;
    }

    setIsGenerating(true);
    const apiKey = ''; // Runtime tarafından otomatik sağlanır
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

    const systemInstruction =
      'Sen Türk Silahlı Kuvvetleri/kurumsal personel kondisyon standartlarına hakim, deneyimli bir spor bilimcisi ve kondisyonerisin. Yanıtlarını net, motive edici, Türkçe ve düzenli Markdown (başlıklar, tablolar, maddeler) formatında ver.';

    const tabloSatirlari = evaluation.results
      .map(
        (r) =>
          `- ${r.label}: Sonuç=${r.displayValue}, Yaş Standardı=${r.displayTarget}, Fark=${r.diffText}, Durum=${r.passed ? 'UYGUN' : 'EKSİK'}`
      )
      .join('\n');

    const amac =
      evaluation.mode === 'GELISIM'
        ? 'Personel yaş standartlarını SAĞLAMIYOR. Eksik branşları kapatmaya odaklı, kademeli yüklenmeli 4 haftalık (haftada 4 gün) GELİŞİM / TELAFİ programı hazırla.'
        : 'Personel tüm yaş standartlarını SAĞLIYOR. Mevcut performansını ve standartlarını koruyacak, sürantrenman yaratmayan 4 haftalık (haftada 3-4 gün) KORUMA programı hazırla.';

    const ozelKurallar = [
      '- Her antrenman gününe kısa Isınma (5-10 dk), Ana Setler ve Soğuma/Esneme (5-10 dk) ekle.',
      '- Dinlenme günlerini açıkça belirt.',
      evaluation.kosuEksik
        ? '- 3000m koşu EKSİK olduğu için mutlaka interval (aralıklı) ve tempo koşusu antrenmanları ekle.'
        : '- 3000m koşu uygunsa dayanıklılığı koruyacak düşük-orta tempolu koşular ver.',
      form.vki >= 25
        ? '- Personelin VKİ değeri 25 ve üzerinde olduğundan eklem koruyucu düşük darbeli öneriler ve barfiks için destekli/negatif tekrar varyasyonları ekle.'
        : '- Form ve teknik kalitesini ön planda tut.'
    ].join('\n');

    const userQuery = `
${amac}

Personel Bilgileri:
- Ad Soyad: ${form.adSoyad}
- Rütbe: ${form.rutbe || '-'}
- Yaş / Grup: ${form.yas} (${evaluation.group} Yaş Grubu)
- VKİ: ${form.vki} (${bmiInfo.label})

Branş Karşılaştırması:
${tabloSatirlari}

Özel Kurallar:
${ozelKurallar}

Lütfen çıktıyı şu bölümlerle oluştur:
1. Kısa Durum Değerlendirmesi
2. 4 Haftalık Detaylı Antrenman Planı (Haftalara göre tablo halinde)
3. Isınma, Soğuma ve Toparlanma Önerileri
4. Beslenme / Hidrasyon Notu (kısa ve pratik)
`;

    try {
      const delays = [1000, 2000, 4000];
      let text = '';
      for (let attempt = 0; attempt <= delays.length; attempt++) {
        try {
          const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: userQuery }] }],
              systemInstruction: { parts: [{ text: systemInstruction }] }
            })
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
          if (!text) throw new Error('Boş yanıt alındı.');
          break;
        } catch (err) {
          if (attempt < delays.length) {
            await new Promise((r) => setTimeout(r, delays[attempt]));
          } else {
            throw err;
          }
        }
      }

      const nowStr = new Date().toLocaleString('tr-TR');
      const fullMarkdown =
        `# ${form.adSoyad} (${form.rutbe}) — ${
          evaluation.mode === 'GELISIM' ? 'GELİŞİM / TELAFİ PROGRAMI' : 'KORUMA PROGRAMI'
        }\n\n` +
        `- **Yaş / Grup:** ${form.yas} (${evaluation.group} Yaş Grubu)\n` +
        `- **VKİ:** ${form.vki} (${bmiInfo.label})\n` +
        `- **Oluşturulma:** ${nowStr}\n\n` +
        `## Branş Değerlendirme Özeti\n\n` +
        `| Branş | Sonuç | Yaş Standardı | Fark | Durum |\n|---|---|---|---|---|\n` +
        evaluation.results
          .map(
            (r) =>
              `| ${r.label} | ${r.displayValue} | ${r.displayTarget} | ${r.diffText} | ${
                r.passed ? 'Uygun' : 'Eksik'
              } |`
          )
          .join('\n') +
        `\n\n---\n\n${text}\n`;

      const record = {
        id: `prog-${Date.now()}`,
        adSoyad: form.adSoyad,
        rutbe: form.rutbe,
        yas: form.yas,
        group: evaluation.group,
        vki: form.vki,
        bmiLabel: bmiInfo.label,
        mode: evaluation.mode,
        date: nowStr,
        content: text,
        fullMarkdown
      };

      setGeneratedProgram(record);
      setSavedPrograms((prev) => [record, ...prev]);

      // Personeli listede güncelle veya ekle
      setPersonnelList((prev) => {
        const existsIdx = prev.findIndex(
          (p) => p.adSoyad.toLowerCase() === form.adSoyad.trim().toLowerCase()
        );
        const updatedPerson = {
          id: existsIdx >= 0 ? prev[existsIdx].id : `p-${Date.now()}`,
          ...form
        };
        if (existsIdx >= 0) {
          const copy = [...prev];
          copy[existsIdx] = updatedPerson;
          return copy;
        }
        return [updatedPerson, ...prev];
      });

      showToast('4 haftalık program başarıyla oluşturuldu ve kaydedildi!', 'success');
    } catch (err) {
      showToast('Program üretilirken hata oluştu: ' + err.message, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // --- İNDİRME / KOPYALAMA / YAZDIRMA ---
  const downloadMarkdown = (programObj) => {
    if (!programObj) return;
    const safeName = programObj.adSoyad.replace(/[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ_-]/g, '_');
    const filename = `${safeName}_${programObj.mode.toLowerCase()}_program.md`;
    const blob = new Blob([programObj.fullMarkdown || programObj.content], {
      type: 'text/markdown;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`${filename} indirildi.`, 'success');
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(
      () => showToast('Program panoya kopyalandı!', 'success'),
      () => showToast('Kopyalama başarısız oldu.', 'error')
    );
  };

  // --- CSV İÇE AKTARMA ---
  const handleCsvImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = String(evt.target?.result || '');
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) {
          showToast('CSV dosyası boş veya geçersiz.', 'warning');
          return;
        }
        const sep = lines[0].includes(';') ? ';' : ',';
        const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
        const imported = [];

        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(sep).map((c) => c.trim());
          if (cols.length < 4) continue;
          const getCol = (names, fallback = '') => {
            const idx = headers.findIndex((h) => names.some((n) => h.includes(n)));
            return idx >= 0 ? cols[idx] : fallback;
          };
          const adSoyad = getCol(['ad', 'isim', 'name'], `Personel ${i}`);
          const rutbe = getCol(['rutbe', 'rütbe', 'unvan'], '-');
          const yas = parseInt(getCol(['yas', 'yaş'], '30'), 10) || 30;
          const boy = parseFloat(getCol(['boy'], '175').replace(',', '.')) || 175;
          const kilo = parseFloat(getCol(['kilo'], '78').replace(',', '.')) || 78;
          const vkiRaw = getCol(['vki', 'bmi'], '');
          const bM = boy > 3 ? boy / 100 : boy;
          const vki = vkiRaw
            ? parseFloat(vkiRaw.replace(',', '.'))
            : Number((kilo / (bM * bM)).toFixed(1));
          const sinav = parseFloat(getCol(['sinav', 'şınav'], '35').replace(',', '.')) || 0;
          const mekik = parseFloat(getCol(['mekik'], '40').replace(',', '.')) || 0;
          const barfiks = parseFloat(getCol(['barfiks'], '8').replace(',', '.')) || 0;
          const kosu = getCol(['kosu', 'koşu', '3000'], '14.5') || '14.5';

          imported.push({
            id: `csv-${Date.now()}-${i}`,
            adSoyad,
            rutbe,
            yas,
            boy,
            kilo,
            vki: isNaN(vki) ? 24.0 : vki,
            sinav,
            mekik,
            barfiks,
            kosu
          });
        }

        if (imported.length > 0) {
          setPersonnelList((prev) => [...imported, ...prev]);
          showToast(`${imported.length} personel başarıyla içe aktarıldı.`, 'success');
        } else {
          showToast('CSV içinde geçerli satır bulunamadı.', 'warning');
        }
      } catch (err) {
        showToast('CSV okuma hatası: ' + err.message, 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Filtrelenmiş Personel Listesi
  const filteredPersonnel = useMemo(() => {
    return personnelList
      .map((p) => ({ ...p, eval: evaluatePerson(p, standards) }))
      .filter((p) => {
        const matchesSearch =
          p.adSoyad.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.rutbe || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = statusFilter === 'ALL' || p.eval.mode === statusFilter;
        return matchesSearch && matchesFilter;
      });
  }, [personnelList, standards, searchQuery, statusFilter]);

  // Menü Öğeleri
  const navItems = [
    { id: 'evaluate', label: 'Değerlendirme & Program', icon: Activity },
    { id: 'list', label: 'Personel Listesi & İçe Aktar', icon: Users, badge: personnelList.length },
    { id: 'standards', label: 'Yaş Standartları', icon: Sliders },
    { id: 'saved', label: 'Kayıtlı Programlar', icon: BookmarkCheck, badge: savedPrograms.length }
  ];

  return (
    <div className="min-h-screen bg-[#070d19] text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Toast Bildirimi */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-semibold transition-all print:hidden ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200'
              : toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-500/50 text-rose-200'
              : toast.type === 'warning'
              ? 'bg-amber-950/95 border-amber-500/50 text-amber-200'
              : 'bg-slate-800 border-sky-500/50 text-sky-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Mobil Üst Bar */}
      <div className="lg:hidden bg-[#0b1528] border-b border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-30 print:hidden">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-sm text-white">Spor Testi Asistanı</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-slate-800 text-slate-200"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sol Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col w-full lg:w-72 bg-[#0b1528] border-r border-slate-800/80 shrink-0 lg:sticky lg:top-0 lg:h-screen z-20 print:hidden`}
      >
        <div className="hidden lg:flex items-center gap-3 p-6 border-b border-slate-800/80">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-900/30">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base text-white leading-tight">Spor Testi</h1>
            <p className="text-[11px] text-slate-400">Kondisyon & AI Program</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-500">
          <div className="flex items-center gap-2 text-slate-400 mb-1 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Gemini AI Destekli
          </div>
          Kişiye özel 4 haftalık gelişim ve koruma planlama sistemi.
        </div>
      </aside>

      {/* Ana Ekran */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        {/* SEKME 1: DEĞERLENDİRME & PROGRAM */}
        {activeTab === 'evaluate' && (
          <div className="space-y-6">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
              <div>
                <h2 className="text-2xl font-bold text-white">Değerlendirme & Program</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Personel verilerini girerek yaş standartlarını kontrol edin ve 4 haftalık plan oluşturun.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('list')}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-2 transition"
              >
                <Users className="w-3.5 h-3.5 text-sky-400" /> Listeden Personel Seç
              </button>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Sol: Giriş Formu */}
              <div className="xl:col-span-5 bg-[#0b1528] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 print:hidden">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                  <UserCheck className="w-4 h-4 text-emerald-400" /> Personel & Spor Sonuçları
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Ad Soyad</label>
                    <input
                      type="text"
                      value={form.adSoyad}
                      onChange={(e) => setForm({ ...form, adSoyad: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Rütbe / Unvan</label>
                    <input
                      type="text"
                      value={form.rutbe}
                      onChange={(e) => setForm({ ...form, rutbe: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Yaş</label>
                    <input
                      type="number"
                      min="18"
                      max="60"
                      value={form.yas}
                      onChange={(e) => setForm({ ...form, yas: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Boy (cm/m)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.boy}
                      onChange={(e) => handleHeightWeightChange('boy', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Kilo (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.kilo}
                      onChange={(e) => handleHeightWeightChange('kilo', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="bg-[#070d19] border border-slate-800 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <label className="block text-[11px] text-slate-400">VKİ (Doğrudan düzenlenebilir)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.vki}
                      onChange={(e) => setForm({ ...form, vki: parseFloat(e.target.value) || 0 })}
                      className="w-24 mt-1 px-2.5 py-1 rounded-lg bg-[#0b1528] border border-slate-700 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-slate-400 mb-1">VKİ Sınıfı</span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${bmiInfo.color}`}>
                      {bmiInfo.label}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-3">
                  <h4 className="text-xs font-semibold text-slate-300 mb-2.5 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-amber-400" /> Spor Branşları
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Şınav (tekrar)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.sinav}
                        onChange={(e) => setForm({ ...form, sinav: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Mekik (tekrar)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.mekik}
                        onChange={(e) => setForm({ ...form, mekik: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Barfiks (tekrar)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.barfiks}
                        onChange={(e) => setForm({ ...form, barfiks: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">3000m Koşu (13.5 / 13:30)</label>
                      <input
                        type="text"
                        value={form.kosu}
                        onChange={(e) => setForm({ ...form, kosu: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleGenerateProgram}
                  disabled={isGenerating}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 transition"
                >
                  {isGenerating ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      Program Hazırlanıyor...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Yapay Zeka Programı Hazırla
                    </>
                  )}
                </button>
              </div>

              {/* Sağ: Canlı Karşılaştırma & AI Program */}
              <div className="xl:col-span-7 space-y-5">
                {/* Otomatik Mod Kartı */}
                <div
                  className={`rounded-2xl p-5 border shadow-xl ${
                    evaluation.mode === 'GELISIM'
                      ? 'bg-gradient-to-r from-amber-950/60 to-[#0b1528] border-amber-500/40'
                      : 'bg-gradient-to-r from-emerald-950/60 to-[#0b1528] border-emerald-500/40'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        evaluation.mode === 'GELISIM'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {evaluation.mode === 'GELISIM' ? (
                        <Flame className="w-6 h-6" />
                      ) : (
                        <ShieldCheck className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            evaluation.mode === 'GELISIM'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {evaluation.mode === 'GELISIM'
                            ? 'GELİŞİM / TELAFİ PROGRAMI'
                            : 'KORUMA PROGRAMI'}
                        </span>
                        <span className="text-[11px] text-slate-300 bg-slate-900/70 px-2.5 py-0.5 rounded-full border border-slate-700">
                          {evaluation.group} Yaş Grubu
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1.5">
                        {form.adSoyad || 'Personel'} —{' '}
                        {evaluation.mode === 'GELISIM'
                          ? `${evaluation.failedBranches.length} Eksik Branş Tespit Edildi`
                          : 'Tüm Standartlar Sağlandı'}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {evaluation.mode === 'GELISIM'
                          ? `Geliştirilmesi gereken branşlar: ${evaluation.failedBranches.join(', ')}`
                          : 'Mevcut kondisyon seviyesini koruyacak dengeli antrenman önerilir.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Karşılaştırma Tablosu */}
                <div className="bg-[#0b1528] border border-slate-800 rounded-2xl p-5 shadow-xl">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-sky-400" /> Yaş Standardı Karşılaştırma Tablosu
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-800 text-[11px] uppercase">
                          <th className="py-2 px-2">Branş</th>
                          <th className="py-2 px-2">Sonuç</th>
                          <th className="py-2 px-2">Standart</th>
                          <th className="py-2 px-2">Fark</th>
                          <th className="py-2 px-2 w-28">İlerleme</th>
                          <th className="py-2 px-2 text-right">Durum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {evaluation.results.map((r) => (
                          <tr key={r.key}>
                            <td className="py-3 px-2 font-semibold text-white">{r.label}</td>
                            <td className="py-3 px-2 text-slate-200">{r.displayValue}</td>
                            <td className="py-3 px-2 text-slate-400">{r.displayTarget}</td>
                            <td
                              className={`py-3 px-2 font-semibold ${
                                r.passed ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {r.diffText}
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-1.5">
                                <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                                  <div
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                      r.passed ? 'bg-emerald-500' : 'bg-amber-500'
                                    }`}
                                    style={{ width: `${r.pct}%` }}
                                  />
                                </div>
                                <span className="text-[10px] text-slate-400 w-7 text-right">
                                  {r.pct}%
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-2 text-right">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                  r.passed
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                }`}
                              >
                                {r.passed ? 'Uygun' : 'Eksik'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Üretilen Yapay Zeka Programı */}
                {generatedProgram && (
                  <div className="bg-[#0b1528] border border-slate-800 rounded-2xl p-5 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
                      <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-400" />
                          4 Haftalık Antrenman Programı
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {generatedProgram.adSoyad} • {generatedProgram.date}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <button
                          onClick={() => copyToClipboard(generatedProgram.fullMarkdown)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" /> Kopyala
                        </button>
                        <button
                          onClick={() => downloadMarkdown(generatedProgram)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-medium border border-slate-700 flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" /> .md İndir
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" /> Yazdır / PDF
                        </button>
                      </div>
                    </div>
                    <MarkdownViewer content={generatedProgram.content} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SEKME 2: PERSONEL LİSTESİ & İÇE AKTAR */}
        {activeTab === 'list' && (
          <div className="space-y-5">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Personel Listesi & İçe Aktar</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  CSV yükleyip toplu kontrol yapın veya listeden bir personeli tek tıkla değerlendirmeye gönderin.
                </p>
              </div>
              <label className="cursor-pointer px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg transition self-start">
                <Upload className="w-4 h-4" />
                <span>CSV İçe Aktar</span>
                <input type="file" accept=".csv,.txt" onChange={handleCsvImport} className="hidden" />
              </label>
            </header>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ad soyad veya rütbe ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0b1528] border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex items-center gap-2">
                {[
                  { id: 'ALL', label: 'Tümü' },
                  { id: 'GELISIM', label: 'Gelişim Gerekli' },
                  { id: 'KORUMA', label: 'Koruma' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                      statusFilter === f.id
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-[#0b1528] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#0b1528] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Personel</th>
                      <th className="py-3 px-4">Yaş / Grup</th>
                      <th className="py-3 px-4">VKİ</th>
                      <th className="py-3 px-4">Branşlar (Ş/M/B/K)</th>
                      <th className="py-3 px-4">Durum</th>
                      <th className="py-3 px-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredPersonnel.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{p.adSoyad}</div>
                          <div className="text-[11px] text-slate-400">{p.rutbe}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          {p.yas} <span className="text-slate-500">({p.eval.group})</span>
                        </td>
                        <td className="py-3 px-4 text-slate-300">{p.vki}</td>
                        <td className="py-3 px-4 text-slate-300">
                          {p.sinav} / {p.mekik} / {p.barfiks} / {p.kosu}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              p.eval.mode === 'GELISIM'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            {p.eval.mode === 'GELISIM' ? 'Gelişim Gerekli' : 'Koruma'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setForm({
                                adSoyad: p.adSoyad,
                                rutbe: p.rutbe,
                                yas: p.yas,
                                boy: p.boy,
                                kilo: p.kilo,
                                vki: p.vki,
                                sinav: p.sinav,
                                mekik: p.mekik,
                                barfiks: p.barfiks,
                                kosu: p.kosu
                              });
                              setActiveTab('evaluate');
                              showToast(`${p.adSoyad} değerlendirme ekranına aktarıldı.`, 'info');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition"
                          >
                            Programa Gönder <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredPersonnel.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-sm">
                  Kriterlere uygun personel bulunamadı.
                </div>
              )}
            </div>
          </div>
        )}

        {/* SEKME 3: YAŞ STANDARTLARI */}
        {activeTab === 'standards' && (
          <div className="space-y-5">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-white">Yaş Standartları</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Her yaş grubu için baraj değerlerini buradan güncelleyebilirsiniz. Değişiklikler otomatik kaydedilir.
                </p>
              </div>
              <button
                onClick={() => {
                  setStandards(DEFAULT_STANDARDS);
                  showToast('Yaş standartları varsayılan değerlere sıfırlandı.', 'info');
                }}
                className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" /> Varsayılana Sıfırla
              </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Object.keys(standards).map((group) => (
                <div
                  key={group}
                  className="bg-[#0b1528] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-lg font-bold text-white">{group} Yaş Grubu</h3>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      Aktif Baraj
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Şınav (tekrar)</label>
                      <input
                        type="number"
                        value={standards[group].sinav}
                        onChange={(e) =>
                          setStandards({
                            ...standards,
                            [group]: { ...standards[group], sinav: parseFloat(e.target.value) || 0 }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Mekik (tekrar)</label>
                      <input
                        type="number"
                        value={standards[group].mekik}
                        onChange={(e) =>
                          setStandards({
                            ...standards,
                            [group]: { ...standards[group], mekik: parseFloat(e.target.value) || 0 }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Barfiks (tekrar)</label>
                      <input
                        type="number"
                        value={standards[group].barfiks}
                        onChange={(e) =>
                          setStandards({
                            ...standards,
                            [group]: { ...standards[group], barfiks: parseFloat(e.target.value) || 0 }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">3000m Koşu (dk)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={standards[group].kosu_3000m}
                        onChange={(e) =>
                          setStandards({
                            ...standards,
                            [group]: {
                              ...standards[group],
                              kosu_3000m: parseFloat(e.target.value) || 0
                            }
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#070d19] border border-slate-700 text-white text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SEKME 4: KAYITLI PROGRAMLAR */}
        {activeTab === 'saved' && (
          <div className="space-y-5">
            <header>
              <h2 className="text-2xl font-bold text-white">Kayıtlı Programlar</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Daha önce üretilen tüm 4 haftalık antrenman programlarının geçmişi.
              </p>
            </header>

            {savedPrograms.length === 0 ? (
              <div className="bg-[#0b1528] border border-dashed border-slate-700 rounded-2xl p-12 text-center">
                <BookmarkCheck className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-200">Henüz kayıtlı program yok</h3>
                <p className="text-xs text-slate-400 mt-1">
                  "Değerlendirme & Program" sekmesinden ilk programınızı oluşturabilirsiniz.
                </p>
                <button
                  onClick={() => setActiveTab('evaluate')}
                  className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Yeni Değerlendirme
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {savedPrograms.map((prog) => (
                    <div
                      key={prog.id}
                      onClick={() => setSelectedSavedProgram(prog)}
                      className={`p-4 rounded-2xl border cursor-pointer transition ${
                        selectedSavedProgram?.id === prog.id
                          ? 'bg-emerald-500/10 border-emerald-500/40'
                          : 'bg-[#0b1528] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white text-sm">{prog.adSoyad}</div>
                          <div className="text-[11px] text-slate-400">
                            {prog.rutbe} • {prog.group} Yaş • {prog.date}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            prog.mode === 'GELISIM'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {prog.mode === 'GELISIM' ? 'GELİŞİM' : 'KORUMA'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSavedProgram(prog);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-[11px] flex items-center gap-1 hover:bg-slate-700"
                        >
                          <Eye className="w-3 h-3" /> Aç
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadMarkdown(prog);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 text-sky-300 text-[11px] flex items-center gap-1 hover:bg-slate-700"
                        >
                          <Download className="w-3 h-3" /> .md
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSavedPrograms((prev) => prev.filter((x) => x.id !== prog.id));
                            if (selectedSavedProgram?.id === prog.id) setSelectedSavedProgram(null);
                            showToast('Program silindi.', 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-300 text-[11px] flex items-center gap-1 hover:bg-rose-500/20 ml-auto"
                        >
                          <Trash2 className="w-3 h-3" /> Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-7">
                  {selectedSavedProgram ? (
                    <div className="bg-[#0b1528] border border-slate-800 rounded-2xl p-5 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                        <div>
                          <h3 className="font-bold text-white">{selectedSavedProgram.adSoyad}</h3>
                          <p className="text-[11px] text-slate-400">
                            {selectedSavedProgram.date} • VKİ: {selectedSavedProgram.vki} (
                            {selectedSavedProgram.bmiLabel})
                          </p>
                        </div>
                        <button
                          onClick={() => downloadMarkdown(selectedSavedProgram)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" /> .md İndir
                        </button>
                      </div>
                      <MarkdownViewer content={selectedSavedProgram.content} />
                    </div>
                  ) : (
                    <div className="bg-[#0b1528]/60 border border-dashed border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-sm">
                      İncelemek için sol taraftan bir kayıtlı program seçin.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}