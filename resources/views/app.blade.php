<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">

        {{-- Primary / social meta. Public CMS pages pass `seo` props (see PublicPageController); everything else gets the defaults. --}}
        @php
            $seo = $page['props']['seo'] ?? [];
            $siteName = $seo['site_name'] ?? 'TenaFi';
            $metaTitle = $seo['title'] ?? "TenaFi | Africa's guest relationship platform";
            $metaDescription = $seo['description'] ?? 'TenaFi turns the WiFi you already have into growth: capture every guest, stay in touch, and bring them back.';
            $metaImage = $seo['image'] ?? \App\Support\Brand::emailLogoUrl();
            $metaUrl = $seo['url'] ?? url()->current();
        @endphp
        <title inertia>{{ $metaTitle }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        <meta name="author" content="{{ $siteName }}">
        {{-- Only public pages (PublicPageController sets seo.index) are indexed; sign-in, dashboards and portals stay out of search. --}}
        <meta name="robots" content="{{ empty($seo['index']) ? 'noindex, nofollow' : 'index, follow' }}">
        <meta name="theme-color" content="#FFD300">
        {{-- The pages are light by design: browsers that darken light pages themselves (Safari's Adaptive Dark Mode, Chrome's Auto Dark Mode) leave them as they are. From okjt.config.js (`npx okjt-theme --head`); the dashboard's .dark mode overrides it in CSS. --}}
        <meta name="color-scheme" content="only light">
        {{-- Dashboard dark mode (useTheme.js): set before the first paint so the page doesn't flash light. --}}
        <script>
            (function () {
                try {
                    if (!/^\/(host|admin|staff|profile|help)(\/|$)/.test(location.pathname)) return;
                    var t = localStorage.getItem('tenafi-theme');
                    if (t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark');
                } catch (e) {}
            })();
        </script>
        {{-- Public pages' dark mode (okjt.config.js theme.dark, Admin -> Settings): opens a v2 page in the visitor's saved or device mode before it draws. Same rule as V2Site.jsx. --}}
        @if (str_starts_with($page['component'] ?? '', 'Public/V2/') && ! empty($page['props']['darkMode']))
        <script>
            (function () {
                try {
                    var m = null;
                    try { m = localStorage.getItem('okjt-color-mode'); } catch (e) {}
                    if (m !== 'light' && m !== 'dark') m = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : null;
                    if (m) document.documentElement.setAttribute('data-theme', m);
                } catch (e) {}
            })();
        </script>
        @endif

        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ $metaUrl }}">
        <meta property="og:title" content="{{ $metaTitle }}">
        <meta property="og:description" content="{{ $metaDescription }}">
        <meta property="og:image" content="{{ $metaImage }}">
        <meta property="og:site_name" content="{{ $siteName }}">

        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:url" content="{{ $metaUrl }}">
        <meta name="twitter:title" content="{{ $metaTitle }}">
        <meta name="twitter:description" content="{{ $metaDescription }}">
        <meta name="twitter:image" content="{{ $metaImage }}">

        @if(! empty($seo))
        <link rel="canonical" href="{{ $metaUrl }}">
        @endif

        {{-- Favicon --}}
        @include('partials.favicon')

        {{-- Fonts --}}
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800,900|inter:400,500,600,700,800,900&display=swap" rel="stylesheet" />

        {{-- Font Awesome --}}
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA==" crossorigin="anonymous" referrerpolicy="no-referrer" />

        {{-- Scripts --}}
        <script src="https://js.paystack.co/v1/inline.js"></script>
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
