<?php

use App\Models\LandingContent;
use App\Models\LandingMedia;
use App\Models\LandingPage;
use App\Models\LandingSection;
use Illuminate\Database\Migrations\Migration;

/**
 * Halo Studio's new WiFi pages (the Halo Studio splash template) on the v2
 * homepage's "Trusted by": the sign-up page in the phone (partner_{i}_logo)
 * and, beside it, the page guests see once they're online (partner_{i}_after).
 * The client row is found by name ("Halo Studio" or "Halo Studios"); without
 * one, a Halo Studio row is added at the end. Their logo is left as it is.
 */
return new class extends Migration
{
    private const DIR = '/legacy/assets/v2/photos/';

    private const PAGES = [
        'logo' => 'trusted-halo-studio-signup.webp',
        'after' => 'trusted-halo-studio-online.webp',
    ];

    public function up(): void
    {
        $section = $this->partners();
        if (! $section) {
            return;
        }

        $i = $this->haloRow($section);
        if ($i === null) {
            $i = $this->nextRow($section);
            foreach (['name' => 'Halo Studio', 'url' => 'https://www.instagram.com/thehalostudio_/', 'kind' => 'business', 'type_area' => ''] as $field => $value) {
                LandingContent::create(['section_id' => $section->id, 'content_key' => "partners.{$i}.{$field}", 'value' => $value, 'type' => 'text']);
            }
        }

        foreach (self::PAGES as $slot => $file) {
            LandingMedia::updateOrCreate(
                ['section_id' => $section->id, 'media_key' => "partner_{$i}_{$slot}"],
                ['original_path' => self::DIR.$file, 'optimized_path' => null, 'thumbnail_path' => null, 'mime_type' => 'image/webp', 'file_size' => 0, 'width' => 591, 'height' => 1280, 'crop_data' => null],
            );
        }

        LandingPage::clearCache();
    }

    public function down(): void
    {
        $section = $this->partners();
        if (! $section) {
            return;
        }
        $paths = array_map(fn ($file) => self::DIR.$file, self::PAGES);
        LandingMedia::where('section_id', $section->id)->whereIn('original_path', $paths)->delete();
        LandingPage::clearCache();
    }

    private function partners(): ?LandingSection
    {
        return LandingSection::whereHas('page', fn ($q) => $q->where('slug', 'v2'))->where('section_key', 'partners')->first();
    }

    /** The row index of the client called Halo Studio(s), or null. */
    private function haloRow(LandingSection $section): ?int
    {
        $row = $section->contents()->where('content_key', 'like', 'partners.%.name')->get()
            ->first(fn ($c) => preg_match('/^halo studios?$/', mb_strtolower(trim(strip_tags((string) $c->value)))));

        return $row ? (int) explode('.', $row->content_key)[1] : null;
    }

    private function nextRow(LandingSection $section): int
    {
        return ($section->contents()->where('content_key', 'like', 'partners.%')->pluck('content_key')
            ->map(fn ($key) => (int) explode('.', $key)[1])->max() ?? -1) + 1;
    }
};
