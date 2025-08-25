<?php

namespace App\Http\Controllers;

use App\Helpers\GeminiTranslator;
use App\Helpers\SupabaseHelper;
use App\Helpers\SlugHelper;
use App\Models\News;
use App\Models\ImagesNews;
use App\Models\NewsView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class NewsController extends Controller
{
    // Daftar semua berita
    public function index()
    {
        $news = News::withCount('views')->get(); // otomatis menambahkan views_count

        return Inertia::render('dashboard/news/Page', [
            'news' => $news,
            'locale' => app()->getLocale(),
        ]);
    }

    // Form tambah berita
    public function create()
    {
        return Inertia::render('dashboard/news/create/Page');
    }

    // Simpan berita baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'thumbnail' => ['nullable', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            'is_published' => 'boolean',
        ]);

        try {
            DB::transaction(function () use ($validated) {
                $translator = new GeminiTranslator();

                // Translate title & description
                $translatedTitle = $translator->translate($validated['title'], 'id', 'en');
                $translatedDescription = $translator->translate($validated['description'], 'id', 'en');

                // Generate unique slugs
                $slugId = SlugHelper::generateUniqueSlug($validated['title'], 'news_translations', 'slug');
                $slugEn = SlugHelper::generateUniqueSlug($translatedTitle, 'news_translations', 'slug');

                // Simpan berita
                $news = new News([
                    'thumbnail' => $validated['thumbnail'] ?? null,
                    'is_published' => $validated['is_published'] ?? false,
                ]);
                $news->save();

                // Translation ID
                $news->translateOrNew('id')->title = $validated['title'];
                $news->translateOrNew('id')->slug = $slugId;
                $news->translateOrNew('id')->description = $validated['description'];

                // Translation EN
                $news->translateOrNew('en')->title = $translatedTitle;
                $news->translateOrNew('en')->slug = $slugEn;
                $news->translateOrNew('en')->description = $translatedDescription;

                $news->save();
            });

            return redirect()->to('/dashboard/news')->with('success', 'Berita berhasil ditambahkan.');
        } catch (\Exception $e) {
            Log::error('Error creating news: ' . $e->getMessage());
            return redirect()->back()->withInput()->with('error', 'Terjadi kesalahan saat menyimpan data. Silakan periksa log.');
        }
    }

    // Detail berita dan tambah view
    public function show($slug)
    {
        $news = News::whereTranslation('slug', $slug)
            ->withCount('views')
            ->firstOrFail();

        NewsView::create([
            'news_id' => $news->id,
            'ip_address' => request()->ip(),
            'user_agent' => request()->header('User-Agent'),
        ]);

        $news->loadCount('views'); // update hitungan views

        return Inertia::render('News/DetailNewsContent', [
            'news' => $news,
            'locale' => app()->getLocale(),
        ]);
    }

    // Form edit berita
    public function edit($id)
    {
        $news = News::with('images')->findOrFail($id);

        return Inertia::render('dashboard/news/edit/Page', [
            'news' => $news,
        ]);
    }

    // Update berita
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'thumbnail' => ['nullable', 'url', 'regex:/\.(jpg|jpeg|png|webp)$/i'],
            'is_published' => 'boolean',
            'photos' => 'nullable|array',
            'photos.*' => 'url'
        ]);

        try {
            DB::transaction(function () use ($validated, $id) {
                $news = News::findOrFail($id);
                $translator = new GeminiTranslator();

                // Update thumbnail
                if ($news->thumbnail && (!isset($validated['thumbnail']) || trim($validated['thumbnail']) === '')) {
                    $path = ltrim(parse_url($news->thumbnail, PHP_URL_PATH), '/');
                    if ($path) SupabaseHelper::deleteFile('images', $path);
                    $news->thumbnail = null;
                } elseif (isset($validated['thumbnail']) && $validated['thumbnail'] !== $news->thumbnail) {
                    $path = ltrim(parse_url($news->thumbnail, PHP_URL_PATH), '/');
                    if ($path) SupabaseHelper::deleteFile('images', $path);
                    $news->thumbnail = $validated['thumbnail'];
                }

                // Translate
                $translatedTitle = $translator->translate($validated['title'], 'id', 'en');
                $translatedDescription = $translator->translate($validated['description'], 'id', 'en');

                $slugId = SlugHelper::generateUniqueSlug($validated['title'], 'news_translations', 'slug', $news->id);
                $slugEn = SlugHelper::generateUniqueSlug($translatedTitle, 'news_translations', 'slug', $news->id);

                $news->is_published = $validated['is_published'] ?? false;
                $news->save();

                $news->translateOrNew('id')->title = $validated['title'];
                $news->translateOrNew('id')->description = $validated['description'];
                $news->translateOrNew('id')->slug = $slugId;

                $news->translateOrNew('en')->title = $translatedTitle;
                $news->translateOrNew('en')->description = $translatedDescription;
                $news->translateOrNew('en')->slug = $slugEn;

                $news->save();
            });

            return redirect()->to('/dashboard/news')->with('success', 'Berita berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Error updating news: ' . $e->getMessage());
            return redirect()->back()->withInput()->with('error', 'Terjadi kesalahan saat memperbarui data. Silakan periksa log.');
        }
    }

    // Hapus berita
    public function destroy($id)
    {
        try {
            DB::transaction(function () use ($id) {
                $news = News::findOrFail($id);
                ImagesNews::where('news_id', $news->id)->delete();
                $news->delete();
            });

            return redirect()->to('/dashboard/news')->with('success', 'Berita berhasil dihapus.');
        } catch (\Exception $e) {
            Log::error('Error deleting news: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }

    // Lihat images berita
    public function images($id)
    {
        $news = News::findOrFail($id);

        return Inertia::render('Dashboard/News/Images', [
            'news' => $news,
        ]);
    }
}
