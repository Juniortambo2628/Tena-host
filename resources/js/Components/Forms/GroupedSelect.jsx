import React from 'react';
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import './GroupedSelect.css';

/**
 * A dropdown with grouped options whose list always fits on screen: it opens
 * below the field (or above it when there's more room there), never taller
 * than the space left, and scrolls inside. A native <select> in a modal can
 * run off the bottom of the window on Windows, hiding the last options.
 *
 * groups: [{ id, label, options: [{ value, label }] }]
 */
export default function GroupedSelect({ id, value, onChange, groups, placeholder = 'Choose one', className = '' }) {
    const selected = groups.flatMap(g => g.options).find(o => o.value === value);

    return (
        <Listbox value={value} onChange={onChange}>
            <ListboxButton id={id} className={`grouped-select__button ${className}`}>
                <span className={selected ? '' : 'grouped-select__placeholder'}>{selected ? selected.label : placeholder}</span>
                <ChevronDown size={18} aria-hidden="true" className="grouped-select__chevron" />
            </ListboxButton>
            <ListboxOptions anchor={{ to: 'bottom start', gap: 8, padding: 16 }} className="grouped-select__panel">
                {groups.filter(g => g.options.length).map(group => (
                    <div key={group.id} role="group" aria-label={group.label}>
                        <div className="grouped-select__group" aria-hidden="true">{group.label}</div>
                        {group.options.map(option => (
                            <ListboxOption key={option.value} value={option.value} className="grouped-select__option">
                                <span>{option.label}</span>
                                <Check size={16} aria-hidden="true" className="grouped-select__check" />
                            </ListboxOption>
                        ))}
                    </div>
                ))}
            </ListboxOptions>
        </Listbox>
    );
}
