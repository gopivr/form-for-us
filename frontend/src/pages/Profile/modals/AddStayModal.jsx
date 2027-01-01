import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2, Plus } from 'lucide-react';
import ImageUploadField from '../../../components/common/ImageUploadField';

const INITIAL_ACCOMMODATIONS = [
    'Farmhouse Guest Rooms',
    'Traditional Clay Huts',
    'Camping Tents under Stars',
    'Hammocks Under Banyan Trees',
    'Treehouse Canopy Stay'
];

const EXTRA_ACCOMMODATIONS = [
    'Luxury Eco Cottage',
    'River Stream Glamping Pod',
    'Wooden Bamboo Cabins',
    'Solar Powered Villa',
    'Heritage Farm Suite'
];

export default function AddStayModal({
    showAddStayModal,
    setShowAddStayModal,
    editingStayIndex,
    setEditingStayIndex,
    newStayForm,
    setNewStayForm,
    handleSaveStay,
    isSubmitting = false,
    labelCls,
    inputCls
}) {
    const [manualTitleInput, setManualTitleInput] = useState('');
    const [showMoreAccommodations, setShowMoreAccommodations] = useState(false);
    const [activeMealTab, setActiveMealTab] = useState('breakfast');
    const [mealItemInput, setMealItemInput] = useState('');

    const MEAL_TABS = [
        { id: 'breakfast', label: 'Breakfast', icon: '🌅', defaultFrom: '07:30', defaultTo: '09:30' },
        { id: 'lunch', label: 'Lunch', icon: '☀️', defaultFrom: '12:30', defaultTo: '14:30' },
        { id: 'snacks', label: 'Snacks', icon: '🍵', defaultFrom: '16:30', defaultTo: '18:00' },
        { id: 'dinner', label: 'Dinner', icon: '🌙', defaultFrom: '19:30', defaultTo: '21:30' }
    ];

    const foodSchedule = newStayForm.localFoodSchedule || {};
    const activeMealData = foodSchedule[activeMealTab] || { from: '', to: '', items: [] };

    const updateMealSlot = (mealId, patch) => {
        setNewStayForm((prev) => {
            const current = prev.localFoodSchedule || {};
            const slot = current[mealId] || { from: '', to: '', items: [] };
            return {
                ...prev,
                localFoodSchedule: {
                    ...current,
                    [mealId]: { ...slot, ...patch }
                }
            };
        });
    };

    const handleAddMealItem = () => {
        const item = mealItemInput.trim();
        if (!item) return;
        const currentItems = Array.isArray(activeMealData.items) ? activeMealData.items : [];
        if (!currentItems.some((x) => x.toLowerCase() === item.toLowerCase())) {
            updateMealSlot(activeMealTab, { items: [...currentItems, item] });
        }
        setMealItemInput('');
    };

    if (!showAddStayModal) return null;

    const currentTitle = newStayForm.name || newStayForm.title || '';

    return createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4 text-left animate-scale-up max-h-[90vh] overflow-y-auto scrollbar-hide" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center font-bold text-base">
                            🛖
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-slate-900 font-headings">
                                {editingStayIndex !== null ? 'Edit Stay Accommodation' : 'Add Stay Accommodation'}
                            </h3>
                            <p className="text-[11px] text-slate-400 font-medium">Add stay options like rooms, mud huts, tents, or cottages</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => { setShowAddStayModal(false); setEditingStayIndex(null); }}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSaveStay} className="space-y-4 text-left">
                    {/* 1. Stay Title Section matching Crops/Produce UI Pattern from image */}
                    <div className="space-y-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 text-left">
                        {/* Header */}
                        <div className="flex items-center justify-between text-[11px] font-black uppercase text-slate-600 font-headings">
                            <span>🛖 STAY TITLE / ACCOMMODATION TYPE *</span>
                        </div>

                        {/* Selected Stay Title Tag Display */}
                        {currentTitle && (
                            <div className="flex flex-wrap gap-2">
                                <span className="bg-emerald-600 text-white px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-xs">
                                    🛖 {currentTitle}
                                    <button
                                        type="button"
                                        onClick={() => setNewStayForm(prev => ({ ...prev, name: '', title: '' }))}
                                        className="text-white hover:text-rose-200 font-black cursor-pointer text-sm leading-none"
                                        title="Clear title"
                                    >
                                        ×
                                    </button>
                                </span>
                            </div>
                        )}

                        {/* Manual Input Row with + Add Button */}
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={manualTitleInput}
                                onChange={(e) => setManualTitleInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (manualTitleInput.trim()) {
                                            setNewStayForm(prev => ({ ...prev, name: manualTitleInput.trim(), title: manualTitleInput.trim() }));
                                            setManualTitleInput('');
                                        }
                                    }
                                }}
                                placeholder="Type stay name and press Enter (e.g. Mud Huts, Camping Tents)..."
                                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500 font-medium font-body flex-1"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    if (manualTitleInput.trim()) {
                                        setNewStayForm(prev => ({ ...prev, name: manualTitleInput.trim(), title: manualTitleInput.trim() }));
                                        setManualTitleInput('');
                                    }
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer shadow-xs"
                            >
                                + Add
                            </button>
                        </div>

                        {/* 2. Suggested Chips Section */}
                        <div className="space-y-1.5 pt-1 border-t border-slate-200/60">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-headings">
                                    SUGGESTED STAY OPTIONS (CLICK TO SELECT):
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowMoreAccommodations(!showMoreAccommodations)}
                                    className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
                                >
                                    {showMoreAccommodations ? 'Show Less' : `+ Others (${EXTRA_ACCOMMODATIONS.length} more)`}
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {(showMoreAccommodations ? [...INITIAL_ACCOMMODATIONS, ...EXTRA_ACCOMMODATIONS] : INITIAL_ACCOMMODATIONS).map((chip, idx) => {
                                    const isSelected = currentTitle.toLowerCase().trim() === chip.toLowerCase().trim();
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => {
                                                if (isSelected) {
                                                    setNewStayForm(prev => ({ ...prev, name: '', title: '' }));
                                                } else {
                                                    setNewStayForm(prev => ({ ...prev, name: chip, title: chip }));
                                                }
                                            }}
                                            className={`px-3 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer active:scale-95 flex items-center gap-1 ${isSelected
                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-700'
                                                }`}
                                        >
                                            <span>{chip}</span>
                                            {isSelected ? <span>✓</span> : <span className="text-slate-400 text-[10px]">+</span>}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* 3. Quantity of Rooms & Room Capacity (Guests) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                        <div>
                            <label className={labelCls}>Quantity of Rooms *</label>
                            <input
                                type="text"
                                value={newStayForm.roomQuantity || '1 Room'}
                                onChange={(e) => setNewStayForm({ ...newStayForm, roomQuantity: e.target.value })}
                                placeholder="E.g. 2 Rooms or 5 Huts"
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500 font-bold"
                            />
                            <div className="flex flex-wrap gap-1 mt-1.5">
                                {['1 Room', '2 Rooms', '3 Rooms', '4 Rooms', '5 Rooms', '10 Rooms'].map(opt => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => setNewStayForm({ ...newStayForm, roomQuantity: opt })}
                                        className={`px-2 py-0.5 rounded text-[9px] font-extrabold border transition-all cursor-pointer ${
                                            (newStayForm.roomQuantity || '1 Room') === opt
                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
                                        }`}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>Room Capacity (Guests) *</label>
                            <input
                                type="text"
                                value={newStayForm.roomCapacity || '2 Persons'}
                                onChange={(e) => setNewStayForm({ ...newStayForm, roomCapacity: e.target.value })}
                                placeholder="E.g. 2 Persons or 4 Persons"
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500 font-bold"
                            />
                            <div className="flex flex-wrap gap-1 mt-1.5">
                                {['1 Person', '2 Persons', '3 Persons', '4 Persons', '5+ Persons'].map(cap => (
                                    <button
                                        key={cap}
                                        type="button"
                                        onClick={() => setNewStayForm({ ...newStayForm, roomCapacity: cap })}
                                        className={`px-2 py-0.5 rounded text-[9px] font-extrabold border transition-all cursor-pointer ${
                                            (newStayForm.roomCapacity || '2 Persons') === cap
                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
                                        }`}
                                    >
                                        {cap}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 4. Stay / Accommodation Price */}
                    <div>
                        <label className={labelCls}>Stay Price per Night (₦) <span className="text-slate-400 font-normal text-[11px]">(Leave blank if free)</span></label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm pointer-events-none">₦</span>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={newStayForm.price}
                                onChange={(e) => setNewStayForm({ ...newStayForm, price: e.target.value })}
                                className={inputCls}
                                placeholder="E.g. 1500"
                            />
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {['Free', '500', '1000', '1500', '2000'].map(p => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => setNewStayForm({ ...newStayForm, price: p === 'Free' ? '' : p })}
                                    className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                                >
                                    {p === 'Free' ? 'Free' : `₦${p}`}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Stay Photo */}
                    <div className="space-y-3">
                        <div>
                            <label className={labelCls}>Stay Cover Photo</label>
                            <ImageUploadField
                                value={newStayForm.image}
                                onChange={(val) => setNewStayForm({ ...newStayForm, image: val })}
                                inputClassName={inputCls.replace('pl-10', 'px-4')}
                                placeholder="https://images.unsplash.com/photo-..."
                                accentColor="amber"
                                id="stay-photo-modal-input"
                            />
                        </div>

                        {/* Multiple Stay Photos Uploader */}
                        <div className="space-y-2.5 bg-amber-50/50 border border-amber-200/70 rounded-2xl p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <label className={`${labelCls} mb-0`}>Additional Stay Photos (Multiple Images)</label>
                                    <p className="text-[11px] text-slate-500 font-body">
                                        Upload multiple photos of rooms, huts, tents, and amenities.
                                    </p>
                                </div>
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer transition-colors shadow-xs shrink-0">
                                    <Plus size={14} />
                                    <span>Add Multiple Photos</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            const files = Array.from(e.target.files || []);
                                            files.forEach((file) => {
                                                const reader = new FileReader();
                                                reader.onload = () => {
                                                    const dataUrl = String(reader.result || '');
                                                    if (!dataUrl) return;
                                                    setNewStayForm((prev) => {
                                                        const existing = Array.isArray(prev.images) ? prev.images : [];
                                                        return {
                                                            ...prev,
                                                            image: prev.image || dataUrl,
                                                            images: [...existing, dataUrl]
                                                        };
                                                    });
                                                };
                                                reader.readAsDataURL(file);
                                            });
                                            e.target.value = '';
                                        }}
                                    />
                                </label>
                            </div>

                            {Array.isArray(newStayForm.images) && newStayForm.images.length > 0 && (
                                <div className="grid grid-cols-3 gap-2.5 pt-1">
                                    {newStayForm.images.map((imgUrl, idx) => {
                                        if (!imgUrl) return null;
                                        const isCover = newStayForm.image === imgUrl;
                                        return (
                                            <div
                                                key={idx}
                                                className={`relative rounded-xl overflow-hidden border-2 bg-white ${isCover ? 'border-amber-500' : 'border-slate-200'}`}
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`Stay photo ${idx + 1}`}
                                                    className="w-full h-20 object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setNewStayForm((prev) => {
                                                            const next = (prev.images || []).filter((_, i) => i !== idx);
                                                            return {
                                                                ...prev,
                                                                images: next,
                                                                image: prev.image === imgUrl ? (next[0] || '') : prev.image
                                                            };
                                                        })
                                                    }
                                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/80 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Remove photo"
                                                >
                                                    <X size={11} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setNewStayForm((prev) => ({ ...prev, image: imgUrl }))}
                                                    className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold transition-colors cursor-pointer ${isCover ? 'bg-amber-600 text-white' : 'bg-white/90 text-slate-700 hover:bg-amber-50'}`}
                                                >
                                                    {isCover ? 'Cover' : 'Set Cover'}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 5. Local Food Provided Option */}
                    <div className="space-y-3 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-3.5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <label className={`${labelCls} mb-0`}>Local Food for Guests?</label>
                                <p className="text-[11px] text-slate-500 font-body">
                                    Will you provide local farm-fresh food to staying customers?
                                </p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setNewStayForm((prev) => ({ ...prev, providesLocalFood: true }))}
                                className={`py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                                    newStayForm.providesLocalFood
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                                }`}
                            >
                                Yes, Food Provided
                            </button>
                            <button
                                type="button"
                                onClick={() => setNewStayForm((prev) => ({ ...prev, providesLocalFood: false, localFoodTimings: '', localFoodTypes: '' }))}
                                className={`py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                                    !newStayForm.providesLocalFood
                                        ? 'bg-slate-800 text-white border-slate-800 shadow-xs'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                No Food Provided
                            </button>
                        </div>

                        {newStayForm.providesLocalFood && (
                            <div className="space-y-3 pt-1">
                                {/* Meal Time Tabs */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-white rounded-2xl border border-emerald-200/80">
                                    {MEAL_TABS.map((meal) => {
                                        const slot = foodSchedule[meal.id];
                                        const hasData = slot && ((Array.isArray(slot.items) && slot.items.length > 0) || slot.from || slot.to);
                                        const isActive = activeMealTab === meal.id;
                                        return (
                                            <button
                                                key={meal.id}
                                                type="button"
                                                onClick={() => { setActiveMealTab(meal.id); setMealItemInput(''); }}
                                                className={`py-2 px-2 rounded-xl text-[11px] font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                                                    isActive
                                                        ? 'bg-emerald-600 text-white shadow-xs'
                                                        : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                                                }`}
                                            >
                                                <span>{meal.icon}</span>
                                                <span className="truncate">{meal.label}</span>
                                                {hasData && !isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Active Meal Slot Panel */}
                                <div className="bg-white rounded-2xl border border-emerald-200/70 p-3.5 space-y-3">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                                Start Time
                                            </label>
                                            <input
                                                type="time"
                                                value={activeMealData.from || ''}
                                                onChange={(e) => updateMealSlot(activeMealTab, { from: e.target.value })}
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500 bg-slate-50"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                                                End Time
                                            </label>
                                            <input
                                                type="time"
                                                value={activeMealData.to || ''}
                                                onChange={(e) => updateMealSlot(activeMealTab, { to: e.target.value })}
                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500 bg-slate-50"
                                            />
                                        </div>
                                    </div>

                                    {/* Add Food Item for Active Meal */}
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
                                            {MEAL_TABS.find((m) => m.id === activeMealTab)?.label} Food Items
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={mealItemInput}
                                                onChange={(e) => setMealItemInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleAddMealItem();
                                                    }
                                                }}
                                                placeholder={`Add ${activeMealTab} item (e.g. Organic Eggs, Fresh Milk)...`}
                                                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-500 bg-slate-50 font-medium"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleAddMealItem}
                                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer"
                                            >
                                                + Add
                                            </button>
                                        </div>

                                        {Array.isArray(activeMealData.items) && activeMealData.items.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {activeMealData.items.map((item, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 border border-emerald-200 px-2.5 py-1 rounded-full text-[11px] font-bold"
                                                    >
                                                        <span>{item}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateMealSlot(activeMealTab, {
                                                                    items: activeMealData.items.filter((_, i) => i !== idx)
                                                                })
                                                            }
                                                            className="text-emerald-700 hover:text-red-600 font-black cursor-pointer leading-none"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 6. Short Description */}
                    <div>
                        <label className={labelCls}>Description / Amenities <span className="text-slate-400 font-normal text-[11px]">(Optional)</span></label>
                        <textarea
                            rows="2"
                            value={newStayForm.description}
                            onChange={(e) => setNewStayForm({ ...newStayForm, description: e.target.value })}
                            className={inputCls.replace('pl-10', 'px-4') + ' py-2 resize-none'}
                            placeholder="E.g. Cozy air-conditioned room with private veranda facing green farm fields..."
                        />
                    </div>

                    {/* Modal Buttons */}
                    <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => { setShowAddStayModal(false); setEditingStayIndex(null); }}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-xs font-bold font-headings shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                editingStayIndex !== null ? 'Update Stay' : '+ Save Stay'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
