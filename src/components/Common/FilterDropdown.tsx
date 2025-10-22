import React from 'react';
import './FilterDropdown.css';

interface Option {
  value: string;
  label: string;
  labelText?: string; 
}

interface FilterDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  label: string;
  labelText?: string; 
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({ 
  value, 
  onChange, 
  options, 
  placeholder = "Seleccionar...", 
  className = "" 
}) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`filter-dropdown ${className}`}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default FilterDropdown;