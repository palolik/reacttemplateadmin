import { useState, useEffect } from 'react';
import RichTextEditor from '../../../utils/RichTextEditor';
import Swal from 'sweetalert2';
import { base_url } from '../../../config/config';
import { staffRequest } from '../Partners/partnerAdminApi';

const PRESET_CRITERIA = ['Size', 'Cut', 'Color', 'Material', 'Quantity', 'Weight'];

const PAddproducts = () => {
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [filteredSubcategories, setFilteredSubcategories] = useState([]);
    const [sellers, setSellers] = useState([]);
    const [sellerId, setSellerId] = useState('');

    // Criteria: [{ name: 'Size', values: ['S','M','L'] }]
    const [criteria, setCriteria] = useState([]);
    const [selectedCriteria, setSelectedCriteria] = useState('');
    const [customCriteriaName, setCustomCriteriaName] = useState('');
    const [valueInputs, setValueInputs] = useState({}); // { criteriaName: inputString }

    // Variants: [{ id, combination: {}, label, price, profit, discount, is_active }]
    const [variants, setVariants] = useState([]);
    const [variantsGenerated, setVariantsGenerated] = useState(false);

    const [tagNames, setTagNames] = useState([]);
    const [tagInput, setTagInput] = useState('');

    const [image, setImage] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [formKey, setFormKey] = useState(0);
    const [productData, setProductData] = useState({
        category: '',
        subCategory: '',
        productName: '',
        productNameBn: '',
        productDescription: '',
        productDescriptionBn: '',
        productSupplier: '',
        deliveryTime: ''
    });

    useEffect(() => {
        fetch(`${base_url}/getcatnsub`)
            .then(res => res.json())
            .then(data => {
                setCategories(data.categories);
                setSubcategories(data.subcategories);
            })
            .catch(err => console.error('Error fetching categories:', err));

        staffRequest('/sellers')
            .then(data => setSellers(Array.isArray(data) ? data : []))
            .catch(err => console.error('Error fetching sellers:', err));
    }, []);

    useEffect(() => {
        if (productData.category) {
            const filtered = subcategories.filter(
                sub => sub.catname.toLowerCase() === productData.category.toLowerCase()
            );
            setFilteredSubcategories(filtered);
        } else {
            setFilteredSubcategories([]);
        }
    }, [productData.category, subcategories]);

    // ─── Criteria Management ───────────────────────────────────────────────────

    const handleAddCriteria = () => {
        const name = selectedCriteria === 'Custom' ? customCriteriaName.trim() : selectedCriteria;
        if (!name) return;
        if (criteria.find(c => c.name.toLowerCase() === name.toLowerCase())) return;
        setCriteria(prev => [...prev, { name, values: [] }]);
        setSelectedCriteria('');
        setCustomCriteriaName('');
        setVariantsGenerated(false);
    };

    const handleRemoveCriteria = (name) => {
        setCriteria(prev => prev.filter(c => c.name !== name));
        setValueInputs(prev => { const n = { ...prev }; delete n[name]; return n; });
        setVariantsGenerated(false);
        setVariants([]);
    };

    const handleAddValue = (criteriaName) => {
        const val = (valueInputs[criteriaName] || '').trim();
        if (!val) return;
        setCriteria(prev => prev.map(c =>
            c.name === criteriaName && !c.values.includes(val)
                ? { ...c, values: [...c.values, val] }
                : c
        ));
        setValueInputs(prev => ({ ...prev, [criteriaName]: '' }));
        setVariantsGenerated(false);
        setVariants([]);
    };

    const handleRemoveValue = (criteriaName, val) => {
        setCriteria(prev => prev.map(c =>
            c.name === criteriaName
                ? { ...c, values: c.values.filter(v => v !== val) }
                : c
        ));
        setVariantsGenerated(false);
        setVariants([]);
    };

    // ─── Generate Variants ─────────────────────────────────────────────────────

    const generateVariants = () => {
        const activeCriteria = criteria.filter(c => c.values.length > 0);
        if (activeCriteria.length === 0) return;

        // Cartesian product
        let combinations = [{}];
        activeCriteria.forEach(({ name, values }) => {
            combinations = combinations.flatMap(combo =>
                values.map(val => ({ ...combo, [name]: val }))
            );
        });

        const generated = combinations.map((combo, i) => ({
            id: `var_${Date.now()}_${i}`,
            combination: combo,
            label: Object.values(combo).join(' / '),
            price: '',
            sellerPrice: '',
            profit: '',
            discount: '',
            is_active: true
        }));

        setVariants(generated);
        setVariantsGenerated(true);
    };

    // ─── Variant Field Updates ─────────────────────────────────────────────────

    const handleVariantChange = (id, field, value) => {
        setVariants(prev => prev.map(v => v.id === id ? { ...v, [field]: value } : v));
    };

    const toggleVariantActive = (id) => {
        setVariants(prev => prev.map(v => v.id === id ? { ...v, is_active: !v.is_active } : v));
    };

    // ─── Tags ──────────────────────────────────────────────────────────────────

    const handleAddTag = () => {
        if (tagInput.trim() && !tagNames.includes(tagInput.trim())) {
            setTagNames(prev => [...prev, tagInput.trim()]);
            setTagInput('');
        }
    };

    const handleRemoveTag = (tag) => setTagNames(prev => prev.filter(t => t !== tag));

    // ─── Images ───────────────────────────────────────────────────────────────

    useEffect(() => {
        const urls = image.map(file => URL.createObjectURL(file));
        setImagePreviews(urls);
        return () => urls.forEach(url => URL.revokeObjectURL(url));
    }, [image]);

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setImage(prev => [...prev, ...files]);
    };

    const handleRemoveImage = (index) => setImage(prev => prev.filter((_, i) => i !== index));

    // ─── Submit ────────────────────────────────────────────────────────────────

    const resetForm = () => {
        setProductData({
            category: '',
            subCategory: '',
            productName: '',
            productNameBn: '',
            productDescription: '',
            productDescriptionBn: '',
            productSupplier: '',
            deliveryTime: ''
        });
        setSellerId('');
        setCriteria([]);
        setSelectedCriteria('');
        setCustomCriteriaName('');
        setValueInputs({});
        setVariants([]);
        setVariantsGenerated(false);
        setTagNames([]);
        setTagInput('');
        setImage([]);
        setFormKey(k => k + 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!productData.category.trim()) {
            Swal.fire("Validation Error", "Please select a category.", "warning");
            return;
        }
        if (!productData.productName.trim()) {
            Swal.fire("Validation Error", "Please enter a product name.", "warning");
            return;
        }
        const activeVariants = variants.filter(v => v.is_active);
        if (activeVariants.length === 0) {
            Swal.fire("Validation Error", "Please generate at least one active variant before adding the product.", "warning");
            return;
        }
        const invalidPrice = activeVariants.some(v => !Number.isFinite(Number(v.price)) || Number(v.price) <= 0);
        if (invalidPrice) {
            Swal.fire("Validation Error", "Every active variant must have a positive price.", "warning");
            return;
        }

        const formData = new FormData();
        formData.append('category', productData.category);
        formData.append('subCategory', productData.subCategory);
        formData.append('productName', productData.productName);
        formData.append('productNameBn', productData.productNameBn);
        formData.append('productDescription', productData.productDescription);
        formData.append('productDescriptionBn', productData.productDescriptionBn);
        formData.append('productSupplier', productData.productSupplier);
        formData.append('deliveryTime', productData.deliveryTime);
        formData.append('tags', JSON.stringify(tagNames));
        formData.append('criteria', JSON.stringify(criteria));
        // Seller prices are private: saved to /admin/sellerprices, never in the product.
        formData.append('variants', JSON.stringify(variants.map(v => ({ ...v, sellerPrice: undefined }))));

        if (sellerId) {
            const selectedSeller = sellers.find(s => s._id === sellerId);
            formData.append('sellerId', sellerId);
            formData.append('sellerName', selectedSeller?.name || '');
            formData.append('sellerPhone', selectedSeller?.phone || '');
        }

        Array.from(image).forEach(file => formData.append('mainPics', file));

        try {
            const response = await fetch(`${base_url}/addproduct`, { method: 'POST', body: formData });
            if (response.ok) {
                const { insertedId } = await response.json().catch(() => ({}));
                const prices = Object.fromEntries(variants.filter(v => Number(v.sellerPrice) > 0).map(v => [v.label, Number(v.sellerPrice)]));
                if (insertedId && Object.keys(prices).length) {
                    try {
                        await staffRequest(`/admin/sellerprices/${insertedId}`, { method: 'PUT', body: { prices } });
                    } catch (err) {
                        Swal.fire('Product added', `Seller prices were not saved: ${err.message} Edit the product to set them.`, 'warning');
                        resetForm();
                        return;
                    }
                }
                Swal.fire({ title: 'Product Added!', text: 'Successfully added a new product.', icon: 'success' });
                resetForm();
            } else {
                const errData = await response.json().catch(() => ({}));
                Swal.fire("Error!", errData.message || "Failed to add product.", "error");
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire("Error!", "An error occurred while adding the product.", "error");
        }
    };

    // ─── Available criteria options (exclude already added) ───────────────────
    const availablePresets = PRESET_CRITERIA.filter(p => !criteria.find(c => c.name === p));

    return (
        <div className="w-full">
            <div className="hdr">Add Product</div>

            <div className="flex flex-col gap-6 p-6 bg-gray-50 dark:bg-slate-900 ">

            <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">

                {/* ── LEFT COLUMN: Basic Info ── */}
                <div className="flex flex-col gap-4">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col gap-4">
                        <p className="font-medium text-gray-700 dark:text-slate-300">Basic Information</p>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Category</span>
                            <select className="flinselect" value={productData.category}
                                onChange={e => setProductData({ ...productData, category: e.target.value, subCategory: '' })}>
                                <option value="">Select Category</option>
                                {categories.map(c => <option key={c._id} value={c.catname}>{c.catname}</option>)}
                            </select>
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Subcategory</span>
                            <select className="flinselect" value={productData.subCategory}
                                disabled={!productData.category}
                                onChange={e => setProductData({ ...productData, subCategory: e.target.value })}>
                                <option value="">Select Subcategory</option>
                                {filteredSubcategories.map(s => <option key={s._id} value={s.subcat}>{s.subcat}</option>)}
                            </select>
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Product Name</span>
                            <input type="text" className="flin" placeholder="Type here"
                                value={productData.productName}
                                onChange={e => setProductData({ ...productData, productName: e.target.value })} />
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Product Name (Bangla)</span>
                            <input type="text" className="flin" placeholder="বাংলায় প্রোডাক্টের নাম"
                                value={productData.productNameBn}
                                onChange={e => setProductData({ ...productData, productNameBn: e.target.value })} />
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Supplier</span>
                            <input type="text" className="flin" placeholder="Type here"
                                value={productData.productSupplier}
                                onChange={e => setProductData({ ...productData, productSupplier: e.target.value })} />
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Delivery Time</span>
                            <input type="text" className="flin" placeholder="e.g. 3-5 days"
                                value={productData.deliveryTime}
                                onChange={e => setProductData({ ...productData, deliveryTime: e.target.value })} />
                        </label>

                        <label className="flex flex-col gap-1">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Assign to Seller (optional)</span>
                            <select className="flinselect" value={sellerId}
                                onChange={e => setSellerId(e.target.value)}>
                                <option value="">— House product (no seller) —</option>
                                {sellers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                            </select>
                        </label>

                        {/* Tags */}
                        <div className="flex flex-col gap-2">
                            <span className="text-sm text-gray-500 dark:text-slate-400">Tags</span>
                            <div className="flex gap-2">
                                <input type="text" className="flin flex-1" placeholder="Add tag"
                                    value={tagInput}
                                    onChange={e => setTagInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} />
                                <button type="button" className="btn btn-sm" onClick={handleAddTag}>Add</button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {tagNames.map(tag => (
                                    <span key={tag} className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 text-xs px-3 py-1 rounded-full">
                                        {tag}
                                        <button type="button" onClick={() => handleRemoveTag(tag)}
                                            className="text-gray-400 dark:text-slate-400 hover:text-red-500 leading-none">×</button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                  <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col gap-4">
                        <p className="font-medium text-gray-700 dark:text-slate-300">Variant Criteria</p>

                        {/* Add criteria row */}
                        <div className="flex gap-2">
                            <select
                                className="flinselect flex-1"
                                value={selectedCriteria}
                                onChange={e => setSelectedCriteria(e.target.value)}
                            >
                                <option value="">Select criteria</option>
                                {availablePresets.map(p => <option key={p} value={p}>{p}</option>)}
                                <option value="Custom">+ Custom</option>
                            </select>
                            <button type="button" className="btn btn-sm" onClick={handleAddCriteria}>Add</button>
                        </div>

                        {selectedCriteria === 'Custom' && (
                            <input type="text" className="flin" placeholder="Enter criteria name"
                                value={customCriteriaName}
                                onChange={e => setCustomCriteriaName(e.target.value)} />
                        )}

                        {/* Criteria list with value inputs */}
                        <div className="flex flex-col gap-4">
                            {criteria.map(c => (
                                <div key={c.name} className="border border-gray-100 dark:border-slate-700 rounded-xl p-3 flex flex-col gap-2 bg-gray-50 dark:bg-slate-900">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-sm text-gray-700 dark:text-slate-300">{c.name}</span>
                                        <button type="button" onClick={() => handleRemoveCriteria(c.name)}
                                            className="text-xs text-red-400 hover:text-red-600">Remove</button>
                                    </div>

                                    {/* Add value */}
                                    <div className="flex gap-2">
                                        <input type="text" className="flin flex-1 text-sm" placeholder={`Add ${c.name} value`}
                                            value={valueInputs[c.name] || ''}
                                            onChange={e => setValueInputs(prev => ({ ...prev, [c.name]: e.target.value }))}
                                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddValue(c.name))} />
                                        <button type="button" className="btn btn-sm text-xs" onClick={() => handleAddValue(c.name)}>Add</button>
                                    </div>

                                    {/* Values pills */}
                                    <div className="flex flex-wrap gap-1">
                                        {c.values.map(val => (
                                            <span key={val} className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 text-xs px-2 py-1 rounded-full">
                                                {val}
                                                <button type="button" onClick={() => handleRemoveValue(c.name, val)}
                                                    className="text-gray-300 hover:text-red-400">×</button>
                                            </span>
                                        ))}
                                        {c.values.length === 0 && (
                                            <span className="text-xs text-gray-400 dark:text-slate-400 italic">No values yet</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Generate button */}
                        {criteria.some(c => c.values.length > 0) && (
                            <button
                                type="button"
                                onClick={generateVariants}
                                className="btn w-full min-h-0 h-auto py-2 px-3 text-xs leading-snug whitespace-normal bg-blue-600 text-white hover:bg-blue-700 border-0 mt-2"
                            >
                                ⚡ Generate Variants ({criteria.filter(c => c.values.length > 0).reduce((acc, c) => acc * c.values.length, 1)} combinations)
                            </button>
                        )}
                    </div>
                    {/* Images */}
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col gap-3">
                        <p className="font-medium text-gray-700 dark:text-slate-300">Product Images</p>
                        <label className="cursor-pointer">
                            <input type="file" className="hidden" name="mainPics" multiple onChange={handleImageChange} />
                            <div className="flex items-center gap-2 border border-dashed border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800/60 transition">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Click to select images
                            </div>
                        </label>
                        {imagePreviews.length > 0 && (
                            <div className="flex flex-wrap gap-3">
                                {imagePreviews.map((url, i) => (
                                    <div key={url} className="relative group border rounded-xl overflow-hidden w-20 h-20">
                                        <img src={url} alt="" className="w-full h-full object-cover" />
                                        <button type="button" onClick={() => handleRemoveImage(i)}
                                            aria-label="Remove image"
                                            className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center opacity-90 hover:opacity-100 transition">×</button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── MIDDLE COLUMN: Criteria Builder ── */}
                <div className="flex flex-col gap-4">
                  

                    {/* Description */}
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5">
                        <p className="font-medium text-gray-700 dark:text-slate-300 mb-3">Package Details / Description</p>
                        <RichTextEditor
                            key={`desc-${formKey}`}
                            name="productDescription"
                            value={productData.productDescription}
                            onChange={value => setProductData(prev => ({ ...prev, productDescription: value }))}
                            className="bg-white dark:bg-slate-900 rounded-lg w-full h-56"
                        />
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5">
                        <p className="font-medium text-gray-700 dark:text-slate-300 mb-3">Package Details / Description (Bangla)</p>
                        <RichTextEditor
                            key={`descbn-${formKey}`}
                            name="productDescriptionBn"
                            value={productData.productDescriptionBn}
                            onChange={value => setProductData(prev => ({ ...prev, productDescriptionBn: value }))}
                            className="bg-white dark:bg-slate-900 rounded-lg w-full h-56"
                        />
                    </div>
                      {/* ── RIGHT COLUMN: Variants Table ── */}
                <div className="flex flex-col gap-4">
                    {variantsGenerated && variants.length > 0 ? (
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <p className="font-medium text-gray-700 dark:text-slate-300">Generated Variants</p>
                                <span className="text-xs text-gray-400 dark:text-slate-400">{variants.length} variants</span>
                            </div>

                            {/* Header */}
                            <div
                                className="grid gap-2 text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide border-b pb-2"
                                style={{ gridTemplateColumns: 'minmax(140px, 2fr) repeat(4, minmax(72px, 1fr)) 56px' }}
                            >
                                <span>Variant</span>
                                <span title="Final selling price shown to customers">Price</span>
                                <span>Seller Price</span>
                                <span>Profit</span>
                                <span>Discount</span>
                                <span className="text-center">Active</span>
                            </div>

                            {/* Rows */}
                            <div className="flex flex-col gap-2 max-h-[520px] overflow-y-auto pr-1">
                                {variants.map(v => (
                                    <div
                                        key={v.id}
                                        className={`grid gap-2 items-center py-2 border-b border-gray-50 transition-opacity ${!v.is_active ? 'opacity-40' : ''}`}
                                        style={{ gridTemplateColumns: 'minmax(140px, 2fr) repeat(4, minmax(72px, 1fr)) 56px' }}
                                    >
                                        <span className="text-sm text-gray-700 dark:text-slate-300 font-medium truncate" title={v.label}>{v.label}</span>

                                        <input
                                            type="number"
                                            placeholder="0"
                                            className="flin text-sm px-2 py-1"
                                            value={v.price}
                                            onChange={e => handleVariantChange(v.id, 'price', e.target.value)}
                                            disabled={!v.is_active}
                                        />
                                        <input
                                            type="number"
                                            placeholder="0"
                                            title="What sellers pay for this variant"
                                            className="flin text-sm px-2 py-1"
                                            value={v.sellerPrice}
                                            onChange={e => handleVariantChange(v.id, 'sellerPrice', e.target.value)}
                                            disabled={!v.is_active}
                                        />
                                        <input
                                            type="number"
                                            placeholder="0"
                                            className="flin text-sm px-2 py-1"
                                            value={v.profit}
                                            onChange={e => handleVariantChange(v.id, 'profit', e.target.value)}
                                            disabled={!v.is_active}
                                        />
                                        <input
                                            type="number"
                                            placeholder="0%"
                                            className="flin text-sm px-2 py-1"
                                            value={v.discount}
                                            onChange={e => handleVariantChange(v.id, 'discount', e.target.value)}
                                            disabled={!v.is_active}
                                        />

                                        {/* Active toggle */}
                                        <input
                                            type="checkbox"
                                            className="toggle toggle-success toggle-sm"
                                            checked={v.is_active}
                                            onChange={() => toggleVariantActive(v.id)}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Summary */}
                            <div className="flex gap-4 text-xs text-gray-400 dark:text-slate-400 pt-1 border-t">
                                <span className="text-green-500 font-medium">{variants.filter(v => v.is_active).length} active</span>
                                <span>{variants.filter(v => !v.is_active).length} inactive</span>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-900 border border-dashed border-gray-200 dark:border-slate-700 rounded-2xl p-10 flex flex-col items-center justify-center text-gray-400 dark:text-slate-400 gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                            </svg>
                            <p className="text-sm">Add criteria & values, then click Generate Variants</p>
                        </div>
                    )}
                </div>
                </div>

              

            </div>

            {/* Submit */}
            <div className="flex justify-center pb-6">
                <button className="btn btn-sm w-[400px]" onClick={handleSubmit}>
                    Add Product
                </button>
            </div>
            </div>
        </div>
    );
};

export default PAddproducts;