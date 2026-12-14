import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, Loader2 } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './AddressPicker.css';

// OpenStreetMap: tiles from openstreetmap.org, search from Photon (built for
// search-as-you-type), and the address under a dropped pin from Nominatim
// (one request per pin drop, as its usage policy allows). No API key.
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
const PHOTON = 'https://photon.komoot.io/api/';
const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';

// Nairobi: where the map starts, and what search results lean towards.
const START = { lat: -1.2864, lng: 36.8172 };

const join = parts => [...new Set(parts.filter(Boolean))].join(', ');

/** "Name, 12 Street, Area, City, Country" from a Photon result. */
export function photonLabel(p = {}) {
    const street = join([p.housenumber && p.street ? `${p.housenumber} ${p.street}` : p.street]);
    return join([p.name, street, p.district || p.locality, p.city || p.county, p.country]);
}

/** A short address from a Nominatim reverse lookup. */
export function nominatimLabel(r = {}) {
    const a = r.address || {};
    const road = a.road ? (a.house_number ? `${a.house_number} ${a.road}` : a.road) : null;
    return join([r.name, road, a.suburb || a.neighbourhood || a.quarter, a.city || a.town || a.village || a.county, a.country])
        || r.display_name || '';
}

/**
 * Search for a place or drop a pin; the address underneath is filled in and
 * the pin's coordinates are kept. onPick({ address, latitude, longitude });
 * address is null when the lookup found nothing, so the typed address stays.
 */
