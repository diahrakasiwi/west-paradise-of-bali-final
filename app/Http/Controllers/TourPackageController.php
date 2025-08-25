<?php

namespace App\Http\Controllers;

use App\Helpers\GeminiTranslator;
use App\Helpers\SupabaseHelper;
use App\Helpers\SlugHelper;
use App\Models\TourPackage;
use App\Models\Village;
use App\Models\ImagesTourPackage;
use App\Models\TourPackageView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class TourPackageController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        $paket = TourPackage::with(['village'])->get();

        return Inertia::render('dashboard/paket/Page', [
            'paket' => $paket
        ]);
    }

    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        // Ambil semua village
    $villages = Village::all();

    // Kirim ke Inertia
    return Inertia::render('dashboard/paket/create/Page', [
        'villages' => $villages
    ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */

    public function store(Request $request)
    {
        Log::info('Request: ', $request->all());
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'thumbnail' => ['nullable', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            'is_published' => 'boolean',
            'village_id' => 'required|exists:villages,id',
        ]);

        try {
            DB::transaction(function () use ($validated) {
                $translator = new GeminiTranslator();

                // Translate title and description
                $translatedTitle = $translator->translate($validated['title'], 'id', 'en');
                $translatedDescription = $translator->translate($validated['description'], 'id', 'en');

                // Generate slugs for each language
                $slugId = SlugHelper::generateUniqueSlug($validated['title'], 'paket_wisata_translations', 'slug');
                $slugEn = SlugHelper::generateUniqueSlug($translatedTitle, 'paket_wisata_translations', 'slug');

                // Save base Paket
                $paket = new TourPackage([
                    'thumbnail' => $validated['thumbnail'],
                    'is_published' => $validated['is_published'] ?? false,
                    'village_id' => $validated['village_id'], // ← tambahkan ini
                ]);
                $paket->save();

                // Translation: ID
                $paket->translateOrNew('id')->title = $validated['title'];
                $paket->translateOrNew('id')->slug = $slugId;
                $paket->translateOrNew('id')->description = $validated['description'];

                // Translation: EN
                $paket->translateOrNew('en')->title = $translatedTitle;
                $paket->translateOrNew('en')->slug = $slugEn;
                $paket->translateOrNew('en')->description = $translatedDescription;

                $paket->save();

                if (!empty($validated['photos'])) {
                        foreach ($validated['photos'] as $url) {
                            ImagesTourPackage::create([
                                'tour_package_id' => $paket->id,
                                'image_url' => $url,
                            ]);
                        }
                }
            });

            return redirect()
                ->to('/dashboard/paket')
                ->with('success', 'Paket wisata berhasil ditambahkan.');
        } catch (\Exception $e) {
            Log::error('Error creating paket: ' . $e->getMessage());
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data. Silakan periksa log.');
        }
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */

    // Detail berita dan tambah view
    public function show($slug)
    {
        $paket = TourPackage::whereTranslation('slug', $slug)
            ->withCount('views')
            ->firstOrFail();

        TourPackageView::create([
            'tour_package_id' => $paket->id,
            'ip_address' => request()->ip(),
            'user_agent' => request()->header('User-Agent'),
        ]);

        $paket->loadCount('views'); // update hitungan views

        return Inertia::render('Paket/DetailPaketContent', [
            'paket' => $paket,
            'locale' => app()->getLocale(),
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
        $paket = TourPackage::with(['images', 'village'])->findOrFail($id);
        $villages = Village::all();

        return Inertia::render('dashboard/paket/edit/Page', [
            'paket' => $paket,
            'villages' => $villages
        ]);
    }

    public function images($id) //tambahan
    {
        $paket = TourPackage::findOrFail($id); 
        return Inertia::render('Dashboard/Paket/Images', [
            'paket' => $paket,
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
    Log::info('Update Request: ', $request->all());

    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'description' => 'required|string',
        'thumbnail' => ['nullable', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
        'is_published' => 'boolean',
        'village_id' => 'required|exists:villages,id',
    ]);

    try {
        DB::transaction(function () use ($validated, $id) {
            $paket = TourPackage::findOrFail($id);

            $translator = new GeminiTranslator();

            // Hapus thumbnail lama jika ada dan thumbnail baru kosong
            if ($paket->thumbnail && (!isset($validated['thumbnail']) || trim($validated['thumbnail']) === '')) {
                $parsed = parse_url($paket->thumbnail);
                $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                if ($path) {
                    SupabaseHelper::deleteFile('images', $path);
                }
                $paket->thumbnail = null;
            } elseif (
                isset($validated['thumbnail']) &&
                $validated['thumbnail'] !== $paket->thumbnail
            ) {
                // Ganti thumbnail
                $parsed = parse_url($paket->thumbnail);
                $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                if ($path) {
                    SupabaseHelper::deleteFile('images', $path);
                }
                $paket->thumbnail = $validated['thumbnail'];
            }

            // Translate ke Inggris
            $translatedTitle = $translator->translate($validated['title'], 'id', 'en');
            $translatedDescription = $translator->translate($validated['description'], 'id', 'en');

            // Buat slug unik
            $slugId = SlugHelper::generateUniqueSlug($validated['title'], 'paket_wisata_translations', 'slug', $paket->id);
            $slugEn = SlugHelper::generateUniqueSlug($translatedTitle, 'paket_wisata_translations', 'slug', $paket->id);

            // Update field utama
            $paket->is_published = $validated['is_published'] ?? false;
            $paket->village_id = $validated['village_id']; // ← tambahkan ini
            $paket->save();

            // Update translasi
            $paket->translateOrNew('id')->title = $validated['title'];
            $paket->translateOrNew('id')->description = $validated['description'];
            $paket->translateOrNew('id')->slug = $slugId;

            $paket->translateOrNew('en')->title = $translatedTitle;
            $paket->translateOrNew('en')->description = $translatedDescription;
            $paket->translateOrNew('en')->slug = $slugEn;

            $paket->save();

            // Hapus foto lama
            $oldImages = $paket->images;
            $paket->images()->delete();

            foreach ($oldImages as $img) {
                $parsed = parse_url($img->image_url);
                $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                if ($path) {
                    SupabaseHelper::deleteFile('images', $path);
                }
            }

            // Tambah foto baru jika ada
            if (!empty($validated['photos'])) {
                foreach ($validated['photos'] as $url) {
                    ImagesTourPackage::create([
                        'tour_package_id' => $paket->id,
                        'image_url' => $url,
                    ]);
                }
            }
        });

        return redirect()
            ->to('/dashboard/paket')
            ->with('success', 'Paket wisata berhasil diperbarui.');
    } catch (\Exception $e) {
        Log::error('Error updating paket: ' . $e->getMessage());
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
                $paket = TourPackage::findOrFail($id);

                ImagesTourPackage::where('tour_package_id', $paket->id)->delete();

                $paket->delete();
            });

            return redirect()
                ->to('/dashboard/paket')
                ->with('success', 'Paket Wisata berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }
}
