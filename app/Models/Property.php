<?php

namespace App\Models;

use App\Traits\BelongsToHost;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;

class Property extends Model
{
    use BelongsToHost, HasFactory, SoftDeletes;

    protected $hostScopeColumn = 'user_id';

    protected $fillable = [
        'user_id',
        'name',
        'business_type',
        'address',
        'latitude',
        'longitude',
        'region',
        'staff_ssid',
        'staff_email_domain',
        'visitor_log',
        'description',
        'wifi_ssid',
        'occupancy_threshold',
        'logo_path',
        'splash_image_path',
        'branding_json',
        'pms_integration_type',
        'pms_connection_status',
        'pms_last_sync_at',
        'review_url',
        'review_requests_enabled',
        'review_request_delay_hours',
        'review_message',
        'review_request_channel',
        'occupancy_alerted_at',
        'offers',
        'events',
        'birthday_offer',
    ];

    protected $casts = [
        'branding_json' => 'array',
        'pms_last_sync_at' => 'datetime',
        'review_requests_enabled' => 'boolean',
        'visitor_log' => 'boolean',
        'review_request_delay_hours' => 'integer',
        'occupancy_alerted_at' => 'datetime',
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    protected $with = [
        'host:id,first_name,last_name,email,phone_number,account_type',
    ];

    protected static function booted(): void
    {
        // Ownership checks read User::propertyIds() from a cache; a new, moved or
        // deleted property must show up there straight away.
        $forget = function (Property $property) {
            foreach (array_unique(array_filter([$property->user_id, $property->getOriginal('user_id')])) as $userId) {
                Cache::forget("user_property_ids_{$userId}");
            }
            Cache::forget('admin_property_ids');
        };
        static::saved($forget);
        static::deleted($forget);
        static::restored($forget);
    }

    /**
     * Get the host that owns the property.
     */
    public function host(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the access points for the property.
     */
    public function accessPoints(): HasMany
    {
        return $this->hasMany(AccessPoint::class);
    }

    /**
     * Get the guests for the property.
     */
    public function guests(): HasMany
    {
        return $this->hasMany(Guest::class);
    }

    /** Staff sign-ins on this site's staff network (Staff WiFi). */
    public function staffConnections(): HasMany
    {
        return $this->hasMany(StaffConnection::class);
    }

    /**
     * Whether a device joined this site's staff network (Admin -> Settings ->
     * Staff WiFi on, and the SSID it came from is the site's staff SSID).
     */
    public function isStaffNetwork(?string $ssid): bool
    {
        return filled($this->staff_ssid) && filled($ssid)
            && strcasecmp(trim($this->staff_ssid), trim($ssid)) === 0
            && filter_var(Setting::getValue('staff_wifi_enabled', '0'), FILTER_VALIDATE_BOOLEAN);
    }

    /** Visits in this site's reception log (Visitor log). */
    public function visitorVisits(): HasMany
    {
        return $this->hasMany(VisitorVisit::class);
    }

    /** Review requests by email (Admin -> Settings), and the "ask everyone so far" button. */
    /** The property form's map: pick the address by searching or dropping a pin (admin switch, starts off). */
    public static function addressMapEnabled(): bool
    {
        return filter_var(Setting::getValue('address_map_enabled', '0'), FILTER_VALIDATE_BOOLEAN);
    }

    public static function reviewEmailsEnabled(): bool
    {
        return filter_var(Setting::getValue('review_emails_enabled', '0'), FILTER_VALIDATE_BOOLEAN);
    }

    /** Admin -> Settings -> Visitor log is on (it starts off). */
    public static function visitorLogEnabled(): bool
    {
        return filter_var(Setting::getValue('visitor_log_enabled', '0'), FILTER_VALIDATE_BOOLEAN);
    }

    /** Whether this site's WiFi sign-in asks who the visitor is here to see. */
    public function keepsVisitorLog(): bool
    {
        return $this->visitor_log && static::visitorLogEnabled();
    }

    /** Events held at this venue (event accounts). */
    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    /**
     * Get the amenities for the property.
     */
    public function amenities(): HasMany
    {
        return $this->hasMany(Amenity::class);
    }
}
