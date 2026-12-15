import React, { useState } from 'react';
import { Head, useForm, Link, router, usePage } from '@inertiajs/react';
import { notify } from '@/Components/Toast';
import './Index.css';
import GlassCard from '@/Components/Dashboard/GlassCard';
import PillButton from '@/Components/Dashboard/PillButton';
import DashboardHero from '@/Components/Dashboard/DashboardHero';
import TabbedModal from '@/Components/Dashboard/TabbedModal';
import { Plus, Download, Trash2, Info, Home, ArrowLeftRight } from 'lucide-react';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';

// Import FilePond styles
import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css';
import { T, useTerms } from '@/Components/Dashboard/Terms';
import SplashEditor from '@/Components/Properties/SplashEditor';
import AddressPicker from '@/Components/Properties/AddressPicker';
import { normalizeTemplate, templateGroups, businessTypes, businessType, recommendedTemplate, isBusinessType, applyTemplate, findTemplate } from '@/Components/Properties/splashTemplates';
import GroupedSelect from '@/Components/Forms/GroupedSelect';
import { useConfirm } from '@/hooks/useConfirm';
import { BRAND_COLORS } from '@/constants';

// The modal only picks the look; the Splash Studio owns the rest of branding_json.
const quickDesign = (saved = {}) => ({ template: normalizeTemplate(saved?.template), accent: saved?.accent || BRAND_COLORS.primary });

// The business types under their group headings, for the business type dropdown.
const businessTypeGroups = templateGroups.map(group => ({
    id: group.id,
    label: group.label,
    options: businessTypes.filter(b => b.group === group.id).map(b => ({ value: b.id, label: b.label })),
}));

const BADGE = 'px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-sm whitespace-nowrap';

// The site's WiFi at a glance, from its access points' last sync with the controller.
function WifiBadge({ total = 0, online = 0 }) {
    if (!total) return <span className={`${BADGE} bg-black/5 text-black/50`}>No access point</span>;
    if (online === total) return <span className={`${BADGE} bg-green-100 text-green-700`}>WiFi online</span>;
    if (online === 0) return <span className={`${BADGE} bg-red-100 text-red-700`}>WiFi offline</span>;
    return <span className={`${BADGE} bg-amber-100 text-amber-700`}>{online} of {total} online</span>;
}

// Register the plugins
registerPlugin(FilePondPluginImagePreview);