export default function AddressPicker({ latitude, longitude, onPick }) {
    const mapEl = useRef(null);
    const map = useRef(null);
    const marker = useRef(null);
    const list = useRef(null);
    const onPickRef = useRef(onPick);
    onPickRef.current = onPick;

    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [open, setOpen] = useState(false);
    const [searching, setSearching] = useState(false);
    const [locating, setLocating] = useState(false);
    const [active, setActive] = useState(-1);

    const hasPin = latitude != null && longitude != null && latitude !== '' && longitude !== '';

    // Moves the pin (creating it the first time) and, when asked, looks up the address there.
    const placePin = (lat, lng, { lookup = false, zoom } = {}) => {
        const L = map.current?._L;
        if (!L) return;
        if (!marker.current) {
            marker.current = L.marker([lat, lng], {
                draggable: true,
                keyboard: true,
                title: 'Drag to the entrance',
                icon: L.divIcon({ className: 'address-picker__pin', html: '<span></span>', iconSize: [28, 36], iconAnchor: [14, 34] }),
            }).addTo(map.current);
            marker.current.on('dragend', () => {
                const p = marker.current.getLatLng();
                placePin(p.lat, p.lng, { lookup: true });
            });
        } else {
            marker.current.setLatLng([lat, lng]);
        }
        map.current.setView([lat, lng], zoom ?? Math.max(map.current.getZoom(), 16));
        if (lookup) reverse(lat, lng);
    };

    const reverse = async (lat, lng) => {
        const latitude = +lat.toFixed(7);
        const longitude = +lng.toFixed(7);
        setLocating(true);
        try {
            const res = await fetch(`${NOMINATIM}?format=jsonv2&addressdetails=1&zoom=18&lat=${latitude}&lon=${longitude}`, { headers: { Accept: 'application/json' } });
            const data = res.ok ? await res.json() : {};
            onPickRef.current({ address: nominatimLabel(data) || null, latitude, longitude });
        } catch {
            onPickRef.current({ address: null, latitude, longitude });
        } finally {
            setLocating(false);
        }
    };

    // Leaflet needs a browser, so it loads after the form is on screen.
    useEffect(() => {
        let cancelled = false;
        let resize;
        import('leaflet').then(({ default: L }) => {
            if (cancelled || !mapEl.current || map.current) return;
            const start = hasPin ? [latitude, longitude] : [START.lat, START.lng];
            map.current = L.map(mapEl.current, { scrollWheelZoom: false }).setView(start, hasPin ? 17 : 12);
            map.current._L = L;
            L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map.current);
            if (hasPin) placePin(latitude, longitude, { zoom: 17 });
            map.current.on('click', e => placePin(e.latlng.lat, e.latlng.lng, { lookup: true }));
            // The modal animates open; measure again once it has.
            resize = setTimeout(() => map.current?.invalidateSize(), 250);
        });
        return () => {
            cancelled = true;
            clearTimeout(resize);
            map.current?.remove();
            map.current = null;
            marker.current = null;
        };
    }, []);

    // Search as you type, after a short pause.
    useEffect(() => {
        const q = query.trim();
        if (q.length < 3) {
            setResults([]);
            return undefined;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setSearching(true);
            try {
                const center = map.current?.getCenter() || START;
                const res = await fetch(`${PHOTON}?q=${encodeURIComponent(q)}&limit=6&lang=en&lat=${center.lat}&lon=${center.lng}`, { signal: controller.signal });
                const data = res.ok ? await res.json() : { features: [] };
                setResults((data.features || []).map(f => ({
                    label: photonLabel(f.properties),
                    lat: f.geometry.coordinates[1],
                    lng: f.geometry.coordinates[0],
                })).filter(r => r.label));
                setActive(-1);
                setOpen(true);
            } catch (e) {
                if (e.name !== 'AbortError') setResults([]);
            } finally {
                setSearching(false);
            }
        }, 350);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [query]);

    // On a phone the list can open below the fold of the form; bring it into view.
    useEffect(() => {
        if (open && results.length) list.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, [open, results]);

    const choose = (r) => {
        setOpen(false);
        setQuery(r.label);
        placePin(r.lat, r.lng, { zoom: 17 });
        onPick({ address: r.label, latitude: +r.lat.toFixed(7), longitude: +r.lng.toFixed(7) });
    };

    const onKeyDown = (e) => {
        if (!open || !results.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => (i + 1) % results.length); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => (i <= 0 ? results.length : i) - 1); }
        if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(results[active]); }
        if (e.key === 'Escape') setOpen(false);
    };

    return (
        <div className="address-picker">
            <div className="address-picker__search">
                <Search size={16} aria-hidden="true" className="address-picker__search-icon" />
                <input
                    type="search"
                    className="address-picker__input"
                    placeholder="Search for the place or street"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => results.length && setOpen(true)}
                    onBlur={() => setTimeout(() => setOpen(false), 150)}
                    onKeyDown={onKeyDown}
                    role="combobox"
                    aria-expanded={open && results.length > 0}
                    aria-controls="address-picker-results"
                    aria-autocomplete="list"
                    aria-activedescendant={active >= 0 ? `address-picker-result-${active}` : undefined}
                    autoComplete="off"
                />
                {searching && <Loader2 size={16} className="address-picker__spinner" aria-label="Searching" />}
                {open && query.trim().length >= 3 && !searching && (
                    <ul ref={list} id="address-picker-results" role="listbox" className="address-picker__results">
                        {results.length ? results.map((r, i) => (
                            <li
                                key={`${r.lat},${r.lng},${i}`}
                                id={`address-picker-result-${i}`}
                                role="option"
                                aria-selected={i === active}
                                className={`address-picker__result ${i === active ? 'address-picker__result--active' : ''}`}
                                onMouseDown={e => { e.preventDefault(); choose(r); }}
                            >
                                <MapPin size={14} aria-hidden="true" />
                                <span>{r.label}</span>
                            </li>
                        )) : <li className="address-picker__none">No matches. Try a nearby landmark, or tap the map.</li>}
                    </ul>
                )}
            </div>
            <div ref={mapEl} className="address-picker__map" aria-label="Map: tap to drop a pin, drag the pin to move it" />
            <p className="address-picker__hint">
                {locating ? 'Finding the address…' : hasPin ? 'Drag the pin to the entrance if it isn’t quite right.' : 'Search above, or tap the map to drop a pin.'}
            </p>
        </div>
    );
}
