/**
 * TenaFi's settings for the OKJT kit (@okjt/site), used by the v2 public
 * pages (/v2…). The colours follow TenaFi's brand (resources/css/theme.css):
 * near-black ink, warm off-white surfaces, and the brand yellow on dark
 * backgrounds (accentSoft). On light backgrounds the kit sets small labels in
 * `accent`, so that's a deep gold that stays readable rather than the yellow.
 * `muted` is TenaFi's own muted grey, so no existing page changes.
 *
 * After changing it, regenerate resources/css/okjt-theme.css:
 *
 *   npm run theme
 *
 * Only the display font is set here: the kit's body font is scoped to the v2
 * pages (resources/js/Components/V2/V2Site.css) so the dashboard keeps its own.
 */
export default {
    theme: {
        // TenaFi's rule: no text smaller than 12px. The kit's small labels
        // (11px on the public pages) draw at this size instead.
        type: { minText: '12px' },
        // The pages are light by design, with a dark mode (theme.dark, below)
        // that's off until switched on in Admin -> Settings: then the top bar
        // has a light/dark toggle, and devices set to dark get it too.
        // followSystem is off so the CSS never turns a page dark by itself:
        // only data-theme="dark" on <html> does, which V2Site.jsx and the head
        // script in app.blade.php set while the setting is on. Either way each
        // mode declares `only`, so browsers that darken pages on their own
        // (Safari's Adaptive Dark Mode, Chrome's Auto Dark Mode) show these
        // colours as they are. The dashboard's own dark mode (.dark in
        // theme.css) is separate.
        colorScheme: 'light',
        followSystem: false,
        colors: {
            ink: '#1B1B1B',
            inkDeep: '#0E0E0E',
            body: '#3E4250',
            soft: '#5B6170',
            muted: '#5B6170',
            faint: '#8A8F9C',
            accent: '#8A6A00',
            accentStrong: '#735800',
            accentDark: '#5C4700',
            accentSoft: '#FFD300',
            line: '#E7E4DB',
            lineStrong: '#D5D1C5',
            tint: '#F6F4EE',
            paper: '#FDFCF7',
            paperWarm: '#FAF8F1',
            positive: '#0F6B4E',
            positiveDark: '#0B5039',
            tone: 'stone',
        },
        // The public pages in dark mode: the dashboard's dark greys (.dark in
        // theme.css), with the brand yellow as the accent and on buttons
        // (dark words on yellow).
        dark: {
            colors: {
                ink: '#F1F0EB',
                inkDeep: '#08090B',
                body: '#CED2D9',
                soft: '#B3B8C2',
                muted: '#A3A9B5',
                faint: '#8A909C',
                accent: '#FFD300',
                accentStrong: '#FFDD33',
                accentDark: '#FFE466',
                accentSoft: '#FFD300',
                // Dark words on the yellow, as on the yellow buttons.
                onAccent: '#0E0E0E',
                line: '#2F3239',
                lineStrong: '#3C4048',
                tint: '#16181C',
                paper: '#0F1013',
                paperWarm: '#131418',
                surface: '#1A1C21',
                contrast: '#ffffff',
                positive: '#34D399',
                positiveDark: '#6EE7B7',
                fill: '#FFD300',
                fillHover: '#FFDD33',
                onInk: '#0E0E0E',
                panel: '#08090B',
                // Tailwind's stone, dark to light.
                tone: {
                    50: 'oklch(14.7% 0.004 49.25)',
                    100: 'oklch(21.6% 0.006 56.043)',
                    200: 'oklch(26.8% 0.007 34.298)',
                    300: 'oklch(37.4% 0.01 67.558)',
                    400: 'oklch(44.4% 0.011 73.639)',
                    500: 'oklch(55.3% 0.013 58.071)',
                    600: 'oklch(70.9% 0.01 56.259)',
                    700: 'oklch(86.9% 0.005 56.366)',
                    800: 'oklch(92.3% 0.003 48.717)',
                    900: 'oklch(97% 0.001 106.424)',
                    950: 'oklch(98.5% 0.001 106.423)',
                },
            },
        },
        fonts: {
            display: "'Inter', ui-sans-serif, system-ui, sans-serif",
        },
    },
};
