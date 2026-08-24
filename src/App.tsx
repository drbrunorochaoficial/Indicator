import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './components/Card';
import { InputGroup } from './components/InputGroup';
import { RepairType } from './types';

export default function App() {
  const [age, setAge] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [repairType, setRepairType] = useState<RepairType>('TAP');

  const [lvEdv, setLvEdv] = useState<string>('');
  const [lvEsv, setLvEsv] = useState<string>('');
  const [lvMass, setLvMass] = useState<string>('');

  const [rvEdv, setRvEdv] = useState<string>('');
  const [rvEsv, setRvEsv] = useState<string>('');
  const [rvMass, setRvMass] = useState<string>('');

  // Parsed values
  const parsedAge = parseFloat(age);
  const parsedHeight = parseFloat(height);
  const parsedWeight = parseFloat(weight);

  const parsedLvEdv = parseFloat(lvEdv);
  const parsedLvEsv = parseFloat(lvEsv);
  const parsedLvMass = parseFloat(lvMass);

  const parsedRvEdv = parseFloat(rvEdv);
  const parsedRvEsv = parseFloat(rvEsv);
  const parsedRvMass = parseFloat(rvMass);

  // Calculations
  const bsa = useMemo(() => {
    if (isNaN(parsedHeight) || isNaN(parsedWeight)) return null;
    // Haycock formula
    return 0.024265 * Math.pow(parsedHeight, 0.3964) * Math.pow(parsedWeight, 0.5378);
  }, [parsedHeight, parsedWeight]);

  const bmi = useMemo(() => {
    if (isNaN(parsedHeight) || isNaN(parsedWeight) || parsedHeight === 0) return null;
    const hM = parsedHeight / 100;
    return parsedWeight / (hM * hM);
  }, [parsedHeight, parsedWeight]);

  const rvesvi = useMemo(() => {
    if (isNaN(parsedRvEsv) || !bsa) return null;
    return parsedRvEsv / bsa;
  }, [parsedRvEsv, bsa]);

  const lvGfi = useMemo(() => {
    if (isNaN(parsedLvEdv) || isNaN(parsedLvEsv) || isNaN(parsedLvMass)) return null;
    return (100 * (parsedLvEdv - parsedLvEsv)) / (0.5 * (parsedLvEdv + parsedLvEsv) + parsedLvMass / 1.05);
  }, [parsedLvEdv, parsedLvEsv, parsedLvMass]);

  const rvGfi = useMemo(() => {
    if (isNaN(parsedRvEdv) || isNaN(parsedRvEsv) || isNaN(parsedRvMass)) return null;
    return (100 * (parsedRvEdv - parsedRvEsv)) / (0.5 * (parsedRvEdv + parsedRvEsv) + parsedRvMass / 1.05);
  }, [parsedRvEdv, parsedRvEsv, parsedRvMass]);

  const bvgfi = useMemo(() => {
    if (lvGfi === null || rvGfi === null) return null;
    return (lvGfi + rvGfi) / 2;
  }, [lvGfi, rvGfi]);

  const riskScore = useMemo(() => {
    if (isNaN(parsedAge) || bmi === null || rvesvi === null || bvgfi === null) return null;

    let score = 0;
    score += 0.05785 * parsedAge;

    if (bmi >= 30) {
      score += 0.53076;
    }

    if (repairType === 'CONDUIT') {
      score += 1.08807;
    } else if (repairType === 'OTHER') {
      score += 0.66857;
    }
    // Transannular patch adds 0

    score += 0.00883 * rvesvi;
    score -= 0.06769 * (bvgfi - 48);

    return score;
  }, [parsedAge, bmi, repairType, rvesvi, bvgfi]);

  const indices = [
    { label: 'BSA (Haycock)', value: bsa, unit: 'm²' },
    { label: 'BMI', value: bmi, unit: 'kg/m²' },
    { label: 'RVESVi', value: rvesvi, unit: 'mL/m²' },
    { label: 'LVGFI', value: lvGfi, unit: '' },
    { label: 'RVGFI', value: rvGfi, unit: '' },
    { label: 'BVGFI', value: bvgfi, unit: '' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F1EE] text-[#1D1D1B] font-sans selection:bg-[#1D1D1B] selection:text-[#F4F1EE] pb-12">
      <header className="border-b-2 border-[#1D1D1B] pb-6 mb-12 pt-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
          <div>
            <h1 className="text-6xl font-serif italic font-light tracking-tight leading-none text-[#1D1D1B]">
              Indicator
            </h1>
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold mt-3 opacity-60 text-[#1D1D1B]">
              rTOF Risk Stratification Protocol
            </p>
          </div>
          <div className="text-left sm:text-right text-[#1D1D1B] opacity-80">
            <p className="text-[10px] font-mono uppercase tracking-widest mb-1">Version 2.4.1 — Clinical Use Only</p>
            <p className="text-[10px] font-mono uppercase tracking-widest">Reference: rTOF Risk Calculator MS-2023</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          <div className="flex-1 w-full space-y-12">
            <Card>
              <CardHeader>
                <CardTitle>Patient Demographics</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                <InputGroup label="Age at CMR" id="age" value={age} onChange={setAge} unit="Years" />
                <InputGroup label="Height" id="height" value={height} onChange={setHeight} unit="cm" />
                <InputGroup label="Weight" id="weight" value={weight} onChange={setWeight} unit="kg" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Surgical History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-4">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-[#1D1D1B] opacity-40">Repair Morphology</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 border border-[#1D1D1B]/20">
                    {[
                      { id: 'TAP', label: 'Transannular Patch' },
                      { id: 'CONDUIT', label: 'RV-PA Conduit' },
                      { id: 'OTHER', label: 'Other' },
                    ].map((type) => (
                      <label
                        key={type.id}
                        className={`flex items-center justify-center px-4 py-4 cursor-pointer transition-colors border-b sm:border-b-0 sm:border-r border-[#1D1D1B]/20 last:border-b-0 last:border-r-0 ${
                          repairType === type.id
                            ? 'bg-[#1D1D1B] text-[#F4F1EE]'
                            : 'bg-transparent text-[#1D1D1B] hover:bg-[#EBE7E2]'
                        }`}
                      >
                        <input
                          type="radio"
                          className="sr-only"
                          name="repairType"
                          value={type.id}
                          checked={repairType === type.id}
                          onChange={() => setRepairType(type.id as RepairType)}
                        />
                        <span className={`text-[10px] uppercase font-bold tracking-widest text-center ${repairType === type.id ? 'opacity-100' : 'opacity-60'}`}>{type.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cardiac MRI Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-12">
                <div className="space-y-6">
                  <h4 className="text-[10px] font-bold text-[#1D1D1B] opacity-60 uppercase tracking-widest border-b border-[#1D1D1B]/10 pb-2">
                    Left Ventricle (LV)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    <InputGroup label="LV EDV" id="lvEdv" value={lvEdv} onChange={setLvEdv} unit="mL" />
                    <InputGroup label="LV ESV" id="lvEsv" value={lvEsv} onChange={setLvEsv} unit="mL" />
                    <InputGroup label="LV Mass" id="lvMass" value={lvMass} onChange={setLvMass} unit="g" />
                  </div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-[10px] font-bold text-[#1D1D1B] opacity-60 uppercase tracking-widest border-b border-[#1D1D1B]/10 pb-2">
                    Right Ventricle (RV)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    <InputGroup label="RV EDV" id="rvEdv" value={rvEdv} onChange={setRvEdv} unit="mL" />
                    <InputGroup label="RV ESV" id="rvEsv" value={rvEsv} onChange={setRvEsv} unit="mL" />
                    <InputGroup label="RV Mass" id="rvMass" value={rvMass} onChange={setRvMass} unit="g" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full lg:w-[420px] shrink-0 space-y-8 lg:sticky lg:top-8">
            <div className="relative h-[440px] flex flex-col justify-center items-center border border-[#1D1D1B] bg-white overflow-hidden">
              <div className="absolute top-6 left-6 text-[10px] uppercase font-bold opacity-40 tracking-widest text-[#1D1D1B]">
                Aggregate Score
              </div>
              
              <div className="text-[160px] font-serif leading-none tracking-tighter text-[#1D1D1B] z-10">
                {riskScore !== null ? riskScore.toFixed(1) : '--'}
              </div>
              
              {riskScore !== null && (
                <div className={`absolute top-[60%] z-20 px-4 py-1 text-xs uppercase font-bold tracking-[0.2em] transform -rotate-1 ${riskScore >= 4 ? 'bg-[#A63D33] text-white' : 'bg-[#1D1D1B] text-white'}`}>
                  {riskScore >= 4 ? 'High Risk Threshold' : 'Low Risk Category'}
                </div>
              )}
              
              <div className="absolute bottom-6 left-6 right-6 text-[9px] font-mono leading-relaxed opacity-40 text-center text-[#1D1D1B]">
                Based on the submitted parameters, computes probability of reoperation. A risk score ≥ 4 is categorized as high-risk.
              </div>
            </div>

            <div className="bg-[#EBE7E2] p-8 border border-[#1D1D1B]/10">
              <h3 className="text-[10px] uppercase font-bold tracking-widest mb-6 opacity-60 text-[#1D1D1B]">Calculated Indices</h3>
              <div className="space-y-0">
                {indices.map((idx, i) => (
                  <div key={i} className="flex justify-between items-baseline py-3 border-b border-[#1D1D1B]/10 last:border-0">
                    <span className="text-[10px] uppercase font-bold opacity-60 text-[#1D1D1B]">{idx.label}</span>
                    <span className="text-2xl font-serif italic text-[#1D1D1B]">
                      {idx.value !== null ? (
                        <>
                          {idx.value.toFixed(2)}
                          {idx.unit && <span className="text-[10px] uppercase font-semibold not-italic ml-2 opacity-60">{idx.unit}</span>}
                        </>
                      ) : (
                        <span className="opacity-40">--</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-8 pt-6 border-t border-[#1D1D1B]/20">
                <p className="text-[9px] font-mono leading-relaxed opacity-40 italic text-justify text-[#1D1D1B]">
                  Equation: 100 × (EDV-ESV) / (½(EDV+ESV) + (ventricular mass)/1.05). Scores validated against multi-center rTOF cohort studies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
