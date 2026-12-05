<?php

use App\Models\Setting;
use App\Models\User;

// The public pages' dark mode (okjt.config.js theme.dark): off until switched
// on in Admin -> Settings, admins can always try it. While it's off the v2
// pages get no toggle (darkMode false) and no head script, so they're light.

// TestCase serves the previous design by default; these are about the v2 pages.
beforeEach(function () {
    Setting::setValue('v2_live', '1', 'general', 'boolean');
});

it('keeps the dark mode off for visitors until it is switched on', function () {
    $this->get('/hosts')
        ->assertOk()
        ->assertDontSee("localStorage.getItem('okjt-color-mode')", false)
        ->assertInertia(fn ($page) => $page->component('Public/V2/Audience')->where('darkMode', false));
});

it('lets admins try the dark mode while it is off', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get('/hosts')
        ->assertOk()
        ->assertSee("localStorage.getItem('okjt-color-mode')", false)
        ->assertInertia(fn ($page) => $page->where('darkMode', true));
});

it('gives every visitor the toggle and the head script once switched on', function () {
    Setting::setValue('v2_dark_mode_enabled', '1');

    $this->get('/hosts')
        ->assertOk()
        ->assertSee("localStorage.getItem('okjt-color-mode')", false)
        ->assertInertia(fn ($page) => $page->where('darkMode', true));
});

it('lets an admin switch the dark mode on and off in Settings', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('admin.settings.update'), ['settings' => ['v2_dark_mode_enabled' => '1']])
        ->assertSessionHasNoErrors();
    expect(Setting::getValue('v2_dark_mode_enabled'))->toBe('1');

    $this->actingAs($admin)
        ->post(route('admin.settings.update'), ['settings' => ['v2_dark_mode_enabled' => '0']])
        ->assertSessionHasNoErrors();
    expect(Setting::getValue('v2_dark_mode_enabled'))->toBe('0');
});

it('never puts the public dark mode on the dashboard', function () {
    Setting::setValue('v2_dark_mode_enabled', '1');

    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.settings.index'))
        ->assertOk()
        ->assertDontSee("localStorage.getItem('okjt-color-mode')", false);
});

it('leaves the previous design light, even with the dark mode on', function () {
    Setting::setValue('v2_dark_mode_enabled', '1');
    Setting::setValue('v2_live', '0', 'general', 'boolean');

    $this->get('/hosts')
        ->assertOk()
        ->assertDontSee("localStorage.getItem('okjt-color-mode')", false)
        ->assertInertia(fn ($page) => $page->component('Public/Page'));
});
