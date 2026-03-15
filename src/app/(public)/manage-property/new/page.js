"use client";

import React, { useState } from 'react';
import LocationAutocomplete from '@/components/LocationAutocomplete';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Loader2, Upload, X, Home, MapPin, DollarSign, Users, Bed, Bath, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import HostLayout from '@/components/host/HostLayout';

const NewPropertyPage = () => {
    const { user, profile, loading } = useAuth();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [images, setImages] = useState([]);
    const [uploadingImages, setUploadingImages] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        price_per_night: '',
        category: '',
        max_guests: 2,
        bedrooms: 1,
        bathrooms: 1,
        amenities: '', // Comma separated string, converted to jsonb array on submit
        check_in_time: '',
        check_out_time: '',
    });

    const categories = [
        "Cabins & Cottages", "Luxury Stays & Villas", "Majestic & Unique",
        "Rooms & Apartments", "Double Bed", "Family Suite", "Full Apartment",
        "Interconnected Rooms", "Master Suite", "Twin beds", "Treehouses & Glamps",
        "Water-Front Stays"
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSelectChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageUpload = async (e) => {
        const files = Array.from(e.target.files);
        // Reset input so the same file can be re-selected after removal
        e.target.value = '';

        if (files.length === 0) return;

        // Max 15 images total
        const remaining = 15 - images.length;
        if (remaining <= 0) {
            toast({ variant: 'destructive', title: 'Limit Reached', description: 'Maximum 15 images allowed per property.' });
            return;
        }
        const filesToUpload = files.slice(0, remaining);

        setUploadingImages(true);
        const uploadedUrls = [];
        const errors = [];

        for (const file of filesToUpload) {
            try {
                const fileExt = file.name.split('.').pop().toLowerCase();
                const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

                const { error: uploadError } = await supabase.storage
                    .from('property-images')
                    .upload(fileName, file, { cacheControl: '3600', upsert: false });

                if (uploadError) {
                    errors.push(`${file.name}: ${uploadError.message}`);
                    continue;
                }

                const { data } = supabase.storage
                    .from('property-images')
                    .getPublicUrl(fileName);

                uploadedUrls.push(data.publicUrl);
            } catch (err) {
                errors.push(`${file.name}: ${err.message || 'Unknown error'}`);
            }
        }

        // Always stop loading
        setUploadingImages(false);

        if (uploadedUrls.length > 0) {
            setImages(prev => [...prev, ...uploadedUrls]);
            toast({ title: "Images Uploaded", description: `${uploadedUrls.length} image(s) added successfully.` });
        }
        if (errors.length > 0) {
            console.error('Upload errors:', errors);
            toast({ variant: "destructive", title: "Some Uploads Failed", description: errors[0] });
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.location || !formData.price_per_night) {
            toast({ variant: "destructive", title: "Missing Fields", description: "Please fill in Title, Location, and Price." });
            return;
        }

        setIsSubmitting(true);

        try {
            const propertyData = {
                title: formData.title,
                description: formData.description,
                location: formData.location,
                category: formData.category,
                price_per_night: parseFloat(formData.price_per_night),
                max_guests: parseInt(formData.max_guests),
                bedrooms: parseInt(formData.bedrooms),
                bathrooms: parseInt(formData.bathrooms),
                amenities: formData.amenities
                    ? formData.amenities.split(',').map(item => item.trim()).filter(Boolean)
                    : [],
                images: images,
                rules: [],
                check_in_time: formData.check_in_time || null,
                check_out_time: formData.check_out_time || null,
                host_id: user.id,
                status: 'pending',
                rating: 0,
                reviews_count: 0,
            };

            const { data, error } = await supabase
                .from('properties')
                .insert([propertyData])
                .select()
                .single();

            if (error) throw error;

            toast({
                title: "Property Submitted for Approval!",
                description: "Your property is under review. It will go live once approved by admin.",
                className: "bg-amber-50 border-amber-200 text-amber-900"
            });

            router.push('/host-dashboard');

        } catch (error) {
            console.error('Error creating property:', error);
            toast({ variant: "destructive", title: "Error", description: error.message || "Failed to create property." });
        } finally {
            setIsSubmitting(false);
        }
    };


    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
        );
    }

    if (!user || profile?.user_type !== 'host') {
        // Redirect handled in useEffect or just show null/message here to avoid flash
        router.push('/login');
        return null;
    }

    return (
        <HostLayout>
            <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">List Your Property</h1>
                        <p className="text-gray-600 mt-2">Share your space with travelers from around the world.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <Card className="mb-8 border-gray-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Basic Information</CardTitle>
                                <CardDescription>Tell us about your property.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Property Title <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        placeholder="e.g. Cozy Mountain Cottage"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select name="category" onValueChange={(val) => handleSelectChange('category', val)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        placeholder="Describe your property..."
                                        rows={5}
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="location">Location <span className="text-red-500">*</span></Label>
                                    <LocationAutocomplete
                                        value={formData.location}
                                        onChange={(loc) => setFormData(prev => ({ ...prev, location: loc }))}
                                        placeholder="Start typing a city or area..."
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="mb-8 border-gray-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Details & Pricing</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="max_guests">Guests</Label>
                                        <div className="relative">
                                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input type="number" id="max_guests" name="max_guests" className="pl-9" min={1} value={formData.max_guests} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="bedrooms">Bedrooms</Label>
                                        <div className="relative">
                                            <Bed className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input type="number" id="bedrooms" name="bedrooms" className="pl-9" min={0} value={formData.bedrooms} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="bathrooms">Bathrooms</Label>
                                        <div className="relative">
                                            <Bath className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input type="number" id="bathrooms" name="bathrooms" className="pl-9" min={0} value={formData.bathrooms} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="price_per_night">Price/Night (PKR) <span className="text-red-500">*</span></Label>
                                        <div className="relative">
                                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input type="number" id="price_per_night" name="price_per_night" className="pl-9" min={0} placeholder="0.00" value={formData.price_per_night} onChange={handleChange} required />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="amenities">Amenities (comma separated)</Label>
                                    <div className="relative">
                                        <List className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <Input
                                            id="amenities"
                                            name="amenities"
                                            className="pl-10"
                                            placeholder="Wifi, Parking, Pool, AC..."
                                            value={formData.amenities}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="mb-8 border-gray-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Photos</CardTitle>
                                <CardDescription>Upload high-quality photos of your property.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-center w-full">
                                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <Upload className="w-8 h-8 mb-3 text-gray-400" />
                                            <p className="text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                            <p className="text-xs text-gray-500">PNG, JPG, WEBP (max 5MB each · up to 15 images)</p>
                                            <p className="text-xs text-emerald-600 mt-1 font-medium">{images.length}/15 uploaded</p>
                                        </div>
                                        <input id="dropzone-file" type="file" className="hidden" multiple={true} accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleImageUpload} disabled={uploadingImages} />
                                    </label>
                                </div>

                                {uploadingImages && (
                                    <div className="text-center text-sm text-emerald-600 flex items-center justify-center">
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Uploading images...
                                    </div>
                                )}

                                {images.length > 0 && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                        {images.map((url, index) => (
                                            <div key={index} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200">
                                                <img src={url} alt={`Property ${index + 1}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(index)}
                                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <div className="flex justify-end space-x-4">
                            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[150px]" disabled={isSubmitting || uploadingImages}>
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Listing...
                                    </>
                                ) : 'List Property'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </HostLayout>
    );
};

export default NewPropertyPage;
