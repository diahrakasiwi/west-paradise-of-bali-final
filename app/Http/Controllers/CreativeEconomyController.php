<?php

namespace App\Http\Controllers;

use App\Helpers\GeminiTranslator;
use App\Helpers\SupabaseHelper;
use App\Models\Category;
use App\Models\CreativeEconomy;
use App\Models\ImageCreativeEconomy;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class CreativeEconomyController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        $creativeEconomy = CreativeEconomy::with('images', 'category')->get();
        
        return Inertia::render('dashboard/creative-economy/Page', [
            'creativeEconomy' => $creativeEconomy
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        $category = Category::where('status', true)
            ->where('type_category', 'Ekonomi Kreatif')
            ->get();

        return Inertia::render('dashboard/creative-economy/create/Page', [
            'category' => $category
        ]);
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
                'category_id' => 'required|exists:categories,id',
                'type_category' => 'required|string|max:255',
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
                    $creativeEconomy = new CreativeEconomy([
                        'name' => $validated['name'],
                        'district' => $validated['district'],
                        'village' => $validated['village'],
                        'address' => $validated['address'],
                        'thumbnail' => $validated['thumbnail'],
                        'category_id' => $validated['category_id'],
                        'type_category' => $validated['type_category'],
                        'contact' => $validated['contact'],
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

                    $creativeEconomy->translateOrNew('id')->name = $validated['name'];
                    $creativeEconomy->translateOrNew('id')->description = $validated['description'];
                    $creativeEconomy->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                    $translator = new GeminiTranslator();
                    $creativeEconomy->translateOrNew('en')->name = $translator->translate($validated['name'], 'id', 'en');
                    $creativeEconomy->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                    $creativeEconomy->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');
                    
                    $creativeEconomy->save();

                    if (!empty($validated['photos'])) {
                        foreach ($validated['photos'] as $url) {
                            ImageCreativeEconomy::create([
                                'creative_economy_id' => $creativeEconomy->id,
                                'image_url' => $url,
                            ]);
                        }
                    }
                });

                return Inertia::location('/dashboard/creative-economy');
            } catch (\Exception $e) {
                Log::error('Gagal menambahkan ekonomi kreatif: ' . $e->getMessage());
                Log::error($e->getTraceAsString());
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
        $creativeEconomy = CreativeEconomy::with(['category', 'reviews'])->findOrFail($id);

        // Tambah 1 view setiap kali dikunjungi
        $creativeEconomy->increment('views');

        // Hitung rata-rata rating dari review
        $averageRating = $creativeEconomy->reviews()->avg('rating');

        return Inertia::render('creativeEconomy/Detail/Page', [
            'data' => $creativeEconomy,
            'reviews' => $creativeEconomy->reviews,
            'views' => $creativeEconomy->views,
            'averageRating' => $creativeEconomy->reviews->avg('rating'),
            'locale' => app()->getLocale(),
            'authority' => $creativeEconomy->authority,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function edit($id)
    {
        $creativeEconomy = CreativeEconomy::with(['category', 'images'])->findOrFail($id);
        $category = Category::where('status', true)
            ->where('type_category', 'Ekonomi Kreatif')
            ->get();
        return Inertia::render('dashboard/creative-economy/edit/Page', [
            'creativeEconomy' => $creativeEconomy,
            'category' => $category
        ]);
    }
    public function images($id)
    {
        $creativeEconomy = CreativeEconomy::with('images')->findOrFail($id);
        
        return Inertia::render('Dashboard/CreativeEconomy/Images', [
            'creativeEconomy' => $creativeEconomy,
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
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'district' => 'required|string|max:255',
            'village' => 'required|string|max:255',
            'address' => 'required|string',
            'description' => 'required|string',
            'thumbnail' => ['required', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            'category_id' => 'required|exists:categories,id',
            'type_category' => 'required|string|max:255',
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
            Log::debug('Validated data', $validated);
            DB::transaction(function () use ($validated, $id) {
                $creativeEconomy = CreativeEconomy::findOrFail($id);

                // Hapus thumbnail lama dari Supabase jika berubah
                if ($creativeEconomy->thumbnail && $creativeEconomy->thumbnail !== $validated['thumbnail']) {
                    $parsed = parse_url($creativeEconomy->thumbnail);
                    $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                    if ($path) {
                        SupabaseHelper::deleteFile('images', $path);
                    }
                }

                $creativeEconomy->fill([
                    'name' => $validated['name'],
                    'district' => $validated['district'],
                    'village' => $validated['village'],
                    'address' => $validated['address'],
                    'thumbnail' => $validated['thumbnail'],
                    'category_id' => $validated['category_id'],
                    'type_category' => $validated['type_category'],
                    'contact' => $validated['contact'],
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

                $creativeEconomy->translateOrNew('id')->name = $validated['name'];
                $creativeEconomy->translateOrNew('id')->description = $validated['description'];
                $creativeEconomy->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                // Bahasa Inggris (menggunakan Gemini)
                $translator = new GeminiTranslator();
                $creativeEconomy->translateOrNew('en')->name = $translator->translate($validated['name'], 'id', 'en');
                $creativeEconomy->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                $creativeEconomy->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');
                
                $creativeEconomy->save();

                // Simpan foto baru
                $oldImages = $creativeEconomy->images;
                $creativeEconomy->images()->delete();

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
                    ImageCreativeEconomy::create([
                        'creativeEconomy_id' => $creativeEconomy->id,
                        'image_url' => $url,
                    ]);
                }
            });

            return redirect()
                ->to('/dashboard/creative-economy')
                ->with('success', 'Data ekonomi kreatif berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Gagal update ekonomi kreatif: ' . $e->getMessage());
            Log::error($e->getTraceAsString());
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data.');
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
                $creativeEconomy = CreativeEconomy::findOrFail($id);

                ImageCreativeEconomy::where('creative_economy_id', $creativeEconomy->id)->delete();

                $creativeEconomy->delete();
            });

            return redirect()
                ->to('/dashboard/creative-economy')
                ->with('success', 'Kreatif Ekonomi berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }
}
