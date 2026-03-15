"use client";

import React, { useRef, useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';

const PAKISTAN_LOCATIONS = [
    // Gilgit-Baltistan
    "Hunza, Gilgit-Baltistan, Pakistan",
    "Karimabad, Hunza, Gilgit-Baltistan, Pakistan",
    "Aliabad, Hunza, Gilgit-Baltistan, Pakistan",
    "Gulmit, Upper Hunza, Gilgit-Baltistan, Pakistan",
    "Passu, Upper Hunza, Gilgit-Baltistan, Pakistan",
    "Attabad Lake, Hunza, Gilgit-Baltistan, Pakistan",
    "Ganish Village, Hunza, Gilgit-Baltistan, Pakistan",
    "Gilgit, Gilgit-Baltistan, Pakistan",
    "Skardu, Gilgit-Baltistan, Pakistan",
    "Shigar, Skardu, Gilgit-Baltistan, Pakistan",
    "Khaplu, Ghanche, Gilgit-Baltistan, Pakistan",
    "Deosai Plains, Skardu, Gilgit-Baltistan, Pakistan",
    "Shangrila Resort Area, Skardu, Gilgit-Baltistan, Pakistan",
    "Nagar, Gilgit-Baltistan, Pakistan",
    "Ghizer, Gilgit-Baltistan, Pakistan",
    "Yasin Valley, Ghizer, Gilgit-Baltistan, Pakistan",
    "Astore, Gilgit-Baltistan, Pakistan",
    "Rama Meadows, Astore, Gilgit-Baltistan, Pakistan",
    "Fairy Meadows, Diamer, Gilgit-Baltistan, Pakistan",
    "Chilas, Diamer, Gilgit-Baltistan, Pakistan",
    "Phander Valley, Ghizer, Gilgit-Baltistan, Pakistan",
    "Ishkoman Valley, Ghizer, Gilgit-Baltistan, Pakistan",
    // KPK - Swat Division
    "Swat, Khyber Pakhtunkhwa, Pakistan",
    "Mingora, Swat, Khyber Pakhtunkhwa, Pakistan",
    "Madyan, Swat, Khyber Pakhtunkhwa, Pakistan",
    "Bahrain, Swat, Khyber Pakhtunkhwa, Pakistan",
    "Malam Jabba, Swat, Khyber Pakhtunkhwa, Pakistan",
    "Kalam, Upper Swat, Khyber Pakhtunkhwa, Pakistan",
    "Ushu Forest, Kalam, Khyber Pakhtunkhwa, Pakistan",
    "Mahodand Lake, Kalam, Khyber Pakhtunkhwa, Pakistan",
    "Utror, Kalam, Khyber Pakhtunkhwa, Pakistan",
    // KPK - Mansehra / Kaghan
    "Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    "Naran, Mansehra, Khyber Pakhtunkhwa, Pakistan",
    "Kaghan, Mansehra, Khyber Pakhtunkhwa, Pakistan",
    "Balakot, Mansehra, Khyber Pakhtunkhwa, Pakistan",
    "Shogran, Mansehra, Khyber Pakhtunkhwa, Pakistan",
    "Siri Paye, Shogran, Khyber Pakhtunkhwa, Pakistan",
    "Babusar Top, Mansehra, Khyber Pakhtunkhwa, Pakistan",
    "Lake Saiful Muluk, Naran, Khyber Pakhtunkhwa, Pakistan",
    "Lulusar Lake, Naran, Khyber Pakhtunkhwa, Pakistan",
    "Battakundi, Naran, Khyber Pakhtunkhwa, Pakistan",
    // KPK - Chitral
    "Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Booni, Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Mastuj, Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Kalash Valleys, Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Bumburet Valley, Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Rumbur Valley, Chitral, Khyber Pakhtunkhwa, Pakistan",
    "Shandur Pass, Chitral, Khyber Pakhtunkhwa, Pakistan",
    // Murree & Galiyat
    "Murree, Punjab, Pakistan",
    "Nathia Gali, Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    "Ayubia, Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    "Dungagali, Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    "Thandiani, Abbottabad, Khyber Pakhtunkhwa, Pakistan",
    "Patriata (New Murree), Punjab, Pakistan",
    // Azad Kashmir
    "Muzaffarabad, Azad Kashmir, Pakistan",
    "Rawalakot, Azad Kashmir, Pakistan",
    "Bagh, Azad Kashmir, Pakistan",
    "Sharda, Neelum Valley, Azad Kashmir, Pakistan",
    "Keran, Neelum Valley, Azad Kashmir, Pakistan",
    "Kel, Neelum Valley, Azad Kashmir, Pakistan",
    "Ratti Gali Lake, Neelum Valley, Azad Kashmir, Pakistan",
    "Taobat, Neelum Valley, Azad Kashmir, Pakistan",
    "Leepa Valley, Azad Kashmir, Pakistan",
    "Tolipir, Rawalakot, Azad Kashmir, Pakistan",
    // Major Cities
    "Islamabad, Islamabad Capital Territory, Pakistan",
    "Islamabad, Bahria Town, Islamabad Capital Territory, Pakistan",
    "Islamabad, DHA, Islamabad Capital Territory, Pakistan",
    "Rawalpindi, Punjab, Pakistan",
    "Lahore, Punjab, Pakistan",
    "Peshawar, Khyber Pakhtunkhwa, Pakistan",
    "Karachi, Sindh, Pakistan",
    "Multan, Punjab, Pakistan",
    "Faisalabad, Punjab, Pakistan",
    "Quetta, Balochistan, Pakistan",
];

const LocationAutocomplete = ({ value, onChange, placeholder = 'Start typing a city or area...' }) => {
    const [inputValue, setInputValue] = useState(value || '');
    const [suggestions, setSuggestions] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => { setInputValue(value || ''); }, [value]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (e) => {
        const val = e.target.value;
        setInputValue(val);
        onChange(val);

        if (val.trim().length >= 1) {
            const filtered = PAKISTAN_LOCATIONS.filter(l =>
                l.toLowerCase().includes(val.toLowerCase())
            ).slice(0, 8);
            setSuggestions(filtered);
            setShowDropdown(filtered.length > 0);
        } else {
            setSuggestions([]);
            setShowDropdown(false);
        }
    };

    const handleSelect = (loc) => {
        setInputValue(loc);
        onChange(loc);
        setShowDropdown(false);
    };

    return (
        <div ref={wrapperRef} className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none z-10" />
            <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onFocus={() => {
                    if (suggestions.length > 0) setShowDropdown(true);
                }}
                placeholder={placeholder}
                autoComplete="off"
                className="w-full pl-10 pr-4 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-background"
            />

            {showDropdown && suggestions.length > 0 && (
                <ul className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {suggestions.map((loc, i) => (
                        <li
                            key={i}
                            onMouseDown={() => handleSelect(loc)}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                        >
                            <MapPin className="h-4 w-4 text-emerald-500 shrink-0" />
                            {loc}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default LocationAutocomplete;