export default function PropertyIndex({ properties, stats: live = {}, addressMapEnabled = false }) {
    const { confirm, ConfirmDialogEl } = useConfirm();
    const t = useTerms();
    const { account, team, propertyTransfers } = usePage().props.auth || {};
    // A manager the owner invited works on their sites but doesn't add or remove them.
    const canManageSites = !team?.member;
    // Occupancy, guest limits and booking-system (PMS) sync are for rentals only.
    const isRentals = !account || account.type === 'host';
    // Businesses and event venues start from the business templates (App\Support\AccountType).
    const accountIsBusiness = account?.splash === 'business';
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingProperty, setEditingProperty] = useState(null);
    // Once the owner picks a template or colour themselves, the business type stops choosing for them.
    const [picked, setPicked] = useState({ template: false, accent: false });

    const { data, setData, post, transform, processing, errors, reset, clearErrors } = useForm({
        name: '',
        business_type: '',
        address: '',
        latitude: '',
        longitude: '',
        region: '',
        wifi_ssid: '',
        splash_image_path: '',
        splash_image: null,
        logo: null,
        branding_json: quickDesign(),
        occupancy_threshold: 20,
    });

    const openCreateModal = () => {
        setEditingProperty(null);
        setPicked({ template: false, accent: false });
        reset();
        clearErrors();
        setShowCreateModal(true);
    };

    const business = isBusinessType(data.business_type, accountIsBusiness);
    const recommended = recommendedTemplate(data.business_type);

    const chooseBusinessType = (type) => {
        const template = recommendedTemplate(type);
        setData(d => ({
            ...d,
            business_type: type,
            branding_json: template && !picked.template
                ? applyTemplate(d.branding_json, template, { business: isBusinessType(type, accountIsBusiness), keepAccent: picked.accent })
                : d.branding_json,
        }));
    };

    const chooseTemplate = (template) => {
        setPicked(p => ({ ...p, template: true }));
        setData('branding_json', applyTemplate(data.branding_json, template, { business, keepAccent: picked.accent }));
    };

    const openEditModal = (property) => {
        setEditingProperty(property);
        setData({
            name: property.name || '',
            business_type: property.business_type || '',
            address: property.address || '',
            latitude: property.latitude ?? '',
            longitude: property.longitude ?? '',
            region: property.region || '',
            wifi_ssid: property.wifi_ssid || '',
            splash_image_path: property.splash_image_path || '',
            splash_image: null,
            logo: null,
            branding_json: quickDesign(property.branding_json),
            occupancy_threshold: property.occupancy_threshold || 20,
        });
        // A saved page already has the owner's template and colour.
        setPicked({ template: true, accent: true });
        clearErrors();
        setShowCreateModal(true);
    };

    const submit = (e) => {
        if (e) e.preventDefault();

        const url = editingProperty ? route('host.properties.update', editingProperty.id) : route('host.properties.store');

        const options = {
            onSuccess: () => {
                setShowCreateModal(false);
                reset();
            },
            forceFormData: true,
        };

        // useForm.post doesn't accept replacement data in its options argument.
        // Editing only changes the look; the server swaps template defaults the owner hasn't changed.
        transform(values => editingProperty
            ? { ...values, branding_json: { template: values.branding_json.template, accent: values.branding_json.accent }, _method: 'patch' }
            : values);
        post(url, options);
    };

    const breadcrumbs = [{ label: 'WiFi Access' }];

    const actions = [
        { label: 'Export Data', icon: <Download size={16} />, onClick: () => { window.location.href = route('host.properties.export'); } },
        // Handing a property to another TenaFi account, or accepting one (Admin -> Settings switches it on).
        propertyTransfers && { label: 'Transfers', icon: <ArrowLeftRight size={16} />, href: route('host.transfers.index') },
        canManageSites && { label: 'Add Property', variant: 'primary', icon: <Plus size={16} />, onClick: openCreateModal },
    ].filter(Boolean);

    const stats = [
        { label: isRentals ? 'Active Units' : t('Properties'), value: properties.length },
        // From PMS bookings; "—" until a PMS is connected.
        isRentals && { label: 'Occupancy (30 days)', value: live.occupancy == null ? '—' : `${live.occupancy}%` },
        { label: 'Access Points Online', value: live.aps_total ? `${live.aps_online} / ${live.aps_total}` : '—' },
    ].filter(Boolean);

    const modalTabs = [
        {
            label: 'Basic Info',
            content: (
                <div className="space-y-6">
                    <div>
                        <label htmlFor="business_type" className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">Business type</label>
                        <GroupedSelect
                            id="business_type"
                            value={data.business_type}
                            onChange={chooseBusinessType}
                            groups={businessTypeGroups}
                        />
                        <p className="text-xs text-black/40 mt-2 ml-1 font-bold">We use it to recommend a WiFi page template.</p>
                        {errors.business_type && <p className="text-red-500 text-xs mt-2 font-bold uppercase tracking-widest ml-1">{errors.business_type}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">{business ? 'Business name' : <T>Property Name</T>}</label>
                        <input
                            type="text"
                            className="w-full bg-black/5 border-none rounded-2xl px-6 py-4 outline-none font-bold focus:ring-4 focus:ring-black/5 transition-all"
                            placeholder={`e.g. ${businessType(data.business_type)?.sample || (business ? 'Kahawa House' : 'Blue Haven Apartments')}`}
                            value={data.name}
                            onChange={e => setData('name', e.target.value)}
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-2 font-bold uppercase tracking-widest ml-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label htmlFor="property-address" className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">Address</label>
                        {addressMapEnabled && (
                            <div className="mb-3">
                                <AddressPicker
                                    latitude={data.latitude === '' ? null : Number(data.latitude)}
                                    longitude={data.longitude === '' ? null : Number(data.longitude)}
                                    onPick={({ address, latitude, longitude }) => setData(d => ({ ...d, latitude, longitude, address: address || d.address }))}
                                />
                            </div>
                        )}
                        <textarea
                            id="property-address"
                            rows="2"
                            className="w-full bg-black/5 border-none rounded-2xl px-6 py-4 outline-none font-bold focus:ring-4 focus:ring-black/5 transition-all resize-none"
                            placeholder="Full physical address"
                            value={data.address}
                            onChange={e => setData('address', e.target.value)}
                        />
                        {(errors.address || errors.latitude || errors.longitude) && <p className="text-red-500 text-xs mt-2 font-bold uppercase tracking-widest ml-1">{errors.address || errors.latitude || errors.longitude}</p>}
                    </div>
                    {account && account.type !== 'host' && (
                        <div>
                            <label htmlFor="property-region" className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">Region <span className="normal-case tracking-normal">(optional)</span></label>
                            <input
                                id="property-region"
                                type="text"
                                className="w-full bg-black/5 border-none rounded-2xl px-6 py-4 outline-none font-bold focus:ring-4 focus:ring-black/5 transition-all"
                                placeholder="e.g. Nairobi branches"
                                value={data.region}
                                onChange={e => setData('region', e.target.value)}
                            />
                            {errors.region && <p className="text-red-500 text-xs mt-2 font-bold uppercase tracking-widest ml-1">{errors.region}</p>}
                        </div>
                    )}
                </div>
            )
        },
        {
            label: 'WiFi Configuration',
            content: (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">WiFi SSID</label>
                            <input
                                type="text"
                                className="w-full bg-black/5 border-none rounded-2xl px-6 py-4 outline-none font-bold focus:ring-4 focus:ring-black/5 transition-all"
                                placeholder="StayAway_WiFi"
                                value={data.wifi_ssid}
                                onChange={e => setData('wifi_ssid', e.target.value)}
                            />
                        </div>
                        {isRentals && <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">Occupancy Limit</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    className="w-full bg-black/5 border-none rounded-2xl px-6 py-4 outline-none font-bold focus:ring-4 focus:ring-black/5 transition-all"
                                    value={data.occupancy_threshold}
                                    onChange={e => setData('occupancy_threshold', e.target.value)}
                                />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-black/20">guests</span>
                            </div>
                        </div>}
                    </div>
                    <div className="p-6 bg-black/[0.02] rounded-[2rem] border border-black/5">
                        <p className="text-xs font-bold text-black/50 leading-relaxed">
                            <Info size={16} className="mr-2 inline"></Info>
                            {isRentals && 'This is the number of recent WiFi guests that triggers an occupancy alert for the host. '}Set the same SSID on your UniFi controller, then register the access point under Access Points.
                        </p>
                    </div>
                </div>
            )
        },
        {
            label: 'Brand & Splash',
            content: (
                <div className="space-y-6">
                    {recommended && (
                        <p className="text-sm font-bold text-black/60 ml-1">
                            Recommended for {businessType(data.business_type).label.toLowerCase()}: <strong className="text-black">{findTemplate(recommended).name}</strong>. Pick any template you like.
                        </p>
                    )}
                    <SplashEditor
                        value={data.branding_json}
                        onChange={value => setData('branding_json', value)}
                        onTemplate={chooseTemplate}
                        onAccent={() => setPicked(p => ({ ...p, accent: true }))}
                        errors={errors}
                        propertyId={editingProperty?.id}
                        recommended={recommended}
                        business={business}
                    />
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-black/40 mb-3 ml-1">Splash Background</label>
                        <div className="tena-filepond-wrapper">
                            <FilePond
                                files={data.splash_image ? [data.splash_image] : []}
                                onupdatefiles={fileItems => {
                                    setData('splash_image', fileItems[0]?.file || null);
                                }}
                                allowMultiple={false}
                                maxFiles={1}
                                name="splash_image"
                                labelIdle='Drag & Drop your image or <span class="filepond--label-action">Browse</span>'
                                imagePreviewHeight={170}
                                imageCropAspectRatio="16:9"
                                imageResizeTargetWidth={1200}
                                imageResizeTargetHeight={675}
                                credits={false}
                                className="rounded-[2rem] overflow-hidden"
                            />
                        </div>
                        <p className="text-xs text-black/30 mt-3 font-bold uppercase tracking-wider italic">
                            This image will be used as the background for your guest portal splash screen.
                        </p>
                    </div>
                    {data.splash_image_path && !data.splash_image && (
                        <div className="space-y-3">
                            <label className="block text-xs font-black uppercase tracking-widest text-black/40 ml-1">Current Image</label>
                            <div className="w-full h-32 rounded-[2rem] overflow-hidden border border-black/5 relative group">
                                <img src={data.splash_image_path} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt="Current" />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-xs font-black text-white uppercase tracking-widest bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm">Active Preview</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )
        }
    ];

    return (
        <>
            <Head title="Properties" />

            <DashboardHero
                title="Your Properties"
                breadcrumbs={breadcrumbs}
                actions={actions}
                stats={stats}
            />

            {propertyTransfers?.incoming > 0 && (
                <GlassCard className="mb-6">
                    <div className="host-properties-index-transfer">
                        <p>
                            {propertyTransfers.incoming === 1
                                ? t('Someone wants to hand a property to you.')
                                : t(`${propertyTransfers.incoming} properties are waiting to be handed to you.`)}
                        </p>
                        <PillButton variant="primary" href={route('host.transfers.index')} icon={<ArrowLeftRight size={16} />}>Review</PillButton>
                    </div>
                </GlassCard>
            )}

            <div className="host-properties-index-grid">
                {properties.map((property) => (
                    <GlassCard
                        key={property.id}
                        padding="p-0"
                        bgImage={property.splash_image_path}
                        className="group flex flex-col h-full"
                    >
                        <div className="host-properties-index-card-body">
                            <div className="host-properties-index-card-top">
                                <Link
                                    href={route('host.properties.show', property.id)}
                                    className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm hover:scale-110 transition-transform active:scale-95"
                                >
                                     <Home size={24}></Home>
                                </Link>
<div className="flex flex-col items-end gap-2">
                                    <WifiBadge total={property.access_points_count} online={property.access_points_online_count} />
                                    {/* Booking-system sync, only once one is linked. */}
                                    {isRentals && property.pms_integration_type && (
                                        <span className={`${BADGE} ${property.pms_connection_status === 'connected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            Bookings {property.pms_connection_status || 'pending'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <h3 className="host-properties-index-card-title"><Link href={route('host.properties.show', property.id)}>{property.name}</Link></h3>
                            <Link href={route('host.properties.show', property.id)} className="text-sm underline">{t('WiFi setup & guest activity')}</Link>
                            <p className="host-properties-index-card-address">{property.address || 'No address set'}</p>

                            <div className="host-properties-index-card-details">
                                <div className="host-properties-index-detail-row">
                                    <span className="host-properties-index-detail-label">WiFi SSID</span>
                                    <span className="host-properties-index-detail-value">{property.wifi_ssid || 'Unset'}</span>
                                </div>
                                {isRentals && <div className="host-properties-index-detail-row">
                                    <span className="host-properties-index-detail-label">Guest limit</span>
                                    <span className="host-properties-index-detail-value">{property.occupancy_threshold} people</span>
                                </div>}
                            </div>
                        </div>

                        <div className="host-properties-index-card-actions">
                            <PillButton
                                onClick={() => openEditModal(property)}
                                variant="secondary"
                                className="flex-1"
                            >
                                Configure Unit
                            </PillButton>
                            <PillButton
                                onClick={() => router.get(route('host.properties.splash', property.id))}
                                variant="primary"
                                className="flex-1"
                            >
                                Splash Studio
                            </PillButton>
                            {canManageSites && <button
                                onClick={async () => {
                                    const ok = await confirm({
                                        title: 'Delete Property',
                                        message: `Delete "${property.name}"? This cannot be undone.`,
                                        confirmLabel: 'Delete',
                                        variant: 'danger',
                                    });
                                    if (!ok) return;
                                    router.delete(route('host.properties.destroy', property.id), {
                                        onSuccess: () => notify.success('Property deleted'),
                                        onError: () => notify.error('Failed to delete property'),
                                    });
                                }}
                                className="w-14 h-14 bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl flex items-center justify-center text-black/20 hover:text-red-500 hover:bg-white transition-all active:scale-90"
                            >
                                 <Trash2 size={16}></Trash2>
                            </button>}
                        </div>
                    </GlassCard>
                ))}

                {/* Add Card Placeholder */}
                {canManageSites && <button
                    onClick={openCreateModal}
                    className="host-properties-index-add-card"
                >
                    <div className="host-properties-index-add-icon">
                         <Plus size={32}></Plus>
                    </div>
                    <div className="text-center">
                        <span className="host-properties-index-add-title"><T>Add New Property</T></span>
                        <span className="host-properties-index-add-subtitle">Start onboarding</span>
                    </div>
                </button>}
            </div>

            <TabbedModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title={editingProperty ? 'Property Config' : 'Quick Onboard'}
                description={editingProperty ? `Updating ${editingProperty.name}` : 'Set up your WiFi page in seconds'}
                tabs={modalTabs}
                onConfirm={submit}
                confirmLabel={editingProperty ? 'Update Property' : 'Create Property'}
                processing={processing}
            />
            {ConfirmDialogEl}
        </>
    );
}
