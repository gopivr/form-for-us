import React, { useState, useEffect } from 'react';
import {
    Compass, Plus, X, MapPin, Search, Locate, Loader2, Pencil, Trash2, Camera,
    Tent, PawPrint, Smile, ExternalLink, Calendar, Users, Check, Clock, Home as HomeIcon,
    Footprints, Feather, ShoppingBag, ShieldCheck, Star, Navigation, ArrowLeft, CheckCircle,
    Mail, Phone, MessageCircle, Store, Lock, Crown, Sparkles, AlertCircle
} from 'lucide-react';
import ImageUploadField from '../../../components/common/ImageUploadField';
import FruitIcon from '../../../components/common/FruitIcon';
import { getFarmSlug } from '../../FarmDetails';
import { api } from '../../../services/api';

export default function VendorFarmsTab({
    isVendor,
    activeTab,
    user,
    userProfile,
    onTabChange,
    myFarms = [],
    bookingsList = [],
    farmSaveError = '',
    setFarmSaveError,
    showAddFarmForm,
    setShowAddFarmForm,
    editingFarmId,
    setEditingFarmId,
    farmFormStep,
    setFarmFormStep,
    newFarmForm,
    setNewFarmForm,
    farmGalleryList,
    setFarmGalleryList,
    farmProductList,
    setFarmProductList,
    stayList,
    setStayList,
    handleCancelFarmForm,
    handleAddFarm,
    handleSaveFarmForm,
    handleDeleteFarm,
    handleEditFarmClick,
    handleAcceptBooking,
    handleDeclineBooking,
    handleDetectFarmLocation,
    handleLocateFarmAddress,
    isDetectingFarmLocation,
    farmMapContainerRef,
    openImageModal,
    navigate,
    setShowAddStayModal,
    setShowAddProductModal,
    setShowAddFarmProductModal,
    setShowAddGalleryModal,
    newGalleryForm,
    setNewGalleryForm,
    newFarmProductForm,
    setNewFarmProductForm,
    newStayForm,
    setNewStayForm,
    handleOpenAddStayModal,
    handleEditStay,
    handleEditModalProduct,
    setPhotoToEdit,
    setShowEditPhotoModal,
    handleRemoveStay,
    handleRemoveModalProduct,
    handleRemoveGalleryPhoto,
    handleAddCropChip,
    handleRemoveCropChip,
    handleAddFruitChip,
    handleRemoveFruitChip,
    handleAddLivestockChip,
    handleRemoveLivestockChip,
    handleAddKidsChip,
    handleRemoveKidsChip,
    INITIAL_CROPS = [],
    EXTRA_CROPS = [],
    INITIAL_FRUITS = [],
    EXTRA_FRUITS = [],
    INITIAL_LIVESTOCK = [],
    EXTRA_LIVESTOCK = [],
    INITIAL_KIDS_ACTIVITIES = [],
    EXTRA_KIDS_ACTIVITIES = [],
    labelCls = 'text-[11px] font-bold text-slate-700 uppercase font-headings block mb-1',
    inputCls = 'w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-emerald-500 font-body'
}) {
    if (!isVendor || activeTab !== 'farms') return null;

    const vendorFarms = myFarms;
    const incomingFarmBookings = bookingsList;
    const detectingFarmLocation = isDetectingFarmLocation;
    const [deletingFarmId, setDeletingFarmId] = useState(null);
    const [statusToggleMap, setStatusToggleMap] = useState({});
    const [selectedBookingModal, setSelectedBookingModal] = useState(null);
    const [showMoreCrops, setShowMoreCrops] = useState(false);
    const [showMoreFruits, setShowMoreFruits] = useState(false);
    const [showMoreLivestock, setShowMoreLivestock] = useState(false);
    const [showMoreKids, setShowMoreKids] = useState(false);
    const [cropInputText, setCropInputText] = useState('');
    const [fruitInputText, setFruitInputText] = useState('');
    const [livestockInputText, setLivestockInputText] = useState('');
    const [kidsInputText, setKidsInputText] = useState('');
    const [isSubmittingFarm, setIsSubmittingFarm] = useState(false);
    const [subStatus, setSubStatus] = useState(null);

    useEffect(() => {
        if (user) {
            api.getVendorSubscriptionStatus(user.uid || user.id || user.email)
                .then(res => setSubStatus(res))
                .catch(err => console.error('Subscription check error:', err));
        }
    }, [user, userProfile, activeTab]);

    const isSubscribed = Boolean(subStatus?.hasActiveSubscription);

    return (
        <React.Fragment>
                    {(isVendor && activeTab === 'farms') && (
                        <div className="space-y-8 animate-fade-in text-left">
                            {/* Header */}
                            <div className="bg-white/70 backdrop-blur-md border border-white/60 p-6 sm:p-8 rounded-3xl shadow-xl shadow-emerald-950/[0.02] flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-emerald-600">
                                        <Compass size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold font-headings text-slate-800">My Farms</h2>
                                        <p className="text-xs text-slate-400 font-medium font-body">List your farm for weekend tours and manage bookings</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        if (showAddFarmForm || editingFarmId) {
                                            handleCancelFarmForm();
                                        } else {
                                            setEditingFarmId(null);
                                            setFarmFormStep(1);
                                            setFarmGalleryList([]);
                                            setFarmProductList([]);
                                            setStayList([]);
                                            setNewFarmForm({
                                                farmName: '', location: '', description: '', costPerPerson: '', image: '', costType: 'free',
                                                crops: '', fruits: '', livestock: '', kidsActivities: '', accommodations: '', amenities: '', farmProducts: '',
                                                visitDays: '', visitTimings: ''
                                            });
                                            setShowAddFarmForm(true);
                                        }
                                    }}
                                    className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-900/10 active:scale-[0.98]"
                                >
                                    {(showAddFarmForm || editingFarmId) ? <X size={14} /> : <Plus size={14} />}
                                    {(showAddFarmForm || editingFarmId) ? 'Cancel' : 'Add New Farm'}
                                </button>
                            </div>

                            {/* Farm Display Subscription Status Callout Banner */}
                            <div className={`p-4 sm:p-6 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-md ${
                                isSubscribed
                                    ? 'bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-emerald-500/10 border-emerald-500/30 text-emerald-950'
                                    : 'bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border-amber-500/40 text-amber-950 ring-1 ring-amber-500/20'
                            }`}>
                                <div className="flex items-start sm:items-center gap-3.5">
                                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                                        isSubscribed
                                            ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white'
                                            : 'bg-gradient-to-br from-amber-500 to-orange-600 text-white'
                                    }`}>
                                        {isSubscribed ? <Sparkles size={22} className="animate-pulse" /> : <Lock size={22} />}
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h4 className="font-bold text-sm sm:text-base font-headings text-slate-900">
                                                {isSubscribed ? 'Farm Display Subscription Active' : 'Farms Hidden From Customers — Subscription Required'}
                                            </h4>
                                            <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full font-headings shadow-2xs border ${
                                                isSubscribed
                                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                                    : 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                                            }`}>
                                                {isSubscribed ? `Plan: ${subStatus?.subscription?.planName || 'Active'}` : 'Unpublished (No Active Plan)'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 font-medium mt-1 font-body leading-relaxed">
                                            {isSubscribed
                                                ? `All your paid & unpaid farms are published on the Agritourism directory (${subStatus?.subscription?.daysRemaining || 0} days remaining on your plan).`
                                                : `FarmForUs requires vendors to maintain an active subscription plan (Monthly, 3 Months, or 6 Months) to display paid or unpaid farms to customers.`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => onTabChange && onTabChange('farm_subscription')}
                                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer font-headings active:scale-95 ${
                                            isSubscribed
                                                ? 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-amber-900/15 ring-2 ring-amber-400/30'
                                        }`}
                                    >
                                        <Crown size={15} />
                                        {isSubscribed ? 'Manage / Extend Plan' : 'Subscribe to Publish Farms'}
                                    </button>
                                </div>
                            </div>

                            {/* Add / Edit Farm Step-by-Step Wizard Form */}
                            {showAddFarmForm && (
                                <form id="farm-setup-wizard" onSubmit={(e) => e.preventDefault()} className="bg-white/70 backdrop-blur-md border border-white/60 p-6 sm:p-8 rounded-3xl shadow-xl shadow-emerald-950/[0.02] space-y-6 max-w-5xl animate-fade-in scroll-mt-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4 text-left">
                                        <div>
                                            <h3 className="text-base font-bold text-slate-800 font-headings">
                                                {editingFarmId ? 'Edit Farm Details' : 'Add New Farm'}
                                            </h3>
                                            <p className="text-xs text-slate-400 font-medium font-body">Step-by-step farm listing setup</p>
                                        </div>
                                        <div className="bg-emerald-50 border border-emerald-200/80 px-3.5 py-1 rounded-xl text-emerald-800 text-xs font-extrabold font-mono">
                                            Step {farmFormStep} of 7
                                        </div>
                                    </div>

                                    {/* Wizard Step Progress Indicator */}
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                                        <div className="flex items-center justify-between text-xs font-extrabold font-headings text-slate-800">
                                            <span>
                                                {farmFormStep === 1 && '📍 Step 1: Basic Info'}
                                                {farmFormStep === 2 && '🌾 Step 2: Produce & Fruits'}
                                                {farmFormStep === 3 && '🐄 Step 3: Animals'}
                                                {farmFormStep === 4 && '🚜 Step 4: Agri Equipment'}
                                                {farmFormStep === 5 && '🛖 Step 5: Stays'}
                                                {farmFormStep === 6 && '🧺 Step 6: Products'}
                                                {farmFormStep === 7 && '📋 Step 7: Review'}
                                            </span>
                                            <span className="text-[11px] font-bold text-emerald-600 font-mono">{Math.round((farmFormStep / 7) * 100)}% Completed</span>
                                        </div>

                                        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                                            <div
                                                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-300 rounded-full"
                                                style={{ width: `${Math.round((farmFormStep / 7) * 100)}%` }}
                                            />
                                        </div>

                                        <div className="grid grid-cols-7 gap-1 text-center">
                                            {[
                                                { step: 1, label: '1. Basic Info' },
                                                { step: 2, label: '2. Produce & Fruits' },
                                                { step: 3, label: '3. Animals' },
                                                { step: 4, label: '4. Equipment' },
                                                { step: 5, label: '5. Stays' },
                                                { step: 6, label: '6. Products' },
                                                { step: 7, label: '7. Review' }
                                            ].map((s) => (
                                                <button
                                                    type="button"
                                                    key={s.step}
                                                    onClick={() => setFarmFormStep(s.step)}
                                                    className={`py-2 px-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer truncate ${farmFormStep === s.step
                                                        ? 'bg-emerald-600 text-white shadow-xs'
                                                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300'
                                                        }`}
                                                >
                                                    {s.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* STEP 1: Basic Farm Details (Up to Description & Map) */}
                                    {farmFormStep === 1 && (
                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
                                            <div className="lg:col-span-7 space-y-4">
                                                {/* Farm Name */}
                                                <div className="text-left">
                                                    <label className={labelCls}>Farm Name <span className="text-emerald-600 font-bold">*</span></label>
                                                    <input
                                                        required
                                                        type="text"
                                                        value={newFarmForm.farmName}
                                                        onChange={(e) => setNewFarmForm({ ...newFarmForm, farmName: e.target.value })}
                                                        className={inputCls.replace('pl-10', 'px-4')}
                                                        placeholder="E.g. Strawberry Paradise"
                                                    />
                                                </div>

                                                {/* Location Field with Buttons */}
                                                <div className="text-left">
                                                    <div className="flex justify-between items-center mb-1.5">
                                                        <label className={labelCls}>Location Address <span className="text-emerald-600 font-bold">*</span></label>
                                                        <div className="flex gap-1.5">
                                                            <button
                                                                type="button"
                                                                disabled={detectingFarmLocation}
                                                                onClick={handleDetectFarmLocation}
                                                                className="bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-lg border border-emerald-100 transition-all flex items-center gap-1 active:scale-95"
                                                                title="Get current location"
                                                            >
                                                                <Navigation size={10} className={detectingFarmLocation ? 'animate-spin' : ''} />
                                                                {detectingFarmLocation ? 'Detecting...' : 'Use GPS'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={handleLocateFarmAddress}
                                                                className="bg-slate-700 hover:bg-slate-850 text-white text-[10px] font-bold px-2 py-1 rounded-lg transition-all flex items-center gap-1 active:scale-95"
                                                                title="Pin typed address on map"
                                                            >
                                                                <MapPin size={10} />
                                                                Locate
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="relative">
                                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                        <input
                                                            required
                                                            type="text"
                                                            value={newFarmForm.location}
                                                            onChange={(e) => setNewFarmForm({ ...newFarmForm, location: e.target.value })}
                                                            className={inputCls}
                                                            placeholder="E.g. Mahabaleshwar, Maharashtra"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Entry Type */}
                                                <div className="text-left space-y-2">
                                                    <label className={labelCls}>Farm Entry Type <span className="text-emerald-600 font-bold">*</span></label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => setNewFarmForm(prev => ({ ...prev, costType: 'free', costPerPerson: '0' }))}
                                                            className={`p-3 rounded-2xl border-2 flex items-center justify-between transition-all text-left ${(newFarmForm.costType === 'free' || newFarmForm.costPerPerson === '0')
                                                                ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/10'
                                                                : 'border-slate-200 bg-white hover:border-slate-300'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                                                                    🆓
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-black text-slate-800">Free of Cost</p>
                                                                    <p className="text-[10px] text-slate-400 font-medium">Free open tour (₦0)</p>
                                                                </div>
                                                            </div>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setNewFarmForm(prev => ({ ...prev, costType: 'payable', costPerPerson: (newFarmForm.costPerPerson === '0' || !newFarmForm.costPerPerson) ? '250' : newFarmForm.costPerPerson }))}
                                                            className={`p-3 rounded-2xl border-2 flex items-center justify-between transition-all text-left ${(newFarmForm.costType === 'payable' || (Number(newFarmForm.costPerPerson) > 0 && newFarmForm.costType !== 'free'))
                                                                ? 'border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/10'
                                                                : 'border-slate-200 bg-white hover:border-slate-300'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                                                                    💳
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs font-black text-slate-800">Payable Visit</p>
                                                                    <p className="text-[10px] text-slate-400 font-medium">Ticket fee per guest</p>
                                                                </div>
                                                            </div>
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {/* Cost Input */}
                                                    <div className="text-left">
                                                        <label className={labelCls}>Entry Fee per Visitor (₦)</label>
                                                        {newFarmForm.costType === 'free' || newFarmForm.costPerPerson === '0' ? (
                                                            <div className="px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-700 text-xs font-bold flex items-center gap-1.5">
                                                                <span>✨ Free Entry (₦0 Entry Fee)</span>
                                                            </div>
                                                        ) : (
                                                            <div className="relative">
                                                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₦</span>
                                                                <input
                                                                    required
                                                                    type="number"
                                                                    min="1"
                                                                    value={newFarmForm.costPerPerson}
                                                                    onChange={(e) => setNewFarmForm({ ...newFarmForm, costPerPerson: e.target.value })}
                                                                    className={inputCls.replace('pl-10', 'pl-7 pr-4')}
                                                                    placeholder="E.g. 250"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Photo URL & Multiple Images */}
                                                    <div className="text-left space-y-2.5">
                                                        <label className={labelCls}>Farm Cover Photo &amp; Gallery</label>
                                                        <ImageUploadField
                                                            value={newFarmForm.image}
                                                            onChange={(val) => setNewFarmForm({ ...newFarmForm, image: val })}
                                                            inputClassName={inputCls.replace('pl-10', 'px-4')}
                                                            placeholder="https://images.unsplash.com/photo-..."
                                                            accentColor="emerald"
                                                            id="farm-cover-photo"
                                                        />
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100">
                                                                <Plus size={13} /> Add Multiple Photos
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    multiple
                                                                    className="hidden"
                                                                    onChange={(e) => {
                                                                        const files = Array.from(e.target.files || []);
                                                                        if (!files.length) return;
                                                                        Promise.all(
                                                                            files.map(
                                                                                (file, idx) =>
                                                                                    new Promise((resolve) => {
                                                                                        const reader = new FileReader();
                                                                                        reader.onload = () =>
                                                                                            resolve({
                                                                                                id: Date.now() + idx,
                                                                                                url: reader.result,
                                                                                                caption: file.name.replace(/\.[^.]+$/, ''),
                                                                                            });
                                                                                        reader.onerror = () => resolve(null);
                                                                                        reader.readAsDataURL(file);
                                                                                    })
                                                                            )
                                                                        ).then((items) => {
                                                                            const valid = items.filter(Boolean);
                                                                            if (!valid.length) return;
                                                                            if (!newFarmForm.image) {
                                                                                setNewFarmForm((prev) => ({ ...prev, image: valid[0].url }));
                                                                            }
                                                                            setFarmGalleryList((prev) => [...prev, ...valid]);
                                                                        });
                                                                        e.target.value = '';
                                                                    }}
                                                                />
                                                            </label>
                                                            {farmGalleryList.length > 0 && (
                                                                <span className="text-[11px] font-semibold text-slate-500">
                                                                    {farmGalleryList.length} gallery photo{farmGalleryList.length !== 1 ? 's' : ''} added
                                                                </span>
                                                            )}
                                                        </div>
                                                        {farmGalleryList.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 pt-0.5">
                                                                {farmGalleryList.slice(0, 6).map((g, idx) => (
                                                                    <div key={g.id || idx} className="relative h-12 w-12 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                                                                        <img src={g.url} alt={g.caption || `Photo ${idx + 1}`} className="h-full w-full object-cover" />
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleRemoveGalleryPhoto(idx)}
                                                                            aria-label="Remove photo"
                                                                            className="absolute top-0.5 right-0.5 grid h-4 w-4 place-items-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow hover:bg-rose-700"
                                                                        >
                                                                            ×
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                                {farmGalleryList.length > 6 && (
                                                                    <span className="grid h-12 w-12 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600">
                                                                        +{farmGalleryList.length - 6}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                    {/* Description */}
                                                <div className="text-left">
                                                    <label className={labelCls}>Farm Size (Acres)</label>
                                                    <input
                                                        type="text"
                                                        value={newFarmForm.acres || ''}
                                                        onChange={(e) => setNewFarmForm({ ...newFarmForm, acres: e.target.value })}
                                                        className={inputCls.replace('pl-10', 'px-4')}
                                                        placeholder="E.g. 5 Acres or 12.5"
                                                    />
                                                </div>

                                                {/* Current Crop & Kept Date */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div className="text-left">
                                                        <label className={labelCls}>Current Crop in Farm</label>
                                                        <input
                                                            type="text"
                                                            value={newFarmForm.currentCrop || ''}
                                                            onChange={(e) => setNewFarmForm({ ...newFarmForm, currentCrop: e.target.value })}
                                                            className={inputCls.replace('pl-10', 'px-4')}
                                                            placeholder="E.g. Organic Tomatoes, Maize"
                                                        />
                                                    </div>
                                                    <div className="text-left">
                                                        <label className={labelCls}>Crop Kept / Planted Date</label>
                                                        <input
                                                            type="date"
                                                            value={newFarmForm.currentCropDate || ''}
                                                            onChange={(e) => setNewFarmForm({ ...newFarmForm, currentCropDate: e.target.value })}
                                                            className={inputCls.replace('pl-10', 'px-4')}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="text-left">
                                                    <label className={labelCls}>Description <span className="text-emerald-600 font-bold">*</span></label>
                                                    <textarea
                                                        required
                                                        rows="3"
                                                        value={newFarmForm.description}
                                                        onChange={(e) => setNewFarmForm({ ...newFarmForm, description: e.target.value })}
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 outline-none text-xs transition-all duration-200 bg-white/50 backdrop-blur-sm resize-none font-body"
                                                        placeholder="Describe the experience visitors can expect (activities, snacks, views)..."
                                                    ></textarea>
                                                </div>

                                                {/* 📅 Visit Days & 🕐 Farm Timings */}
                                                <div className="space-y-5 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
                                                    <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                                                        <span className="text-base">📅</span>
                                                        <div>
                                                            <p className="text-xs font-extrabold text-slate-700 font-headings">Farm Visit Days & Timings</p>
                                                            <p className="text-[10px] text-slate-400 font-medium">Let visitors know when they can visit your farm</p>
                                                        </div>
                                                    </div>

                                                    {/* Visit Days */}
                                                    <div className="text-left space-y-2">
                                                        <label className={labelCls}>📅 Visit Days Available</label>
                                                        <div className="flex flex-wrap gap-2 mb-2">
                                                            {['Weekends Only', 'Weekdays Only', 'Mon–Sat', '365 Days / Year', 'By Appointment Only', 'Festive Seasons Only'].map((day) => {
                                                                const isSelected = (newFarmForm.visitDays || '').split(',').map(d => d.trim()).filter(Boolean).includes(day);
                                                                return (
                                                                    <button
                                                                        key={day}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const current = (newFarmForm.visitDays || '').split(',').map(d => d.trim()).filter(Boolean);
                                                                            const updated = isSelected ? current.filter(d => d !== day) : [...current, day];
                                                                            setNewFarmForm(prev => ({ ...prev, visitDays: updated.join(', ') }));
                                                                        }}
                                                                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer active:scale-95 ${isSelected
                                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-700'
                                                                            }`}
                                                                    >
                                                                        {isSelected ? '✓ ' : ''}{day}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={newFarmForm.visitDays || ''}
                                                            onChange={(e) => setNewFarmForm(prev => ({ ...prev, visitDays: e.target.value }))}
                                                            className={inputCls.replace('pl-10', 'px-4')}
                                                            placeholder="Or type custom visit days (e.g. Every Sunday, Public Holidays)..."
                                                        />
                                                    </div>

                                                    {/* Farm Open / Closed Toggle */}
                                                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                                                        <div>
                                                            <p className="text-xs font-extrabold text-slate-800 font-headings">Farm Status (Open / Closed)</p>
                                                            <p className="text-[11px] text-slate-500">Toggle whether your farm is currently open for customer visits.</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            role="switch"
                                                            aria-checked={newFarmForm.isOpen !== false}
                                                            onClick={() => setNewFarmForm(prev => ({ ...prev, isOpen: prev.isOpen === false }))}
                                                            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer border ${
                                                                newFarmForm.isOpen !== false
                                                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                                            }`}
                                                        >
                                                            <span className={`size-2 rounded-full ${newFarmForm.isOpen !== false ? 'bg-white' : 'bg-rose-500'}`} />
                                                            <span>{newFarmForm.isOpen !== false ? 'Open for Visits' : 'Temporarily Closed'}</span>
                                                        </button>
                                                    </div>

                                                    {/* Opening & Closing Time Pickers */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <div className="text-left">
                                                            <label className={labelCls}>Opening Time</label>
                                                            <input
                                                                type="time"
                                                                value={newFarmForm.openingTime || '08:00'}
                                                                onChange={(e) => setNewFarmForm(prev => ({ ...prev, openingTime: e.target.value }))}
                                                                className={inputCls.replace('pl-10', 'px-4')}
                                                            />
                                                        </div>
                                                        <div className="text-left">
                                                            <label className={labelCls}>Closing Time</label>
                                                            <input
                                                                type="time"
                                                                value={newFarmForm.closingTime || '17:00'}
                                                                onChange={(e) => setNewFarmForm(prev => ({ ...prev, closingTime: e.target.value }))}
                                                                className={inputCls.replace('pl-10', 'px-4')}
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Visit Timings */}
                                                    <div className="text-left space-y-2">
                                                        <label className={labelCls}>🕐 Farm Visit Timings</label>
                                                        <div className="flex flex-wrap gap-2 mb-2">
                                                            {['Morning 9AM – 6PM', 'Morning 6AM – 12PM', 'Afternoon 12PM – 8PM', '24/7 Open', 'Sunrise to Sunset', '8AM – 5PM (Weekdays)', '9AM – 1PM (Weekends)'].map((timing) => {
                                                                const isSelected = (newFarmForm.visitTimings || '').split(',').map(t => t.trim()).filter(Boolean).includes(timing);
                                                                return (
                                                                    <button
                                                                        key={timing}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const current = (newFarmForm.visitTimings || '').split(',').map(t => t.trim()).filter(Boolean);
                                                                            const updated = isSelected ? current.filter(t => t !== timing) : [...current, timing];
                                                                            setNewFarmForm(prev => ({ ...prev, visitTimings: updated.join(', ') }));
                                                                        }}
                                                                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer active:scale-95 ${isSelected
                                                                            ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                                                            : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-700'
                                                                            }`}
                                                                    >
                                                                        {isSelected ? '✓ ' : ''}{timing}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={newFarmForm.visitTimings || ''}
                                                            onChange={(e) => setNewFarmForm(prev => ({ ...prev, visitTimings: e.target.value }))}
                                                            className={inputCls.replace('pl-10', 'px-4')}
                                                            placeholder="Or type custom timings (e.g. 10AM to 4PM on Sundays only)..."
                                                        />
                                                    </div>

                                                    {/* Farm Security Details */}
                                                    <div className="space-y-3 rounded-2xl border border-emerald-200/80 bg-white p-4 text-left">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <div>
                                                                <p className="text-xs font-extrabold text-slate-800 font-headings">🛡️ On-Site Farm Security</p>
                                                                <p className="text-[11px] text-slate-500">Let guests know if security is available and what type is provided.</p>
                                                            </div>
                                                            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setNewFarmForm(prev => ({ ...prev, securityAvailable: true }))}
                                                                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition cursor-pointer ${newFarmForm.securityAvailable ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-emerald-700'}`}
                                                                >
                                                                    Yes, Available
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setNewFarmForm(prev => ({ ...prev, securityAvailable: false, securityTypes: [], securityDetails: '' }))}
                                                                    className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition cursor-pointer ${!newFarmForm.securityAvailable ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
                                                                >
                                                                    Not Available
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {newFarmForm.securityAvailable && (
                                                            <div className="space-y-2.5 border-t border-slate-100 pt-3">
                                                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Select Security Type(s):</p>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {['CCTV Surveillance', '24/7 Watchman / Guard', 'Farm Volunteers', 'Gated Perimeter / Fencing', 'Night Patrol', 'Security Dogs', 'First Aid / Emergency Staff'].map((secType) => {
                                                                        const currentList = Array.isArray(newFarmForm.securityTypes) ? newFarmForm.securityTypes : [];
                                                                        const active = currentList.includes(secType);
                                                                        return (
                                                                            <button
                                                                                key={secType}
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    const next = active ? currentList.filter(x => x !== secType) : [...currentList, secType];
                                                                                    setNewFarmForm(prev => ({ ...prev, securityTypes: next }));
                                                                                }}
                                                                                className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${active ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'}`}
                                                                            >
                                                                                {active ? '✓ ' : '+ '}{secType}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                <input
                                                                    type="text"
                                                                    value={newFarmForm.securityDetails || ''}
                                                                    onChange={(e) => setNewFarmForm(prev => ({ ...prev, securityDetails: e.target.value }))}
                                                                    className={inputCls.replace('pl-10', 'px-4')}
                                                                    placeholder="Additional security details (e.g. 2 night guards, CCTV at gate)..."
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Farm Activities Provided */}
                                                    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left">
                                                        <div>
                                                            <p className="text-xs font-extrabold text-slate-800 font-headings">✨ Farm Activities Provided</p>
                                                            <p className="text-[11px] text-slate-500">Select activities guests can enjoy during their visit.</p>
                                                        </div>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {['Guided tours', 'Animal feeding', 'Fruit picking', 'Farm walks', "Children's activities", 'Organic farming workshop', 'Tractor ride', 'Dairy milking', 'Bird watching', 'Pottery & crafts'].map((act) => {
                                                                const currentActs = Array.isArray(newFarmForm.activities)
                                                                    ? newFarmForm.activities
                                                                    : String(newFarmForm.activities || '').split(',').map(s => s.trim()).filter(Boolean);
                                                                const active = currentActs.includes(act);
                                                                return (
                                                                    <button
                                                                        key={act}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const next = active ? currentActs.filter(x => x !== act) : [...currentActs, act];
                                                                            setNewFarmForm(prev => ({ ...prev, activities: next }));
                                                                        }}
                                                                        className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${active ? 'bg-teal-600 text-white border-teal-600 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'}`}
                                                                    >
                                                                        {active ? '✓ ' : '+ '}{act}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={Array.isArray(newFarmForm.activities) ? newFarmForm.activities.join(', ') : (newFarmForm.activities || '')}
                                                            onChange={(e) => setNewFarmForm(prev => ({
                                                                ...prev,
                                                                activities: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                                                            }))}
                                                            className={inputCls.replace('pl-10', 'px-4')}
                                                            placeholder="Or type activities separated by commas (e.g. Bonfire, Fishing)..."
                                                        />
                                                    </div>
                                                </div>

                                                {/* 📸 Farm Gallery & Visual Tour Photos Section */}
                                                <div className="text-left space-y-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div>
                                                            <label className={labelCls}>📸 Farm Gallery & Visual Tour Photos ({farmGalleryList.length})</label>
                                                            <p className="text-[11px] text-slate-400 font-medium">Add photos of your fields, crops, stays, and farm views for visitors to explore.</p>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            {farmGalleryList.length > 0 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const tourItems = farmGalleryList.map((g, i) => ({
                                                                            src: g.url,
                                                                            title: g.caption || `Farm Photo ${i + 1}`,
                                                                            caption: g.caption || ''
                                                                        }));
                                                                        openImageModal({
                                                                            src: tourItems[0].src,
                                                                            title: tourItems[0].title,
                                                                            gallery: tourItems,
                                                                            currentIndex: 0
                                                                        });
                                                                    }}
                                                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold font-headings flex items-center gap-1 shadow-xs shrink-0 cursor-pointer active:scale-95"
                                                                >
                                                                    <Compass size={13} className="animate-spin-slow" />
                                                                    <span>▶ Preview Tour</span>
                                                                </button>
                                                            )}

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setNewGalleryForm({ url: '', caption: '' });
                                                                    setShowAddGalleryModal(true);
                                                                }}
                                                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold font-headings flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer active:scale-95"
                                                            >
                                                                <Plus size={13} /> Add Photo
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Added Gallery Photos Grid */}
                                                    {farmGalleryList.length > 0 ? (
                                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                                                            {farmGalleryList.map((item, idx) => (
                                                                <div key={item.id || idx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs relative group cursor-pointer">
                                                                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-20">
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setPhotoToEdit({ ...item, id: idx });
                                                                                setShowEditPhotoModal(true);
                                                                            }}
                                                                            className="bg-slate-900/90 hover:bg-emerald-600 text-white p-1 rounded-lg transition-transform active:scale-95 cursor-pointer"
                                                                            title="Edit photo"
                                                                        >
                                                                            <Pencil size={12} />
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handleRemoveGalleryPhoto(idx);
                                                                            }}
                                                                            className="bg-rose-600/90 hover:bg-rose-700 text-white p-1 rounded-lg transition-transform active:scale-95 cursor-pointer"
                                                                            title="Remove photo"
                                                                        >
                                                                            <Trash2 size={12} />
                                                                        </button>
                                                                    </div>
                                                                    <div 
                                                                        className="h-20 bg-slate-100 overflow-hidden relative"
                                                                        onClick={() => {
                                                                            const tourItems = farmGalleryList.map((g, i) => ({
                                                                                src: g.url,
                                                                                title: g.caption || `Farm Photo ${i + 1}`,
                                                                                caption: g.caption || ''
                                                                            }));
                                                                            openImageModal({
                                                                                src: item.url,
                                                                                title: item.caption || `Farm Photo ${idx + 1}`,
                                                                                gallery: tourItems,
                                                                                currentIndex: idx
                                                                            });
                                                                        }}
                                                                    >
                                                                        <img
                                                                            src={item.url || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80'}
                                                                            alt={item.caption || 'Farm Photo'}
                                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80'; }}
                                                                        />
                                                                    </div>
                                                                    <div className="p-1.5 text-center bg-white">
                                                                        <p className="text-[10px] font-bold text-slate-700 truncate">{item.caption || 'Farm View'}</p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="py-4 text-center bg-white border border-dashed border-slate-200 rounded-xl p-3">
                                                            <p className="text-xs text-slate-400 font-medium">No gallery photos added yet. Click <span className="font-bold text-emerald-600">+ Add Photo</span> to add real photos of your farm.</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Right Column: Map Pinning */}
                                            <div className="lg:col-span-5 flex flex-col min-h-[250px] text-left">
                                                <label className={labelCls}>Pin Farm Location on Map</label>
                                                <div className="flex-grow bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 relative shadow-inner min-h-[250px] lg:min-h-0">
                                                    <div
                                                        ref={farmMapContainerRef}
                                                        className="absolute inset-0 z-10 w-full h-full"
                                                        style={{ minHeight: '250px' }}
                                                    />
                                                </div>
                                                <p className="text-[10px] text-slate-400 mt-2 pl-1 font-body">Drag the pin or click on the map to select your farm location address automatically.</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 2: Crops & Fruit Orchards */}
                                    {farmFormStep === 2 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 flex items-start gap-3">
                                                <div className="text-2xl">🌾</div>
                                                <div>
                                                    <h4 className="font-bold text-emerald-900 text-sm font-headings">Step 2: Produce & Fruits</h4>
                                                    <p className="text-xs text-emerald-700 font-medium font-body mt-0.5">Select suggested item chips below or type custom text and press <span className="font-extrabold text-emerald-900">Enter</span> to add. Click <span className="font-extrabold">Skip Step</span> if none.</p>
                                                </div>
                                            </div>

                                            {/* Field 1: Crops & Produce Grown */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <label className={labelCls}>🌾 Crops & Produce Grown</label>

                                                {/* Selected Crop Chips */}
                                                {(() => {
                                                    const selectedCrops = newFarmForm.crops ? newFarmForm.crops.split(',').map(c => c.trim()).filter(Boolean) : [];
                                                    return (
                                                        <>
                                                            {selectedCrops.length > 0 && (
                                                                <div className="flex flex-wrap gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                                                                    {selectedCrops.map((crop, idx) => (
                                                                        <span key={idx} className="bg-emerald-600 text-white border border-emerald-700 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                                                                            🌾 {crop}
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRemoveCropChip(crop)}
                                                                                className="text-white hover:text-rose-200 font-black ml-0.5 text-xs cursor-pointer"
                                                                                title="Remove chip"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {/* Input Box */}
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    value={cropInputText}
                                                                    onChange={(e) => setCropInputText(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter' || e.key === ',') {
                                                                            e.preventDefault();
                                                                            handleAddCropChip(cropInputText);
                                                                        }
                                                                    }}
                                                                    className={inputCls.replace('pl-10', 'px-4')}
                                                                    placeholder="Type crop name and press Enter (e.g. Sweet Corn, Spinach)..."
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAddCropChip(cropInputText)}
                                                                    disabled={!cropInputText.trim()}
                                                                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all active:scale-95"
                                                                >
                                                                    + Add
                                                                </button>
                                                            </div>

                                                            {/* Suggested Crop Chips */}
                                                            <div className="space-y-2 pt-1">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-headings">
                                                                        Suggested Crops (Click to Select):
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setShowMoreCrops(!showMoreCrops)}
                                                                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                                                                    >
                                                                        {showMoreCrops ? 'Show Less' : `+ Others (${EXTRA_CROPS.length} more)`}
                                                                    </button>
                                                                </div>

                                                                <div className="flex flex-wrap gap-2">
                                                                    {(showMoreCrops ? [...INITIAL_CROPS, ...EXTRA_CROPS] : INITIAL_CROPS).map((chip, idx) => {
                                                                        const isSelected = selectedCrops.some(c => c.toLowerCase() === chip.toLowerCase());
                                                                        return (
                                                                            <button
                                                                                key={idx}
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    if (isSelected) handleRemoveCropChip(chip);
                                                                                    else handleAddCropChip(chip);
                                                                                }}
                                                                                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all border cursor-pointer active:scale-95 flex items-center gap-1.5 ${isSelected
                                                                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm ring-2 ring-emerald-500/20'
                                                                                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-700 shadow-xs'
                                                                                    }`}
                                                                            >
                                                                                <span>{chip}</span>
                                                                                {isSelected ? <span>✓</span> : <span className="text-slate-400 text-[10px]">+</span>}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>

                                            {/* Field 2: Fruit Orchards & Trees */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <label className={labelCls}>🍎 Fruit Orchards & Trees</label>

                                                {/* Selected Fruit Chips */}
                                                {(() => {
                                                    const selectedFruits = newFarmForm.fruits ? newFarmForm.fruits.split(',').map(f => f.trim()).filter(Boolean) : [];
                                                    return (
                                                        <>
                                                            {selectedFruits.length > 0 && (
                                                                <div className="flex flex-wrap gap-2 p-2.5 bg-amber-50/60 rounded-xl border border-amber-200">
                                                                    {selectedFruits.map((fruit, idx) => (
                                                                        <span key={idx} className="bg-amber-600 text-white border border-amber-700 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                                                                            <FruitIcon name={fruit} /> {fruit}
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRemoveFruitChip(fruit)}
                                                                                className="text-white hover:text-rose-200 font-black ml-0.5 text-xs cursor-pointer"
                                                                                title="Remove chip"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {/* Input Box */}
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    value={fruitInputText}
                                                                    onChange={(e) => setFruitInputText(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter' || e.key === ',') {
                                                                            e.preventDefault();
                                                                            handleAddFruitChip(fruitInputText);
                                                                        }
                                                                    }}
                                                                    className={inputCls.replace('pl-10', 'px-4')}
                                                                    placeholder="Type fruit/orchard name and press Enter (e.g. Mango Orchards)..."
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAddFruitChip(fruitInputText)}
                                                                    disabled={!fruitInputText.trim()}
                                                                    className="bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all active:scale-95"
                                                                >
                                                                    + Add
                                                                </button>
                                                            </div>

                                                            {/* Suggested Fruit Chips */}
                                                            <div className="space-y-2 pt-1">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-headings">
                                                                        Suggested Fruits & Orchards (Click to Select):
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setShowMoreFruits(!showMoreFruits)}
                                                                        className="text-xs font-bold text-amber-600 hover:text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
                                                                    >
                                                                        {showMoreFruits ? 'Show Less' : `+ Others (${EXTRA_FRUITS.length} more)`}
                                                                    </button>
                                                                </div>

                                                                <div className="flex flex-wrap gap-2">
                                                                    {(showMoreFruits ? [...INITIAL_FRUITS, ...EXTRA_FRUITS] : INITIAL_FRUITS).map((chip, idx) => {
                                                                        const isSelected = selectedFruits.some(f => f.toLowerCase() === chip.toLowerCase());
                                                                        return (
                                                                            <button
                                                                                key={idx}
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    if (isSelected) handleRemoveFruitChip(chip);
                                                                                    else handleAddFruitChip(chip);
                                                                                }}
                                                                                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all border cursor-pointer active:scale-95 flex items-center gap-1.5 ${isSelected
                                                                                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm ring-2 ring-amber-500/20'
                                                                                    : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400 hover:text-amber-700 shadow-xs'
                                                                                    }`}
                                                                            >
                                                                                <FruitIcon name={chip} />
                                                                                <span>{chip}</span>
                                                                                {isSelected ? <span>✓</span> : <span className="text-slate-400 text-[10px]">+</span>}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>

                                                            {/* 📸 Step 2 Photo Upload Section */}
                                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs mt-4">
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <label className={labelCls}>📸 Crop & Orchard Field Photos ({farmGalleryList.filter(g => g.caption?.toLowerCase().includes('crop') || g.caption?.toLowerCase().includes('fruit') || g.caption?.toLowerCase().includes('harvest') || g.caption?.toLowerCase().includes('orchard')).length})</label>
                                                                        <p className="text-[11px] text-slate-400 font-medium">Upload photos of your crops, fruit orchards, and fresh harvest fields.</p>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setNewGalleryForm({ url: '', caption: 'Crop & Orchard Harvest' });
                                                                            setShowAddGalleryModal(true);
                                                                        }}
                                                                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold font-headings flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer active:scale-95"
                                                                    >
                                                                        <Plus size={13} /> Add Crop Photo
                                                                    </button>
                                                                </div>

                                                                {/* Step 2 Photos Grid */}
                                                                {(() => {
                                                                    const step2Photos = farmGalleryList.filter(g => g.caption?.toLowerCase().includes('crop') || g.caption?.toLowerCase().includes('fruit') || g.caption?.toLowerCase().includes('harvest') || g.caption?.toLowerCase().includes('orchard'));
                                                                    return step2Photos.length > 0 ? (
                                                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                                                                            {step2Photos.map((item, idx) => {
                                                                                const realIdx = farmGalleryList.findIndex(g => g.id === item.id);
                                                                                return (
                                                                                    <div key={item.id || idx} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-2xs relative group">
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => handleRemoveGalleryPhoto(realIdx >= 0 ? realIdx : idx)}
                                                                                            className="absolute top-1.5 right-1.5 bg-rose-600/90 hover:bg-rose-700 text-white p-1 rounded-lg z-20 transition-transform active:scale-95 cursor-pointer"
                                                                                            title="Remove photo"
                                                                                        >
                                                                                            <Trash2 size={12} />
                                                                                        </button>
                                                                                        <div className="h-20 overflow-hidden relative">
                                                                                            <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&q=80'; }} />
                                                                                        </div>
                                                                                        <div className="p-1.5 text-center bg-white">
                                                                                            <p className="text-[10px] font-bold text-slate-700 truncate">{item.caption || 'Crop Photo'}</p>
                                                                                        </div>
                                                                                    </div>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="py-3 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3">
                                                                            <p className="text-xs text-slate-400 font-medium">No crop or fruit orchard photos added yet. Click <span className="font-bold text-emerald-600">+ Add Crop Photo</span> to showcase your fields.</p>
                                                                        </div>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 3: Livestock & Poultry */}
                                    {farmFormStep === 3 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            <div className="bg-teal-50/70 p-4 rounded-2xl border border-teal-100 flex items-start gap-3">
                                                <div className="text-2xl">🐄</div>
                                                <div>
                                                    <h4 className="font-bold text-teal-900 text-sm font-headings">Step 3: Animals</h4>
                                                    <p className="text-xs text-teal-700 font-medium font-body mt-0.5">Select suggested animal chips below or type custom text and press <span className="font-extrabold text-teal-900">Enter</span> to add. Click <span className="font-extrabold">Skip Step</span> if none.</p>
                                                </div>
                                            </div>

                                            {/* Field: Livestock & Poultry */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <label className={labelCls}>🐄 Livestock & Poultry</label>

                                                {/* Selected Livestock Chips */}
                                                {(() => {
                                                    const selectedLivestock = newFarmForm.livestock ? newFarmForm.livestock.split(',').map(a => a.trim()).filter(Boolean) : [];
                                                    return (
                                                        <>
                                                            {selectedLivestock.length > 0 && (
                                                                <div className="flex flex-wrap gap-2 p-2.5 bg-teal-50/60 rounded-xl border border-teal-200">
                                                                    {selectedLivestock.map((animal, idx) => (
                                                                        <span key={idx} className="bg-teal-600 text-white border border-teal-700 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                                                                            🐄 {animal}
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRemoveLivestockChip(animal)}
                                                                                className="text-white hover:text-rose-200 font-black ml-0.5 text-xs cursor-pointer"
                                                                                title="Remove chip"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}

                                                            {/* Input Box */}
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="text"
                                                                    value={livestockInputText}
                                                                    onChange={(e) => setLivestockInputText(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter' || e.key === ',') {
                                                                            e.preventDefault();
                                                                            handleAddLivestockChip(livestockInputText);
                                                                        }
                                                                    }}
                                                                    className={inputCls.replace('pl-10', 'px-4')}
                                                                    placeholder="Type animal name and press Enter (e.g. Free-Range Poultry, Gir Cows)..."
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAddLivestockChip(livestockInputText)}
                                                                    disabled={!livestockInputText.trim()}
                                                                    className="bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 cursor-pointer transition-all active:scale-95"
                                                                >
                                                                    + Add
                                                                </button>
                                                            </div>

                                                            {/* Suggested Livestock Chips */}
                                                            <div className="space-y-2 pt-1">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-headings">
                                                                        Suggested Livestock & Poultry (Click to Select):
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setShowMoreLivestock(!showMoreLivestock)}
                                                                        className="text-xs font-bold text-teal-600 hover:text-teal-700 hover:underline flex items-center gap-1 cursor-pointer"
                                                                    >
                                                                        {showMoreLivestock ? 'Show Less' : `+ Others (${EXTRA_LIVESTOCK.length} more)`}
                                                                    </button>
                                                                </div>

                                                                <div className="flex flex-wrap gap-2">
                                                                    {(showMoreLivestock ? [...INITIAL_LIVESTOCK, ...EXTRA_LIVESTOCK] : INITIAL_LIVESTOCK).map((chip, idx) => {
                                                                        const isSelected = selectedLivestock.some(a => a.toLowerCase() === chip.toLowerCase());
                                                                        return (
                                                                            <button
                                                                                key={idx}
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    if (isSelected) handleRemoveLivestockChip(chip);
                                                                                    else handleAddLivestockChip(chip);
                                                                                }}
                                                                                className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all border cursor-pointer active:scale-95 flex items-center gap-1.5 ${isSelected
                                                                                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm ring-2 ring-teal-500/20'
                                                                                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 hover:text-teal-700 shadow-xs'
                                                                                    }`}
                                                                            >
                                                                                <span>{chip}</span>
                                                                                {isSelected ? <span>✓</span> : <span className="text-slate-400 text-[10px]">+</span>}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>

                                                            {/* 📸 Step 3 Photo Upload Section */}
                                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs mt-4">
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <label className={labelCls}>📸 Livestock & Farm Animal Photos ({farmGalleryList.filter(g => g.caption?.toLowerCase().includes('cow') || g.caption?.toLowerCase().includes('goat') || g.caption?.toLowerCase().includes('animal') || g.caption?.toLowerCase().includes('livestock') || g.caption?.toLowerCase().includes('poultry') || g.caption?.toLowerCase().includes('bee')).length})</label>
                                                                        <p className="text-[11px] text-slate-400 font-medium">Upload photos of your Gir cows, poultry, honeybee hives, and farm animals.</p>
                                                                    </div>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setNewGalleryForm({ url: '', caption: 'Livestock & Farm Animals' });
                                                                            setShowAddGalleryModal(true);
                                                                        }}
                                                                        className="bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold font-headings flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer active:scale-95"
                                                                    >
                                                                        <Plus size={13} /> Add Animal Photo
                                                                    </button>
                                                                </div>

                                                                {/* Step 3 Photos Grid */}
                                                                {(() => {
                                                                    const step3Photos = farmGalleryList.filter(g => g.caption?.toLowerCase().includes('cow') || g.caption?.toLowerCase().includes('goat') || g.caption?.toLowerCase().includes('animal') || g.caption?.toLowerCase().includes('livestock') || g.caption?.toLowerCase().includes('poultry') || g.caption?.toLowerCase().includes('bee'));
                                                                    return step3Photos.length > 0 ? (
                                                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                                                                            {step3Photos.map((item, idx) => {
                                                                                const realIdx = farmGalleryList.findIndex(g => g.id === item.id);
                                                                                return (
                                                                                    <div key={item.id || idx} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-2xs relative group">
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => handleRemoveGalleryPhoto(realIdx >= 0 ? realIdx : idx)}
                                                                                            className="absolute top-1.5 right-1.5 bg-rose-600/90 hover:bg-rose-700 text-white p-1 rounded-lg z-20 transition-transform active:scale-95 cursor-pointer"
                                                                                            title="Remove photo"
                                                                                        >
                                                                                            <Trash2 size={12} />
                                                                                        </button>
                                                                                        <div className="h-20 overflow-hidden relative">
                                                                                            <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=600&q=80'; }} />
                                                                                        </div>
                                                                                        <div className="p-1.5 text-center bg-white">
                                                                                            <p className="text-[10px] font-bold text-slate-700 truncate">{item.caption || 'Animal Photo'}</p>
                                                                                        </div>
                                                                                    </div>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="py-3 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3">
                                                                            <p className="text-xs text-slate-400 font-medium">No livestock or animal photos added yet. Click <span className="font-bold text-teal-600">+ Add Animal Photo</span> to showcase your farm animals.</p>
                                                                        </div>
                                                                    );
                                                                })()}
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 4: Agricultural Equipment */}
                                    {farmFormStep === 4 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 flex items-start gap-3">
                                                <div className="text-2xl">🚜</div>
                                                <div>
                                                    <h4 className="font-bold text-emerald-900 text-sm font-headings">Step 4: Agricultural Equipment</h4>
                                                    <p className="text-xs text-emerald-700 font-medium font-body mt-0.5">List the farming equipment available on your farm and let visitors know if they can use it to work on the farm. Click <span className="font-extrabold">Skip Step</span> if none.</p>
                                                </div>
                                            </div>

                                            <div className="space-y-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <div>
                                                    <label className={labelCls}>Will You Provide Equipment to Customers for Farm Work?</label>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setNewFarmForm(prev => ({ ...prev, providesEquipment: true }))}
                                                            className={`p-3 rounded-2xl border-2 text-left text-xs font-extrabold transition-all cursor-pointer ${newFarmForm.providesEquipment ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'}`}
                                                        >
                                                            ✅ Yes, Equipment Available for Visitors
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setNewFarmForm(prev => ({ ...prev, providesEquipment: false }))}
                                                            className={`p-3 rounded-2xl border-2 text-left text-xs font-extrabold transition-all cursor-pointer ${!newFarmForm.providesEquipment ? 'bg-slate-800 text-white border-slate-800 shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'}`}
                                                        >
                                                            No, Display / Owner Use Only
                                                        </button>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className={labelCls}>Agricultural Equipment List (comma-separated)</label>
                                                    <input
                                                        type="text"
                                                        value={newFarmForm.equipment || ''}
                                                        onChange={(e) => setNewFarmForm(prev => ({ ...prev, equipment: e.target.value }))}
                                                        className={inputCls.replace('pl-10', 'px-4')}
                                                        placeholder="E.g. Tractor, Hand Plow, Watering Cans, Hoe, Seed Drill, Harvesting Sickle"
                                                    />
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {['Tractor', 'Hand Plow', 'Watering Cans', 'Garden Hoe', 'Seed Drill', 'Wheelbarrow', 'Sprayer', 'Harvesting Basket'].map((chip) => {
                                                            const list = (newFarmForm.equipment || '').split(',').map(x => x.trim()).filter(Boolean);
                                                            const active = list.some(x => x.toLowerCase() === chip.toLowerCase());
                                                            return (
                                                                <button
                                                                    key={chip}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const next = active ? list.filter(x => x.toLowerCase() !== chip.toLowerCase()) : [...list, chip];
                                                                        setNewFarmForm(prev => ({ ...prev, equipment: next.join(', ') }));
                                                                    }}
                                                                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-400'}`}
                                                                >
                                                                    {chip} {active ? '✓' : '+'}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className={labelCls}>Equipment Usage Details & Guidance (Optional)</label>
                                                    <textarea
                                                        rows="3"
                                                        value={newFarmForm.equipmentNotes || ''}
                                                        onChange={(e) => setNewFarmForm(prev => ({ ...prev, equipmentNotes: e.target.value }))}
                                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 outline-none text-xs transition-all duration-200 bg-white resize-none font-body"
                                                        placeholder="E.g. Guided tractor sessions in mornings, free gloves and tools provided for harvesting..."
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 5: Stays */}
                                    {farmFormStep === 5 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            {/* Banner */}
                                            <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex items-start gap-3">
                                                    <div className="text-2xl">🛖</div>
                                                    <div>
                                                        <h4 className="font-bold text-amber-900 text-sm font-headings">Step 5: Stays</h4>
                                                        <p className="text-xs text-amber-700 font-medium font-body mt-0.5">Click <span className="font-extrabold">+ Add Stay</span> to add stay options with photo & price per night. Click <span className="font-extrabold">Skip Step</span> if day-visit only.</p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={handleOpenAddStayModal}
                                                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold font-headings flex items-center justify-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                                                >
                                                    <Plus size={14} /> Add Stay
                                                </button>
                                            </div>

                                            {/* Added Stays Cards List */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <div className="flex items-center justify-between">
                                                    <label className={labelCls}>🛖 Farm Stay Accommodations ({stayList.length})</label>
                                                    <button
                                                        type="button"
                                                        onClick={handleOpenAddStayModal}
                                                        className="text-xs font-bold text-amber-600 hover:text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
                                                    >
                                                        + Add Stay Option
                                                    </button>
                                                </div>

                                                {stayList.length > 0 ? (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                                                        {stayList.map((stay, idx) => (
                                                            <div key={stay.id || idx} className="bg-amber-50/40 border border-amber-200/80 rounded-2xl p-3.5 flex gap-3 relative group hover:shadow-md transition-all">
                                                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-amber-200 shrink-0 relative">
                                                                    <img
                                                                        src={stay.image || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80'}
                                                                        alt={stay.title}
                                                                        className="w-full h-full object-cover"
                                                                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80'; }}
                                                                    />
                                                                </div>
                                                                <div className="min-w-0 flex-1 space-y-1">
                                                                    <div className="flex items-start justify-between gap-1">
                                                                        <h5 className="font-extrabold text-slate-800 text-xs font-headings truncate">{stay.title}</h5>
                                                                        <div className="flex items-center gap-1 shrink-0">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleEditStay(idx)}
                                                                                className="text-slate-400 hover:text-amber-600 p-1 rounded-md transition-colors"
                                                                                title="Edit stay"
                                                                            >
                                                                                <Pencil size={12} />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleRemoveStay(idx)}
                                                                                className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors"
                                                                                title="Remove stay"
                                                                            >
                                                                                <Trash2 size={12} />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-amber-700 font-extrabold text-xs">{stay.price}</p>
                                                                    {stay.desc && <p className="text-[10px] text-slate-500 line-clamp-1 font-body">{stay.desc}</p>}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="py-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 space-y-2">
                                                        <p className="text-xs text-slate-500 font-medium">No stay options added yet.</p>
                                                        <button
                                                            type="button"
                                                            onClick={handleOpenAddStayModal}
                                                            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95 inline-flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <Plus size={14} /> Add Stay Accommodation
                                                        </button>
                                                    </div>
                                                )}

                                                {/* Suggested Quick Add Chips */}
                                                <div className="pt-3 space-y-2 border-t border-slate-100">
                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-headings">
                                                        Quick Add Stay Options (Click to Add):
                                                    </span>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {['Farmhouse Room', 'Rustic Mud Hut', 'Camping Tent', 'Treehouse Stay', 'Luxury Villa', 'Glamping Pod'].map((chip, idx) => (
                                                            <button
                                                                key={idx}
                                                                type="button"
                                                                onClick={() => {
                                                                    setNewStayForm({ name: chip, price: '1500', description: 'Comfortable ' + chip.toLowerCase() + ' experience', image: '' });
                                                                    setShowAddStayModal(true);
                                                                }}
                                                                className="px-3 py-1 rounded-full text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:border-amber-400 hover:text-amber-800 hover:bg-amber-50/50 transition-all cursor-pointer active:scale-95"
                                                            >
                                                                + {chip}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* 📸 Step 5 Stay Photo Upload Section */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <label className={labelCls}>📸 Accommodation & Stay Photos ({farmGalleryList.filter(g => g.caption?.toLowerCase().includes('stay') || g.caption?.toLowerCase().includes('hut') || g.caption?.toLowerCase().includes('tent') || g.caption?.toLowerCase().includes('room') || g.caption?.toLowerCase().includes('cottage') || g.caption?.toLowerCase().includes('villa')).length})</label>
                                                        <p className="text-[11px] text-slate-400 font-medium">Upload photos of guest rooms, mud huts, camping tents, and stay amenities.</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setNewGalleryForm({ url: '', caption: 'Farm Stay Accommodation' });
                                                            setShowAddGalleryModal(true);
                                                        }}
                                                        className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold font-headings flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer active:scale-95"
                                                    >
                                                        <Plus size={13} /> Add Stay Photo
                                                    </button>
                                                </div>

                                                {/* Step 5 Photos Grid */}
                                                {(() => {
                                                    const step5Photos = farmGalleryList.filter(g => g.caption?.toLowerCase().includes('stay') || g.caption?.toLowerCase().includes('hut') || g.caption?.toLowerCase().includes('tent') || g.caption?.toLowerCase().includes('room') || g.caption?.toLowerCase().includes('cottage') || g.caption?.toLowerCase().includes('villa'));
                                                    return step5Photos.length > 0 ? (
                                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                                                            {step5Photos.map((item, idx) => {
                                                                const realIdx = farmGalleryList.findIndex(g => g.id === item.id);
                                                                return (
                                                                    <div key={item.id || idx} className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-2xs relative group">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleRemoveGalleryPhoto(realIdx >= 0 ? realIdx : idx)}
                                                                            className="absolute top-1.5 right-1.5 bg-rose-600/90 hover:bg-rose-700 text-white p-1 rounded-lg z-20 transition-transform active:scale-95 cursor-pointer"
                                                                            title="Remove photo"
                                                                        >
                                                                            <Trash2 size={12} />
                                                                        </button>
                                                                        <div className="h-20 overflow-hidden relative">
                                                                            <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=600&q=80'; }} />
                                                                        </div>
                                                                        <div className="p-1.5 text-center bg-white">
                                                                            <p className="text-[10px] font-bold text-slate-700 truncate">{item.caption || 'Stay Photo'}</p>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <div className="py-3 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3">
                                                            <p className="text-xs text-slate-400 font-medium">No accommodation photos added yet. Click <span className="font-bold text-amber-600">+ Add Stay Photo</span> to show guest stays.</p>
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 6: Products */}
                                    {farmFormStep === 6 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            {/* Step 5 Banner */}
                                            <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex items-start gap-3">
                                                    <div className="text-2xl">🧺</div>
                                                    <div>
                                                        <h4 className="font-bold text-purple-900 text-sm font-headings">Step 6: Products</h4>
                                                        <p className="text-xs text-purple-700 font-medium font-body mt-0.5">Click <span className="font-extrabold">+ Add Product</span> to list products for sale, or click <span className="font-extrabold">Next Step →</span> to review your listing.</p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setNewFarmProductForm({ name: '', price: '', unit: 'kg', customUnit: '', image: '' });
                                                        setShowAddFarmProductModal(true);
                                                    }}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold font-headings flex items-center justify-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                                                >
                                                    <Plus size={14} /> Add Product
                                                </button>
                                            </div>

                                            {/* Added Products Section */}
                                            <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                                                <div className="flex items-center justify-between">
                                                    <label className={labelCls}>🧺 Direct Farm Products Added ({farmProductList.length})</label>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setNewFarmProductForm({ name: '', price: '', unit: 'kg', customUnit: '', image: '' });
                                                            setShowAddFarmProductModal(true);
                                                        }}
                                                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                                                    >
                                                        + Add Another Product
                                                    </button>
                                                </div>

                                                {farmProductList.length === 0 ? (
                                                    <div className="py-8 text-center bg-slate-50/60 border-2 border-dashed border-purple-200/80 rounded-2xl p-6">
                                                        <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center mx-auto mb-2.5 font-bold text-xl">
                                                            🧺
                                                        </div>
                                                        <h5 className="font-bold text-slate-800 text-xs font-headings">No Farm Products Added Yet</h5>
                                                        <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto mt-1 mb-4 font-body">Add your freshly harvested farm products so visitors can purchase direct from your farm, or click Next Step to skip.</p>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setNewFarmProductForm({ name: '', price: '', unit: 'kg', customUnit: '', image: '' });
                                                                setShowAddFarmProductModal(true);
                                                            }}
                                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold font-headings inline-flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                                                        >
                                                            <Plus size={14} /> Add Product Now
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                                        {farmProductList.map((product, idx) => (
                                                            <div key={product.id || idx} className="bg-white border border-slate-200/90 p-3.5 rounded-2xl shadow-xs flex flex-col justify-between group hover:shadow-md transition-all relative">
                                                                <div className="absolute top-2 right-2 flex items-center gap-1 z-20">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleEditModalProduct(idx)}
                                                                        className="p-1 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                                                        title="Edit Product"
                                                                    >
                                                                        <Pencil size={13} />
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleRemoveModalProduct(idx)}
                                                                        className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                                                        title="Remove Product"
                                                                    >
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </div>
                                                                <div className="relative h-24 bg-slate-50 rounded-xl overflow-hidden mb-2.5 flex items-center justify-center p-1.5 border border-slate-100">
                                                                    <img
                                                                        src={product.image || 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80'}
                                                                        alt={product.name}
                                                                        className="max-h-full object-contain group-hover:scale-105 transition-transform"
                                                                    />
                                                                </div>
                                                                <div className="space-y-1 text-left">
                                                                    <h4 className="font-bold text-slate-800 text-xs font-headings line-clamp-1">{product.name}</h4>
                                                                    <div>
                                                                        <span className="font-extrabold text-emerald-700 text-xs font-sans">
                                                                            ₦{product.price} <span className="text-[10px] text-slate-400 font-normal">/{product.unit}</span>
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* STEP 7: Review */}
                                    {farmFormStep === 7 && (
                                        <div className="space-y-6 animate-fade-in text-left max-w-3xl mx-auto py-2">
                                            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100 flex items-start gap-3">
                                                <div className="text-2xl">📋</div>
                                                <div>
                                                    <h4 className="font-bold text-emerald-900 text-sm font-headings">Step 7: Review</h4>
                                                    <p className="text-xs text-emerald-700 font-medium font-body mt-0.5">Please review all your farm information below. Click <span className="font-extrabold">{editingFarmId ? 'Update Farm' : 'List Farm'}</span> to publish.</p>
                                                </div>
                                            </div>

                                            {/* 📋 Complete All Steps Summary Preview Card */}
                                            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 sm:p-7 rounded-3xl shadow-xl space-y-5">
                                                <div className="flex items-center justify-between border-b border-slate-700/80 pb-3.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="text-2xl">📋</span>
                                                        <div>
                                                            <h4 className="font-extrabold text-base font-headings text-emerald-400">Complete Listing Summary</h4>
                                                            <p className="text-xs text-slate-400 font-body">Final verification before publishing</p>
                                                        </div>
                                                    </div>
                                                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
                                                        Ready to Submit
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                                    {/* Step 1 Preview */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">📍 Step 1: Basic Info</span>
                                                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${newFarmForm.isOpen !== false ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                                                                {newFarmForm.isOpen !== false ? '● Open' : '● Closed'}
                                                            </span>
                                                        </div>
                                                        <p className="font-extrabold text-sm text-white truncate">{newFarmForm.farmName || 'Unnamed Farm'}</p>
                                                        {newFarmForm.location && (
                                                            <p className="text-slate-400 truncate">📌 {newFarmForm.location}</p>
                                                        )}
                                                        <p className="text-slate-400">Ticket Fee: <span className="text-emerald-400 font-bold">{newFarmForm.costType === 'free' || newFarmForm.costPerPerson === '0' ? 'Free Entry (₦0)' : `₦${newFarmForm.costPerPerson} per visitor`}</span></p>
                                                        <p className="text-slate-400">Gallery: <span className="text-emerald-400 font-bold">{farmGalleryList.length} Photos Added</span></p>
                                                        {newFarmForm.acres && (
                                                            <p className="text-slate-400">📐 Size: <span className="text-emerald-300 font-bold">{newFarmForm.acres}</span></p>
                                                        )}
                                                        {newFarmForm.currentCrop && (
                                                            <p className="text-slate-400">🌱 Current Crop: <span className="text-emerald-300 font-bold">{newFarmForm.currentCrop}{newFarmForm.currentCropDate ? ` (${newFarmForm.currentCropDate})` : ''}</span></p>
                                                        )}
                                                        {newFarmForm.visitDays && (
                                                            <p className="text-slate-400">📅 Days: <span className="text-teal-300 font-bold">{newFarmForm.visitDays}</span></p>
                                                        )}
                                                        <p className="text-slate-400">🕐 Timings: <span className="text-teal-300 font-bold">{newFarmForm.visitTimings || `${newFarmForm.openingTime || '08:00'} – ${newFarmForm.closingTime || '17:00'}`}</span></p>
                                                        {newFarmForm.description && (
                                                            <p className="text-slate-400 italic line-clamp-2 text-[11px] pt-1">"{newFarmForm.description}"</p>
                                                        )}
                                                    </div>

                                                    {/* Security & Activities Summary */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                                                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">🛡️ Security & ✨ Activities</span>
                                                        <div>
                                                            <p className="text-slate-400 text-[11px]">Security:</p>
                                                            {newFarmForm.securityAvailable ? (
                                                                <p className="text-emerald-300 font-bold">
                                                                    Available{Array.isArray(newFarmForm.securityTypes) && newFarmForm.securityTypes.length > 0 ? ` — ${newFarmForm.securityTypes.join(', ')}` : ''}
                                                                    {newFarmForm.securityDetails ? ` (${newFarmForm.securityDetails})` : ''}
                                                                </p>
                                                            ) : (
                                                                <p className="text-slate-400">Not specified / Not available</p>
                                                            )}
                                                        </div>
                                                        <div className="pt-1 border-t border-slate-700">
                                                            <p className="text-slate-400 text-[11px] mb-1">Activities Provided:</p>
                                                            {Array.isArray(newFarmForm.activities) && newFarmForm.activities.length > 0 ? (
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {newFarmForm.activities.map((act, idx) => (
                                                                        <span key={idx} className="rounded-full bg-teal-500/20 border border-teal-500/30 px-2.5 py-0.5 text-[10px] font-bold text-teal-200">{act}</span>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <p className="text-slate-400">{newFarmForm.amenities || 'None added'}</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Step 2 Preview */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                                                        <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">🌾 Step 2: Produce & Fruits</span>
                                                        <p className="text-slate-300 line-clamp-2"><strong className="text-slate-400">Crops:</strong> {newFarmForm.crops || 'None added'}</p>
                                                        <p className="text-slate-300 line-clamp-2"><strong className="text-slate-400">Fruits:</strong> {newFarmForm.fruits || 'None added'}</p>
                                                        <p className="text-emerald-400 font-bold text-[11px]">📸 Crop Photos: {farmGalleryList.filter(g => g.caption?.toLowerCase().includes('crop') || g.caption?.toLowerCase().includes('fruit') || g.caption?.toLowerCase().includes('harvest') || g.caption?.toLowerCase().includes('orchard')).length} Added</p>
                                                    </div>

                                                    {/* Step 3 Preview */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                                                        <span className="text-[10px] font-black text-teal-400 uppercase tracking-wider">🐄 Step 3: Animals</span>
                                                        <p className="text-slate-300 line-clamp-3">{newFarmForm.livestock || 'None added'}</p>
                                                    </div>

                                                    {/* Step 4 Preview (Kids Section) */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                                                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">🚜 Step 4: Agri Equipment</span>
                                                        <p className="text-slate-300 line-clamp-2">
                                                            {newFarmForm.equipment || 'None added'}
                                                            {newFarmForm.providesEquipment ? ' (Available for visitors)' : ''}
                                                        </p>
                                                        <p className="text-rose-300 font-bold text-[11px]">📸 Kids Play Photos: {farmGalleryList.filter(g => g.caption?.toLowerCase().includes('kid') || g.caption?.toLowerCase().includes('play') || g.caption?.toLowerCase().includes('child') || g.caption?.toLowerCase().includes('swing') || g.caption?.toLowerCase().includes('toy') || g.caption?.toLowerCase().includes('petting')).length} Added</p>
                                                    </div>

                                                    {/* Step 5 Preview */}
                                                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2 md:col-span-2">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[10px] font-black text-purple-400 uppercase tracking-wider">🛖 Step 5: Stay Accommodations</span>
                                                            <span className="font-extrabold text-white text-xs">{stayList.length} Stay{stayList.length !== 1 ? 's' : ''} Added</span>
                                                        </div>
                                                        {stayList.length > 0 ? (
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                                                {stayList.map((stay, idx) => (
                                                                    <div key={stay.id || idx} className="flex items-center gap-3 rounded-xl border border-slate-600/80 bg-slate-900/60 p-2.5">
                                                                        {stay.image && <img src={stay.image} alt={stay.title || stay.name} className="size-12 shrink-0 rounded-lg object-cover" />}
                                                                        <div className="min-w-0 flex-1">
                                                                            <p className="truncate font-extrabold text-white text-xs">{stay.title || stay.name}</p>
                                                                            <p className="text-[10px] text-amber-300 font-bold">
                                                                                {stay.rawPrice > 0 ? `₦${stay.rawPrice} / night` : (stay.price || 'Free')} · {stay.roomQuantity || '1 Room'} · {stay.roomCapacity || '2 Persons'}
                                                                            </p>
                                                                            <p className="text-[10px] text-slate-400">
                                                                                {Array.isArray(stay.images) && stay.images.length > 0 ? `${stay.images.length} photo${stay.images.length !== 1 ? 's' : ''}` : '1 photo'} · {stay.providesLocalFood ? 'Food Included' : 'No Food'}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="text-slate-400">{newFarmForm.accommodations || 'No stays added'}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Step 5 Direct Products Summary */}
                                                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[10px] font-black text-purple-400 uppercase tracking-wider">🧺 Step 6: Products</span>
                                                        <span className="font-extrabold text-white text-xs">{farmProductList.length} Products Added</span>
                                                    </div>
                                                    {farmProductList.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 pt-1">
                                                            {farmProductList.map((prod, i) => (
                                                                <span key={i} className="bg-slate-700/80 border border-slate-600 text-slate-200 px-3 py-1 rounded-full text-[11px] font-bold">
                                                                    {prod.name} (₦{prod.price}/{prod.unit})
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Inline Error Banner on Review / Wizard */}
                                    {farmSaveError && (
                                        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-rose-800">
                                            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-extrabold text-rose-900">Could not save farm</p>
                                                <p className="mt-0.5 text-xs font-medium text-rose-700 leading-relaxed">{farmSaveError}</p>
                                            </div>
                                            {setFarmSaveError && (
                                                <button
                                                    type="button"
                                                    onClick={() => setFarmSaveError('')}
                                                    className="shrink-0 rounded-lg p-1 text-rose-500 hover:bg-rose-100 hover:text-rose-700 cursor-pointer"
                                                    aria-label="Dismiss error"
                                                >
                                                    <X size={15} />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    {/* Wizard Control Buttons */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                        <div>
                                            <button
                                                type="button"
                                                onClick={handleCancelFarmForm}
                                                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold transition-all text-xs cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {farmFormStep > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setFarmFormStep(prev => prev - 1)}
                                                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold transition-all text-xs flex items-center gap-1 cursor-pointer"
                                                >
                                                    ← Previous
                                                </button>
                                            )}

                                            {farmFormStep > 1 && farmFormStep < 7 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (farmFormStep === 2) setNewFarmForm(prev => ({ ...prev, crops: '', fruits: '' }));
                                                        if (farmFormStep === 3) setNewFarmForm(prev => ({ ...prev, livestock: '' }));
                                                        if (farmFormStep === 4) setNewFarmForm(prev => ({ ...prev, equipment: '', providesEquipment: false, equipmentNotes: '' }));
                                                        if (farmFormStep === 5) setNewFarmForm(prev => ({ ...prev, accommodations: '' }));
                                                        if (farmFormStep === 6) {
                                                            setFarmProductList([]);
                                                            setNewFarmForm(prev => ({ ...prev, farmProducts: [] }));
                                                        }
                                                        setFarmFormStep(prev => prev + 1);
                                                    }}
                                                    className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-extrabold transition-all text-xs cursor-pointer"
                                                >
                                                    Skip Step
                                                </button>
                                            )}

                                            {farmFormStep < 7 ? (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setFarmFormStep(prev => prev + 1);
                                                    }}
                                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md active:scale-95 text-xs flex items-center gap-1 cursor-pointer font-headings"
                                                >
                                                    Next Step →
                                                </button>
                                            ) : (
                                                <button
                                                    id="save-farm-submit-btn"
                                                    type="button"
                                                    onClick={handleSaveFarmForm}
                                                    disabled={isSubmittingFarm}
                                                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md active:scale-95 text-xs flex items-center gap-1.5 cursor-pointer font-headings"
                                                >
                                                    {isSubmittingFarm
                                                        ? (editingFarmId ? 'Updating...' : 'Listing...')
                                                        : (editingFarmId ? 'Update Farm' : 'List Farm')}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                </form>
                            )}

                            {/* Farms List & Incoming Bookings */}
                            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

                                {/* My Listed Farms */}
                                <div className="xl:col-span-7 space-y-6">
                                    <h3 className="text-base font-extrabold text-slate-800 font-headings pl-1">My Listed Farms</h3>
                                    {vendorFarms.length === 0 ? (
                                        <div className="py-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50 text-center">
                                            <Compass size={40} className="mx-auto text-slate-350 mb-3" />
                                            <p className="text-slate-500 text-sm font-bold">No farms listed yet</p>
                                            <p className="text-xs text-slate-400 mt-1 mb-4 leading-relaxed font-body">List your first local farm to allow customers to book visits.</p>
                                            <button
                                                onClick={() => setShowAddFarmForm(true)}
                                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md active:scale-95"
                                            >
                                                Add Farm Now
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {vendorFarms.map(farm => (
                                                <div key={farm.id} className="bg-white/70 border border-white/60 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group min-h-[220px]">
                                                    {deletingFarmId === farm.id ? (
                                                        <div className="p-5 bg-rose-50/90 border border-rose-200 rounded-3xl flex flex-col justify-between flex-1 animate-fade-in text-left">
                                                            <div>
                                                                <div className="flex items-center gap-2 text-rose-600 mb-1.5">
                                                                    <Trash2 size={18} />
                                                                    <h4 className="font-bold text-sm font-headings">Delete Farm?</h4>
                                                                </div>
                                                                <p className="text-xs text-rose-700 font-medium font-body leading-relaxed">
                                                                    Are you sure you want to delete <span className="font-bold text-rose-900">{farm.farmName}</span>? This action cannot be undone.
                                                                </p>
                                                            </div>
                                                            <div className="flex items-center gap-2 pt-4">
                                                                <button
                                                                    onClick={() => handleDeleteFarm(farm.id)}
                                                                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 font-headings"
                                                                >
                                                                    Yes, Delete
                                                                </button>
                                                                <button
                                                                    onClick={() => setDeletingFarmId(null)}
                                                                    className="flex-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 py-2 px-3 rounded-xl text-xs font-bold transition-all active:scale-95 font-headings"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="relative h-36 bg-slate-50">
                                                                <img src={farm.image} alt={farm.farmName} className="w-full h-full object-cover group-hover:scale-103 transition-transform" />
                                                                
                                                                {/* Publishing / Subscription Status Badge */}
                                                                <div className="absolute top-2 left-2 z-10">
                                                                    {(farm.isPublished || farm.vendorSubscriptionActive || isSubscribed) ? (
                                                                        <span className="bg-emerald-600/95 backdrop-blur-md text-white px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm font-headings">
                                                                            <CheckCircle size={10} /> Live to Customers
                                                                        </span>
                                                                    ) : (
                                                                        <span className="bg-amber-600/95 backdrop-blur-md text-white px-2.5 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm font-headings">
                                                                            <Lock size={10} /> Hidden (No Plan)
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                                                                    <button
                                                                        onClick={() => handleEditFarmClick(farm)}
                                                                        className="bg-white/95 text-emerald-600 hover:bg-emerald-50 p-2 rounded-xl transition-colors shadow-md border border-slate-100"
                                                                        title="Edit Farm Details"
                                                                    >
                                                                        <Pencil size={13} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setDeletingFarmId(farm.id)}
                                                                        className="bg-white/95 text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors shadow-md border border-slate-100"
                                                                        title="Delete Farm"
                                                                    >
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <div className="p-4 flex flex-col flex-1 space-y-2">
                                                                <div>
                                                                    <h4 className="font-bold text-slate-800 text-sm font-headings truncate">{farm.farmName || farm.name || 'Local Farm'}</h4>
                                                                    <p className="text-[10px] text-slate-450 font-semibold flex items-center gap-1 font-body mt-0.5"><MapPin size={11} className="text-emerald-600" />{farm.location}</p>
                                                                </div>
                                                                <p className="text-[11px] text-slate-500 line-clamp-2 italic font-body">"{farm.description}"</p>
                                                                {/* Quick 1-click Open / Closed toggle (persisted in DB) */}
                                                                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-2.5 py-2">
                                                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Farm Status</span>
                                                                    <button
                                                                        type="button"
                                                                        role="switch"
                                                                        aria-checked={farm.isOpen !== false}
                                                                        onClick={async () => {
                                                                            const nextOpen = farm.isOpen === false;
                                                                            try {
                                                                                await api.saveFarm({ id: farm.id, isOpen: nextOpen });
                                                                                if (typeof window !== 'undefined') {
                                                                                    window.dispatchEvent(new CustomEvent('farm:status-updated', { detail: { id: farm.id, isOpen: nextOpen } }));
                                                                                }
                                                                                if (handleEditFarmClick) {
                                                                                    // Refresh local card state smoothly without leaving the list
                                                                                    farm.isOpen = nextOpen;
                                                                                    setDeletingFarmId((prev) => prev === '__refresh__' ? null : prev);
                                                                                }
                                                                                setStatusToggleMap((prev) => ({ ...prev, [farm.id]: nextOpen }));
                                                                            } catch (err) {
                                                                                console.error('Failed to toggle farm status:', err);
                                                                            }
                                                                        }}
                                                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold transition cursor-pointer border ${
                                                                            ((statusToggleMap[farm.id] !== undefined) ? statusToggleMap[farm.id] : farm.isOpen !== false)
                                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                                : 'bg-rose-50 text-rose-700 border-rose-200'
                                                                        }`}
                                                                    >
                                                                        <span className={`size-1.5 rounded-full ${((statusToggleMap[farm.id] !== undefined) ? statusToggleMap[farm.id] : farm.isOpen !== false) ? 'bg-white' : 'bg-rose-500'}`} />
                                                                        <span>{((statusToggleMap[farm.id] !== undefined) ? statusToggleMap[farm.id] : farm.isOpen !== false) ? 'Open' : 'Closed'}</span>
                                                                    </button>
                                                                </div>
                                                                <div className="border-t border-slate-100/60 pt-2.5 mt-auto flex justify-between items-center text-[10px]">
                                                                    <span className="text-slate-400 font-bold uppercase tracking-wider font-headings font-mono">TICKET TYPE</span>
                                                                    {(!farm.costPerPerson || Number(farm.costPerPerson) === 0) ? (
                                                                        <span className="font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">FREE OF COST</span>
                                                                    ) : (
                                                                        <span className="font-black text-slate-800 text-xs">₦{farm.costPerPerson} / guest</span>
                                                                    )}
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const slug = farm.farmName
                                                                            ? farm.farmName.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                                                                            : farm.id;
                                                                        navigate(`/farm/${slug}`);
                                                                    }}
                                                                    className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[11px] py-1.5 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1 font-headings border border-emerald-200/60 mt-1"
                                                                >
                                                                    <Compass size={12} /> Explore Farm Page
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Incoming Bookings */}
                                <div className="xl:col-span-5 space-y-6">
                                    <h3 className="text-base font-extrabold text-slate-800 font-headings pl-1">Incoming Farm Visits</h3>
                                    <div className="bg-white/70 border border-white/60 p-5 rounded-3xl shadow-xl shadow-emerald-950/[0.02]">
                                        {incomingFarmBookings.length === 0 ? (
                                            <div className="py-12 text-center">
                                                <Calendar size={36} className="mx-auto text-slate-350 mb-3" />
                                                <p className="text-slate-550 font-bold text-xs">No scheduled visits</p>
                                                <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] mx-auto leading-relaxed font-body">As soon as customers book slot dates, their visit schedules will appear here.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                                                {incomingFarmBookings.map(booking => {
                                                    const rawDate = booking.date || booking.visitDate;
                                                    const parsedDate = rawDate ? new Date(rawDate) : null;
                                                    const formattedDate = (parsedDate && !isNaN(parsedDate.getTime()))
                                                        ? parsedDate.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
                                                        : (rawDate || 'Upcoming Visit');
                                                    const guestCount = booking.visitorsCount || booking.guests || 1;
                                                    const farmTitle = booking.farmName || booking.farm_name || 'Local Farm';
                                                    const custName = booking.customerName || booking.userName || 'Customer';
                                                    const custEmail = booking.customerEmail || booking.userEmail || '';
                                                    const custPhone = booking.customerPhone || booking.userPhone || booking.phone || '';

                                                    return (
                                                        <div key={booking.id || booking.bookingId} role="button" tabIndex={0} onClick={() => setSelectedBookingModal(booking)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedBookingModal(booking); } }} className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3 shadow-xs hover:shadow-md hover:border-emerald-300 cursor-pointer transition-all duration-300">
                                                            {/* Customer Header */}
                                                            <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-2.5">
                                                                <div className="min-w-0 text-left">
                                                                    <h4 className="font-extrabold text-slate-800 text-xs truncate font-headings">{custName}</h4>
                                                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                                                                        {custEmail && (
                                                                            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-body">
                                                                                <Mail size={11} className="text-emerald-600 shrink-0" />
                                                                                <span className="truncate max-w-[140px]">{custEmail}</span>
                                                                            </span>
                                                                        )}
                                                                        {custPhone && (
                                                                            <span className="text-[10px] text-slate-600 font-bold flex items-center gap-1 font-mono">
                                                                                <Phone size={10} className="text-emerald-600 shrink-0" />
                                                                                <span>{custPhone}</span>
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {booking.status === 'rejected' ? (
                                                                    <span className="bg-rose-50 text-rose-800 border border-rose-150 px-2 py-0.5 rounded-full text-[8px] font-black uppercase flex items-center gap-0.5 flex-shrink-0">
                                                                        <X size={9} /> declined
                                                                    </span>
                                                                ) : booking.status !== 'confirmed' ? (
                                                                    <span className="bg-amber-50 text-amber-800 border border-amber-150 px-2 py-0.5 rounded-full text-[8px] font-black uppercase flex items-center gap-0.5 flex-shrink-0 animate-pulse">
                                                                        <Clock size={9} /> pending
                                                                    </span>
                                                                ) : null}
                                                            </div>

                                                            {/* Visit Details Grid */}
                                                            <div className="grid grid-cols-2 gap-2 text-xs text-left">
                                                                <div className="bg-slate-50/80 p-2 rounded-xl border border-slate-150">
                                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-headings flex items-center gap-1">
                                                                        <Calendar size={10} className="text-emerald-600" /> Visit Date
                                                                    </span>
                                                                    <span className="font-extrabold text-slate-800 text-[11px] block mt-0.5">{formattedDate}</span>
                                                                </div>

                                                                <div className="bg-slate-50/80 p-2 rounded-xl border border-slate-150">
                                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-headings flex items-center gap-1">
                                                                        <Users size={10} className="text-emerald-600" /> Members / Guests
                                                                    </span>
                                                                    <span className="font-extrabold text-emerald-800 text-[11px] block mt-0.5">{guestCount} Member{guestCount !== 1 ? 's' : ''}</span>
                                                                </div>

                                                                <div className="bg-amber-50/60 p-2 rounded-xl border border-amber-150 col-span-2">
                                                                    <span className="text-[9px] font-bold text-amber-900 uppercase tracking-wider block font-headings flex items-center gap-1">
                                                                        <Tent size={10} className="text-amber-600" /> Stay Option Selected
                                                                    </span>
                                                                    <span className="font-bold text-slate-700 text-[11px] block mt-0.5">
                                                                        {booking.includeStay || booking.accommodationTitle
                                                                            ? `🛖 ${booking.accommodationTitle || 'Stay Reserved'} (${booking.roomsBooked || 1} Room${(booking.roomsBooked || 1) !== 1 ? 's' : ''})`
                                                                            : '🚫 Day Visit Only (No Overnight Stay)'}
                                                                    </span>
                                                                </div>

                                                                <div className="bg-emerald-50/50 p-2 rounded-xl border border-emerald-150 col-span-2 flex items-center justify-between">
                                                                    <div>
                                                                        <span className="text-[9px] font-bold text-emerald-800 uppercase block font-headings">Payment Method</span>
                                                                        <span className="text-[10px] text-emerald-700 font-medium">{booking.paymentMethod || 'Paystack Online'}</span>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <span className="text-[9px] font-bold text-slate-400 uppercase block font-headings">Total Amount</span>
                                                                        <span className="font-black text-emerald-700 text-xs font-sans">₦{Number(booking.totalAmount || booking.totalPrice || 0).toFixed(2)}</span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Farm Title & Action Buttons */}
                                                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-left gap-2">
                                                                <div className="text-[9px] text-slate-500 font-extrabold tracking-wide uppercase truncate">
                                                                    Farm: <span className="text-slate-800">{farmTitle}</span>
                                                                </div>
                                                                {custPhone && (
                                                                    <div className="flex items-center gap-1 shrink-0">
                                                                        <a
                                                                            href={`tel:${custPhone}`}
                                                                            className="px-2 py-0.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[9px] border border-emerald-200 transition-all cursor-pointer font-headings"
                                                                            title="Call Guest"
                                                                        >
                                                                            Call
                                                                        </a>
                                                                        <a
                                                                            href={`https://wa.me/${custPhone.replace(/[^0-9]/g, '')}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="px-2 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] transition-all cursor-pointer font-headings"
                                                                            title="WhatsApp Guest"
                                                                        >
                                                                            WhatsApp
                                                                        </a>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Accept / Decline Action Buttons for Owner */}
                                                            {(!booking.status || booking.status === 'pending') && (
                                                                <div className="flex gap-2 pt-2 border-t border-slate-100/30">
                                                                    <button
                                                                        onClick={() => handleAcceptBooking(booking.id)}
                                                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase tracking-wider py-1.5 rounded-xl transition-all shadow-sm active:scale-95 text-center"
                                                                    >
                                                                        Accept
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDeclineBooking(booking.id)}
                                                                        className="flex-1 bg-slate-200 hover:bg-slate-350 text-slate-705 font-bold text-[10px] uppercase tracking-wider py-1.5 rounded-xl transition-all active:scale-95 text-center"
                                                                    >
                                                                        Decline
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>

                        </div>
                    )}
            {selectedBookingModal && (() => {
                const b = selectedBookingModal;
                const rawDate = b.date || b.visitDate;
                const parsedDate = rawDate ? new Date(rawDate) : null;
                const formattedDate = (parsedDate && !isNaN(parsedDate.getTime()))
                    ? parsedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                    : (rawDate || 'Upcoming Visit');
                const guestCount = b.visitorsCount || b.guests || 1;
                const custName = b.customerName || b.userName || b.visitorName || 'Customer';
                const custEmail = b.customerEmail || b.userEmail || b.email || '';
                const custPhone = b.customerPhone || b.userPhone || b.phone || '';
                const totalAmt = Number(b.totalAmount ?? b.amount ?? 0);
                return (
                    <div
                        className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
                        onClick={() => setSelectedBookingModal(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl space-y-4 text-left max-h-[90vh] overflow-y-auto scrollbar-hide"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                <div className="min-w-0">
                                    <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600">Booking Details</p>
                                    <h3 className="text-lg font-extrabold text-slate-900 font-headings truncate">{b.farmName || b.farm_name || 'Local Farm'}</h3>
                                    <p className="text-[11px] font-mono text-slate-400">Ref: {b.id || b.bookingId}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedBookingModal(null)}
                                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                                    aria-label="Close booking details"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">Customer Details</p>
                                <div className="flex items-center gap-3">
                                    {(b.customerImage || b.customerPhotoUrl) ? (
                                        <img src={b.customerImage || b.customerPhotoUrl} alt={custName} className="size-12 shrink-0 rounded-full object-cover border border-slate-200" />
                                    ) : (
                                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800 font-display text-sm font-extrabold">
                                            {String(custName || 'CU').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || 'CU'}
                                        </span>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="font-extrabold text-slate-900 text-sm truncate">{custName}</p>
                                        {custEmail && <a href={`mailto:${custEmail}`} className="block text-xs font-bold text-emerald-700 hover:underline truncate">{custEmail}</a>}
                                    </div>
                                </div>
                                <div className="grid gap-1.5 border-t border-slate-200/80 pt-2.5 text-xs">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-slate-500">Phone</span>
                                        {custPhone ? (
                                            <a href={`tel:${custPhone}`} className="font-bold text-emerald-700 hover:underline font-mono">{custPhone}</a>
                                        ) : (
                                            <span className="font-semibold text-slate-400">Not provided</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 text-xs">
                                <div className="rounded-xl border border-slate-150 bg-slate-50 p-3">
                                    <p className="text-[10px] font-bold uppercase text-slate-400">Visit Date</p>
                                    <p className="mt-0.5 font-extrabold text-slate-800">{formattedDate}</p>
                                </div>
                                <div className="rounded-xl border border-slate-150 bg-slate-50 p-3">
                                    <p className="text-[10px] font-bold uppercase text-slate-400">Members / Guests</p>
                                    <p className="mt-0.5 font-extrabold text-emerald-800">{guestCount} Member{guestCount !== 1 ? 's' : ''}</p>
                                </div>
                                <div className="rounded-xl border border-slate-150 bg-amber-50/70 p-3 col-span-2">
                                    <p className="text-[10px] font-bold uppercase text-amber-800">Stay Option</p>
                                    <p className="mt-0.5 font-bold text-slate-800">
                                        {b.includeStay || b.accommodationTitle ? (b.accommodationTitle || 'Overnight Stay Selected') : 'Day Visit Only (No Overnight Stay)'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-150 px-4 py-3 text-xs">
                                <div>
                                    <p className="text-[10px] font-black uppercase text-emerald-700">Payment & Status</p>
                                    <p className="font-bold text-slate-600 capitalize">{b.paymentMethod || (totalAmt > 0 ? 'Paid Online' : 'Free Entry')} · {b.status || 'confirmed'}</p>
                                </div>
                                <strong className="text-lg font-black text-emerald-900">{totalAmt > 0 ? `₹${totalAmt}` : 'Free'}</strong>
                            </div>

                            {b.notes && (
                                <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                                    <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Special Requests</p>
                                    <p className="text-slate-700 leading-relaxed">{b.notes}</p>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setSelectedBookingModal(null)}
                                className="w-full min-h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                );
            })()}
        </React.Fragment>
    );
}
