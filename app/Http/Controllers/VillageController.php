<?php

namespace App\Http\Controllers;

use App\Helpers\DeepSeekTranslator;
use App\Helpers\GeminiTranslator;
use App\Helpers\SupabaseHelper;
use App\Models\ImageVillage;
use App\Models\Village;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class VillageController extends Controller
{
    public function index()
    {
        $villages = Village::with('images')->get();
        return Inertia::render('dashboard/villages/Page', [
            'villages' => $villages,
        ]);
    }

    public function create()
    {
        return Inertia::render('dashboard/villages/create/Page');
    }

    public function store(Request $request)
    {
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
            'google_business' => ['required','string','regex:/^(-|https?:\/\/[^\s]+)$/i'],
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
                $village = new Village([
                    'district' => $validated['district'],
                    'village' => $validated['village'],
                    'address' => $validated['address'],
                    'thumbnail' => $validated['thumbnail'],
                    'contact' => $validated['contact'],
                    'google_business' => $validated['google_business'] ?? null,
                    'latitude' => $validated['latitude'],
                    'authority' => $validated['authority'],
                    'longitude' => $validated['longitude'],
                    'start_time' => $validated['start_time'] ?? null,
                    'end_time' => $validated['end_time'] ?? null,
                    'is_fullday' => $validated['is_fullday'] ?? false,
                    'is_published' => $validated['is_published'] ?? false,
                ]);

                // Bahasa Indonesia
                $village->translateOrNew('id')->name = $validated['name'];
                $village->translateOrNew('id')->description = $validated['description'];
                $village->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                // Bahasa Inggris (gunakan Gemini)
                $translator = new GeminiTranslator();
                $village->translateOrNew('en')->name = $translator->translate($validated['name'], 'id', 'en');
                $village->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                $village->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');

                $village->save();

                if (!empty($validated['photos'])) {
                    foreach ($validated['photos'] as $url) {
                        ImageVillage::create([
                            'village_id' => $village->id,
                            'image_url' => $url
                        ]);
                    }
                }
            });

            return redirect()
                ->to('/dashboard/villages')
                ->with('success', 'Desa Wisata berhasil ditambahkan.');
        } catch (\Exception $e) {
            Log::error('Gagal menyimpan desa wisata: ' . $e->getMessage());
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data. Silakan periksa log.');
        }
    }

    public function show($id, $locale = 'id')
    {
        $village = Village::with(['paket'])->findOrFail($id);

        return Inertia::render('detail-desa', [
            'data' => $village,
            'type' => 'desa-wisata',
            'paket' => $village->paket,
            'locale' => $locale,
        ]);
    }

    public function edit($id)
    {
        $village = Village::with('images')->findOrFail($id);
        return Inertia::render('dashboard/villages/edit/Page', [
            'village' => $village
        ]);
    }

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
            'google_business' => ['required','string','regex:/^(-|https?:\/\/[^\s]+)$/i'],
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
            DB::transaction(function () use ($validated, $id) {
                $village = Village::with('images')->findOrFail($id);

                // Hapus thumbnail lama jika berbeda
                if ($village->thumbnail && $village->thumbnail !== $validated['thumbnail']) {
                    $parsed = parse_url($village->thumbnail);
                    $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                    if ($path) {
                        SupabaseHelper::deleteFile('images', $path);
                    }
                }

                // Update field utama (tanpa name karena translatable)
                $village->fill([
                    'district' => $validated['district'],
                    'village' => $validated['village'],
                    'address' => $validated['address'],
                    'thumbnail' => $validated['thumbnail'],
                    'contact' => $validated['contact'],
                    'google_business' => $validated['google_business'] ?? null,
                    'latitude' => $validated['latitude'],
                    'authority' => $validated['authority'],
                    'longitude' => $validated['longitude'],
                    'start_time' => $validated['start_time'] ?? null,
                    'end_time' => $validated['end_time'] ?? null,
                    'is_fullday' => $validated['is_fullday'] ?? false,
                    'is_published' => $validated['is_published'] ?? false,
                ]);

                // Bahasa Indonesia
                $village->translateOrNew('id')->name = $validated['name'];
                $village->translateOrNew('id')->description = $validated['description'];
                $village->translateOrNew('id')->facilities = $validated['facilities'] ?? null;

                // Bahasa Inggris (gunakan Gemini/DeepSeek sesuai preferensi)
                $translator = new GeminiTranslator();
                $village->translateOrNew('en')->name = $translator->translate($validated['name'], 'id', 'en');
                $village->translateOrNew('en')->description = $translator->translate($validated['description'], 'id', 'en');
                $village->translateOrNew('en')->facilities = $translator->translate($validated['facilities'] ?? '', 'id', 'en');

                $village->save();

                // Hapus semua gambar lama
                foreach ($village->images as $img) {
                    $parsed = parse_url($img->image_url);
                    $path = isset($parsed['path']) ? ltrim($parsed['path'], '/') : null;
                    if ($path) {
                        SupabaseHelper::deleteFile('images', $path);
                    }
                    $img->delete();
                }

                // Tambah gambar baru
                if (!empty($validated['photos'])) {
                    foreach ($validated['photos'] as $url) {
                        ImageVillage::create([
                            'village_id' => $village->id,
                            'image_url' => $url,
                        ]);
                    }
                }
            });

            return redirect()
                ->to('/dashboard/villages')
                ->with('success', 'Data desa wisata berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Gagal memperbarui desa wisata: ' . $e->getMessage());
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat memperbarui data. Silakan periksa log.');
        }
    }

    public function destroy($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $village = Village::findOrFail($id);
                ImageVillage::where('village_id', $village->id)->delete();
                $village->delete();
            });

            return redirect()
                ->to('/dashboard/villages')
                ->with('success', 'Destinasi Desa berhasil dihapus.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }

    public function listApi()
    {
        $villages = Village::withTranslation()->select('id')->get();
        return response()->json($villages);
    }
}
