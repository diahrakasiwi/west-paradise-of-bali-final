<?php

namespace App\Http\Controllers;

use App\Helpers\GeminiTranslator;
use App\Helpers\SupabaseHelper;
use App\Models\Accommodation;
use App\Models\ImageAccommodation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class AccommodationController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        $accommodations = Accommodation::with('images')->get();
        return Inertia::render('dashboard/accommodations/Page', [
            'accommodations' => $accommodations
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        return Inertia::render('dashboard/accommodations/create/Page');
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    { {
            Log::info('Request data:', $request->all());
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'district' => 'required|string|max:255',
                'village' => 'required|string|max:255',
                'address' => 'required|string',
                'description' => 'required|string',
                'thumbnail' => ['required', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
                'contact' => 'required|string|max:255',
                'facilities' => 'nullable|string',
                'google_business' => ['required','string','regex:/^(-|https?:\/\/[^\s]+)$/i',],
                'latitude' => 'required|numeric',
                'longitude' => 'required|numeric',
                'is_published' => 'boolean',
                'authority' => 'required|string|max:255',
                'start_time' => 'nullable|date_format:H:i',
                'end_time' => 'nullable|date_format:H:i',
                'is_fullday' => 'nullable|boolean',
                'photos' => 'required|array|min:1',
                'photos.*' => ['required', 'string', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            ]);

            try {
                DB::transaction(function () use ($validated) {
                    Log::info('Memulai penyimpanan akomodasi...');
                    $accommodation = new Accommodation([
                        'name' => $validated['name'],
                        'district' => $validated['district'],
                        'village' => $validated['village'],
                        'address' => $validated['address'],
                        'description' => $validated['description'],
                        'thumbnail' => $validated['thumbnail'],
                        'contact' => $validated['contact'],
                        'facilities' => $validated['facilities'] ?? null,
                        'google_business' => $validated['google_business'] ?? null,
                        'latitude' => $validated['latitude'],
                        'authority' => $validated['authority'],
                        'longitude' => $validated['longitude'],
                        'start_time' => isset($validated['start_time'])
                            ? date('H:i', strtotime($validated['start_time']))
                            : null,
                        'end_time' => isset($validated['end_time'])
                            ? date('H:i', strtotime($validated['end_time']))
                            : null,
                        'is_fullday' => $validated['is_fullday'] ?? false,
                        'is_published' => $validated['is_published'] ?? false,
                    ]);

                    $accommodation->translateOrNew('id')->description = $validated['description'];
                    $accommodation->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                    // Bahasa Inggris (gunakan Gemini/DeepSeek sesuai preferensi)
                    $translator = new GeminiTranslator; // Ganti jika pakai DeepSeekTranslator

                    $accommodation->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                    $accommodation->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');

                    $accommodation->save();


                    if (!empty($validated['photos'])) {
                        foreach ($validated['photos'] as $url) {
                            ImageAccommodation::create([
                                'accommodation_id' => $accommodation->id,
                                'image_url' => $url,
                            ]);
                        }
                    }
                });

                return redirect()
                    ->to('/dashboard/accommodations')
                    ->with('success', 'Akomodasi berhasil ditambahkan.');
            } catch (\Exception $e) {
                return redirect()->back()
                    ->withInput()
                    ->with('error', 'Terjadi kesalahan saat menyimpan data. Silakan periksa log.');
            }
        }
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        $accommodation = Accommodation::with(['reviews'])->findOrFail($id);

        // Tambah 1 view setiap kali dikunjungi
        $accommodation->increment('views');

        // Hitung rata-rata rating dari review
        $averageRating = $accommodation->reviews()->avg('rating');

        return Inertia::render('destination/Detail/Page', [
            'data' => $accommodation,
            'reviews' => $accommodation->reviews,
            'views' => $accommodation->views,
            'averageRating' => $accommodation->reviews->avg('rating'),
            'locale' => app()->getLocale(),
            'authority' => $accommodation->authority,
        ]);
    }

    public function edit($id)
    {
        $accommodation = Accommodation::with('images')->findOrFail($id);
        return Inertia::render('dashboard/accommodations/edit/Page', [
            'accommodation' => $accommodation
        ]);
    }
    
    public function images($id) //tambahan
    {
        $accommodation = Accommodation::findOrFail($id); 
        return Inertia::render('Dashboard/Accommodations/Images', [
            'accommodation' => $accommodation,
        ]);
    }


    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, $id)
    {
        Log::info('Request data for update:', $request->all());
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'district' => 'required|string|max:255',
            'village' => 'required|string|max:255',
            'address' => 'required|string',
            'description' => 'required|string',
            'thumbnail' => ['required', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            'contact' => 'required|string|max:255',
            'facilities' => 'nullable|string',
            'google_business' => ['required','string','regex:/^(-|https?:\/\/[^\s]+)$/i',],
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'is_published' => 'boolean',
            'authority' => 'required|string|max:255',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'is_fullday' => 'nullable|boolean',
            'photos' => 'required|array|min:1',
            'photos.*' => ['string', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
        ]);

        try {
            DB::transaction(function () use ($validated, $id) {
                $accommodation = Accommodation::findOrFail($id);

                // Hapus thumbnail lama dari Supabase jika berubah
                if ($accommodation->thumbnail && $accommodation->thumbnail !== $validated['thumbnail']) {
                    $parsed = parse_url($accommodation->thumbnail);
                    $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                    if ($path) {
                        SupabaseHelper::deleteFile('images', $path);
                    }
                }

                $accommodation->fill([
                    'name' => $validated['name'],
                    'district' => $validated['district'],
                    'village' => $validated['village'],
                    'address' => $validated['address'],
                    'description' => $validated['description'],
                    'thumbnail' => $validated['thumbnail'],
                    'contact' => $validated['contact'],
                    'facilities' => $validated['facilities'] ?? null,
                    'google_business' => $validated['google_business'] ?? null,
                    'latitude' => $validated['latitude'],
                    'authority' => $validated['authority'],
                    'longitude' => $validated['longitude'],
                    'start_time' => isset($validated['start_time'])
                        ? date('H:i', strtotime($validated['start_time']))
                        : null,
                    'end_time' => isset($validated['end_time'])
                        ? date('H:i', strtotime($validated['end_time']))
                        : null,
                    'is_fullday' => $validated['is_fullday'] ?? false,
                    'is_published' => $validated['is_published'] ?? false,
                ]);

                $accommodation->translateOrNew('id')->description = $validated['description'];
                $accommodation->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                // Bahasa Inggris (gunakan Gemini/DeepSeek sesuai preferensi)
                $translator = new GeminiTranslator; // Ganti jika pakai DeepSeekTranslator
                $accommodation->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                $accommodation->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');

                $accommodation->save();

                // Simpan foto baru
                $oldImages = $accommodation->images;
                $accommodation->images()->delete();

                // Hapus dari Supabase
                foreach ($oldImages as $img) {
                    $parsed = parse_url($img->image_url);
                    $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                    if ($path) {
                        SupabaseHelper::deleteFile('images', $path);
                    }
                }

                // Tambah foto baru
                foreach ($validated['photos'] as $url) {
                    ImageAccommodation::create([
                        'accommodation_id' => $accommodation->id,
                        'image_url' => $url,
                    ]);
                }
            });

            return redirect()
                ->to('/dashboard/accommodations')
                ->with('success', 'Data akomodasi berhasil diperbarui.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data. Silakan periksa log.');
        }
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $accommodation = Accommodation::findOrFail($id);

                ImageAccommodation::where('accommodation_id', $accommodation->id)->delete();

                $accommodation->delete();
            });

            return redirect()
                ->to('/dashboard/accommodations')
                ->with('success', 'Akomodasi berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }
}