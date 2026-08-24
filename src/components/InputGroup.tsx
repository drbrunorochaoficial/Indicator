import React from 'react';

interface InputGroupProps {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  unit?: string;
  type?: 'number' | 'text';
}

export function InputGroup({ label, id, value, onChange, placeholder, unit, type = 'number' }: InputGroupProps) {
  return (
    <div className="flex flex-col space-y-1 group">
      <label htmlFor={id} className="text-[10px] uppercase font-bold tracking-widest text-[#1D1D1B] opacity-40 group-focus-within:opacity-100 transition-opacity">
        {label}
      </label>
      <div className="relative border-b border-[#1D1D1B]/20 group-focus-within:border-[#1D1D1B] transition-colors pb-1">
        <input
          id={id}
          type={type}
          step={type === 'number' ? 'any' : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full bg-transparent px-0 py-1 text-2xl font-serif italic text-[#1D1D1B] focus:outline-none focus:ring-0 ${
            unit ? 'pr-12' : ''
          }`}
        />
        {unit && (
          <div className="absolute inset-y-0 right-0 flex items-end pb-2 pr-1 pointer-events-none">
            <span className="text-[10px] uppercase font-semibold text-[#1D1D1B]">{unit}</span>
          </div>
        )}
      </div>
    </div>
  );
}
