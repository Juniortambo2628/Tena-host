{{-- Halo Studio's connected page: a rising sun in the accent colour behind a torii gate,
     with cherry blossoms around it. Inline so it draws before the guest is online. --}}
<svg class="sp-halo-art__svg" viewBox="0 0 360 300" role="presentation" focusable="false">
    <defs>
        <radialGradient id="halo-sun-shine" cx="50%" cy="32%" r="68%">
            <stop offset="0" stop-color="#fff" stop-opacity=".38"/>
            <stop offset=".7" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <g id="halo-blossom">
            <ellipse cx="0" cy="-6" rx="5.2" ry="7" />
            <ellipse cx="0" cy="-6" rx="5.2" ry="7" transform="rotate(72)" />
            <ellipse cx="0" cy="-6" rx="5.2" ry="7" transform="rotate(144)" />
            <ellipse cx="0" cy="-6" rx="5.2" ry="7" transform="rotate(216)" />
            <ellipse cx="0" cy="-6" rx="5.2" ry="7" transform="rotate(288)" />
            <circle r="3.2" fill="#F7E08A" />
        </g>
    </defs>

    {{-- the sun --}}
    <circle class="sp-halo-art__sun" cx="180" cy="150" r="118" />
    <circle cx="180" cy="150" r="118" fill="url(#halo-sun-shine)" />

    {{-- the torii gate --}}
    <g fill="#2B0F14">
        <path d="M44 88 Q180 100 316 88 L322 74 Q180 90 38 74 Z" />
        <rect x="64" y="96" width="232" height="13" rx="2" />
        <rect x="170" y="109" width="20" height="26" />
        <rect x="74" y="135" width="212" height="14" rx="2" />
        <path d="M98 100 h22 l4 168 h-30 Z" />
        <path d="M240 100 h22 l4 168 h-30 Z" />
    </g>

    {{-- cherry blossoms --}}
    <g fill="#F2B3C9">
        <use href="#halo-blossom" transform="translate(30 58) scale(1.55)" />
        <use href="#halo-blossom" transform="translate(70 20) scale(1)" opacity=".75" />
        <use href="#halo-blossom" transform="translate(18 120) scale(.9)" opacity=".8" />
        <use href="#halo-blossom" transform="translate(52 200) scale(.85)" opacity=".7" />
        <use href="#halo-blossom" transform="translate(296 20) scale(1)" opacity=".75" />
        <use href="#halo-blossom" transform="translate(336 64) scale(1.55)" />
        <use href="#halo-blossom" transform="translate(338 142) scale(1)" opacity=".85" />
        <use href="#halo-blossom" transform="translate(306 214) scale(.85)" opacity=".7" />
    </g>
</svg>
