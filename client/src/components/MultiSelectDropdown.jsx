import React, { useState, useRef, useEffect } from 'react';
import { X, ChevronDown, Check } from 'lucide-react';

export const PREDEFINED_SKILLS = [
  "Business Intelligence", "Power BI", "Microsoft Excel", "Power Apps", 
  "Power Automate", "SharePoint", "Dataverse", "SQL", "MySQL", "MongoDB", 
  "Python", "R", "JavaScript", "TypeScript", "React", "Node.js", "Express.js", 
  "HTML5", "CSS3", "Bootstrap", "Tailwind CSS", "Material UI", "REST API", 
  "JWT Authentication", "Git", "GitHub", "Postman", "VS Code", "Visual Studio", 
  "Figma", "Canva", "Mongoose", "Chart.js", "Recharts", "Vite", "JSON", 
  "Agile", "Scrum", "Data Analysis", "Data Visualization", "DAX", "Power Query"
];

export default function MultiSelectDropdown({ selected = [], onChange, placeholder = "Search and select technologies..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredOptions = PREDEFINED_SKILLS.filter(skill => 
    skill.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleOption = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
    // Optional: Keep search term if they want to select multiple quickly, 
    // but usually better to reset search term after selection.
    setSearchTerm('');
  };

  const removeOption = (e, option) => {
    e.stopPropagation();
    onChange(selected.filter(item => item !== option));
  };

  return (
    <div className="relative w-full max-w-[420px]" ref={wrapperRef}>
      {/* Input / Display Area */}
      <div 
        className="min-h-[42px] w-full glass-input p-1.5 rounded-xl border border-white/5 bg-slate-900/30 flex flex-wrap gap-1.5 items-center cursor-text relative"
        onClick={() => setIsOpen(true)}
      >
        {selected.map(item => (
          <span key={item} className="bg-primary-500/20 text-primary-400 text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1 border border-primary-500/30">
            {item}
            <button type="button" onClick={(e) => removeOption(e, item)} className="hover:text-rose-400 focus:outline-none">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        
        <input 
          type="text" 
          placeholder={selected.length === 0 ? placeholder : ""}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="flex-1 min-w-[120px] bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none py-1 px-1"
        />
        
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 bg-[#0f172a] border border-white/10 rounded-xl shadow-2xl shadow-black/50 max-h-60 overflow-y-auto custom-scrollbar overflow-x-hidden">
          {filteredOptions.length > 0 ? (
            <div className="p-1">
              {filteredOptions.map(option => {
                const isSelected = selected.includes(option);
                return (
                  <div 
                    key={option}
                    onClick={() => toggleOption(option)}
                    className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-primary-500/10 text-primary-400' 
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{option}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-primary-400" />}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 text-center text-xs text-slate-500">
              No matching skills found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
