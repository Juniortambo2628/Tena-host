<?php

use App\Models\Property;
use App\Models\Setting;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

// The property form's map (Admin -> Settings: "Address map"): the pin is saved
// with the property, and the map only shows once the admin switches it on.

it('keeps the map switched off until an admin turns it on', function () {
    $host = User::factory()->create(['role' => 'host']);

    $this->actingAs($host)->get(route('host.properties.index'))
        ->assertInertia(fn (Assert $page) => $page->where('addressMapEnabled', false));

    Setting::setValue('address_map_enabled', '1');

    $this->actingAs($host)->get(route('host.properties.index'))
        ->assertInertia(fn (Assert $page) => $page->where('addressMapEnabled', true));
});

it('saves the pin and the picked address with a new property', function () {
    $host = User::factory()->create(['role' => 'host', 'account_type' => 'business']);

    $this->actingAs($host)->post(route('host.properties.store'), [
        'name' => 'Lenzi Studio', 'occupancy_threshold' => 20,
        'address' => 'Lenzi Studio, Ngong Road, Kilimani, Nairobi, Kenya',
        'latitude' => '-1.2995123', 'longitude' => '36.7856789',
    ])->assertSessionHasNoErrors();

    $property = $host->properties()->sole();
    expect($property->address)->toBe('Lenzi Studio, Ngong Road, Kilimani, Nairobi, Kenya')
        ->and($property->latitude)->toBe(-1.2995123)
        ->and($property->longitude)->toBe(36.7856789);
});

it('moves the pin when the property is edited, and saves without one', function () {
    $host = User::factory()->create(['role' => 'host']);
    $property = Property::factory()->create(['user_id' => $host->id, 'latitude' => -1.3, 'longitude' => 36.8]);

    $this->actingAs($host)->patch(route('host.properties.update', $property), [
        'name' => $property->name, 'occupancy_threshold' => 20, 'latitude' => -4.05, 'longitude' => 39.66,
    ])->assertSessionHasNoErrors();
    expect($property->fresh()->only(['latitude', 'longitude']))->toBe(['latitude' => -4.05, 'longitude' => 39.66]);

    $this->actingAs($host)->post(route('host.properties.store'), ['name' => 'No pin', 'occupancy_threshold' => 20])
        ->assertSessionHasNoErrors();
    expect($host->properties()->where('name', 'No pin')->sole()->latitude)->toBeNull();
});

it('refuses a pin off the map or with only one coordinate', function () {
    $host = User::factory()->create(['role' => 'host']);

    $this->actingAs($host)->post(route('host.properties.store'), ['name' => 'X', 'occupancy_threshold' => 20, 'latitude' => 95, 'longitude' => 36.8])
        ->assertSessionHasErrors('latitude');
    $this->actingAs($host)->post(route('host.properties.store'), ['name' => 'X', 'occupancy_threshold' => 20, 'latitude' => -1.3])
        ->assertSessionHasErrors('longitude');
});

it('lets an admin switch the map on in Settings', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->post(route('admin.settings.update'), ['settings' => ['address_map_enabled' => '1']])
        ->assertSessionHasNoErrors();

    expect(Property::addressMapEnabled())->toBeTrue();
});
