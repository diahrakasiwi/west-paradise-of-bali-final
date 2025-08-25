<?php

namespace App\Http\Controllers;

use App\Helpers\GeminiTranslator;
use App\Helpers\TimeHelper;
use App\Models\Accommodation;
use App\Models\Category;
use App\Models\CreativeEconomy;
use App\Models\DestinationDetailView;
use App\Models\DestinationView;
use App\Models\Event;
use App\Models\HealthFacility;
use App\Models\News;
use App\Models\NewsView;
use App\Models\TourPackage;
use App\Models\PageView;
use App\Models\Restaurant;
use App\Models\Review;
use App\Models\SearchLocationLog;
use App\Models\Slider;
use App\Models\TouristDestination;
use App\Models\TourPackageView;
use App\Models\Transportation;
use App\Models\Village;
use App\Services\NearbyService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

use Inertia\Inertia;


class HomeController extends Controller
{
    public function homePage()
    {
        $alreadyViewed = PageView::where('page', 'home')
            ->where('ip_address', request()->ip())
            ->where('created_at', '>=', now()->subMinutes(10))
            ->exists();

        if (!$alreadyViewed) {
            PageView::create([
                'page' => 'home',
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
            ]);
        }
        $sliders = Slider::where('is_published', 1)->get();
        // Tourist Destinations
        $touristDestinations = TouristDestination::with(['category', 'reviews'])
            // ->withCount(['views', 'reviews'])
            ->withCount(['views as total_view'])
            ->where('is_published', 1)
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $item->average_rating = round($item->reviews->avg('rating') ?? 0, 1);
                $item->total_views = $item->views_count ?? 0;
                $item->total_reviews = $item->reviews_count ?? 0;
                return $item;
            });

        // Restaurants
        $restaurants = Restaurant::with(['reviews'])
            // ->withCount(['views', 'reviews'])
            ->withCount(['views as total_view'])
            ->where('is_published', 1)
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $item->average_rating = round($item->reviews->avg('rating') ?? 0, 1);
                $item->total_views = $item->views_count ?? 0;
                $item->total_reviews = $item->reviews_count ?? 0;
                return $item;
            });

        // Accommodations
        $accommodations = Accommodation::with(['reviews'])
            ->withCount(['views as total_view'])
            ->where('is_published', 1)
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $item->average_rating = round($item->reviews->avg('rating') ?? 0, 1);
                $item->total_views = $item->views_count ?? 0;
                $item->total_reviews = $item->reviews_count ?? 0;
                return $item;
            });

        // Event
        $events = Event::where('is_published', 1)
            ->with('category')
            ->orderBy('created_at', 'desc')
            ->take(4)
            ->get();

        // News
        $news = News::where('is_published', 1)
            ->withCount(['views as views_count']) // alias jadi total_view
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $item->views_count = $item->views_count ?? 0; // ganti dari views_count
                return $item;
            });

        // Tour Package
        $paket = TourPackage::where('is_published', 1)
            ->withCount(['views as views_count'])
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($item) {
                $item->views_count = $item->views_count ?? 0; // ganti dari views_count
                $item->villageName = $item->village->name ?? null;
                return $item;
            });

        return Inertia::render('home/home-page/Page', [
            'sliders' => $sliders,
            'touristDestinations' => $touristDestinations,
            'restaurants' => $restaurants,
            'accommodations' => $accommodations,
            'events' => $events,
            'news' => $news,
            'paket' => $paket,
        ]);
    }

    public function about()
    {
        return Inertia::render('home/about/Page');
    }

    public function destination(Request $request)
    {
        $type = $request->query('type', 'destinasi');
        $ip = $request->ip();

        // Cek jika sudah tercatat sebelumnya (misal dalam 1 jam terakhir)
        $alreadyViewed = DestinationView::where('ip_address', $ip)
            ->where('type', $type)
            ->where('created_at', '>=', Carbon::now()->subHour())
            ->exists();

        if (!$alreadyViewed) {
            DestinationView::create([
                'type' => $type,
                'ip_address' => $ip,
                'user_agent' => $request->userAgent(),
            ]);
        }

        $categories = [];
        $districts = [];

        switch ($type) {
            case 'destinasi':
                $data = TouristDestination::with(['views', 'reviews', 'category'])
                    ->where('is_published', 1)
                    ->get();

                $categories = $data
                    ->pluck('category.name_category')
                    ->unique()
                    ->values();

                $districts = $data
                    ->pluck('district')
                    ->unique()
                    ->values();
                break;

            case 'restoran':
                $data = Restaurant::with(['views', 'reviews'])->where('is_published', 1)->get();
                $districts = Restaurant::where('is_published', 1)
                    ->select('district')
                    ->distinct()
                    ->pluck('district');
                break;

            case 'akomodasi':
                $data = Accommodation::with(['views', 'reviews'])->where('is_published', 1)->get();
                $districts = Accommodation::where('is_published', 1)
                    ->select('district')
                    ->distinct()
                    ->pluck('district');
                break;

            case 'desa-wisata':
                $data = Village::with(['views', 'reviews'])->where('is_published', 1)->get();
                $districts = Village::where('is_published', 1)
                    ->select('district')
                    ->distinct()
                    ->pluck('district');
                break;

            case 'ekonomi-kreatif':
                $data = CreativeEconomy::with(['views', 'reviews', 'category'])
                    ->where('is_published', 1)
                    ->get();

                $categories = $data
                    ->pluck('category.name_category')
                    ->unique()
                    ->values();

                $districts = $data
                    ->pluck('district')
                    ->unique()
                    ->values();
                break;

            case 'transportasi':
                $data = Transportation::with(['views', 'reviews'])->where('is_published', 1)->get();
                $districts = Transportation::where('is_published', 1)
                    ->select('district')
                    ->distinct()
                    ->pluck('district');
                break;

            case 'fasilitas-kesehatan':
                $data = HealthFacility::with(['views', 'reviews'])->where('is_published', 1)->get();
                $districts = HealthFacility::where('is_published', 1)
                    ->select('district')
                    ->distinct()
                    ->pluck('district');
                break;

            default:
                $data = collect();
                $categories = collect();
                $districts = collect();
                break;
        }

        return Inertia::render('home/destination/Page', [
            'data' => $data,
            'categories' => $categories,
            'districts' => $districts,
            'type' => $type,
        ]);
    }

    public function event()
    {
        $events = Event::where('is_published', 1)
            ->with('category')
            ->orderBy('created_at', 'desc')
            ->get();
        return Inertia::render('home/event/Page', [
            'events' => $events,
        ]);
    }

    public function news()
    {
        $news = News::where('is_published', 1)
            ->withCount(['views as views_count'])
            ->orderBy('created_at', 'desc')
            ->get();
        return Inertia::render('home/news/Page', [
            'news' => $news
        ]);
    }

    public function paket()
{
    $paket = TourPackage::where('is_published', 1)
        ->with('village') // eager load desa
        ->withCount(['views as views_count'])
        ->orderBy('created_at', 'desc')
        ->get()
        ->map(function ($p) {
            return [
                'id' => $p->id,
                'title' => $p->title,
                'slug' => $p->slug,
                'thumbnail' => $p->thumbnail,
                'created_at' => $p->created_at,
                'views_count' => $p->views_count,
                'villageName' => $p->village->name ?? 'Desa Wisata Tidak Tersedia',
            ];
        });

    return Inertia::render('home/paket/Page', [
        'paket' => $paket
    ]);
}


    public function mapTour()
    {
        $touristCoordinates = TouristDestination::withTranslation()
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'latitude' => $item->latitude,
                    'longitude' => $item->longitude,
                ];
            });

        $villageCoordinates = Village::withTranslation()
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'latitude' => $item->latitude,
                    'longitude' => $item->longitude,
                ];
            });

        $accommodationCoordinates = Accommodation::select('id', 'name', 'latitude', 'longitude')->get();

        $restaurantCoordinates = Restaurant::select('id', 'name', 'latitude', 'longitude')->get();

        $creativeEconomyCoordinates = CreativeEconomy::select('id', 'name', 'latitude', 'longitude')->get();

        $healthFacilityCoordinates = HealthFacility::withTranslation()
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'latitude' => $item->latitude,
                    'longitude' => $item->longitude,
                ];
            });

        $tranportationCoordinates = Transportation::select('id', 'name', 'latitude', 'longitude')->get();

        return Inertia::render('home/map-tour/Page', [
            'touristCoordinates' => $touristCoordinates,
            'villageCoordinates' => $villageCoordinates,
            'accommodationCoordinates' => $accommodationCoordinates,
            'restaurantCoordinates' => $restaurantCoordinates,
            'creativeEconomyCoordinates' => $creativeEconomyCoordinates,
            'healthFacilityCoordinates' => $healthFacilityCoordinates,
            'tranportationCoordinates' => $tranportationCoordinates,
        ]);
    }

    public function detailDestination(Request $request, NearbyService $nearbyService)
{
    $type = $request->query('type', 'destinasi');
    $id = $request->query('id');
    $ip = $request->ip();
    $userAgent = $request->userAgent();

    // Catat view baru jika belum ada dalam 5 menit terakhir
    $alreadyLogged = DestinationDetailView::where('type', $type)
        ->where('destination_id', $id)
        ->where('ip_address', $ip)
        ->where('created_at', '>=', now()->subMinutes(5))
        ->exists();

    if (!$alreadyLogged) {
        DestinationDetailView::create([
            'type' => $type,
            'destination_id' => $id,
            'ip_address' => $ip,
            'user_agent' => $userAgent,
        ]);
    }

    // Ambil data utama & reviews
    switch ($type) {
        case 'destinasi':
            $data = TouristDestination::with(['category', 'images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'destinasi')
                ->where('reviewable_id', $id)
                ->get();
            break;

        case 'restoran':
            $data = Restaurant::with(['images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'restoran')
                ->where('reviewable_id', $id)
                ->get();
            break;

        case 'akomodasi':
            $data = Accommodation::with(['images', 'views'])->findOrFail($id);
            $reviews = Review::where('review_type', 'akomodasi')
                ->where('reviewable_id', $id)
                ->get();
            break;

        case 'desa-wisata':
            $data = Village::with(['images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'desa-wisata')
                ->where('reviewable_id', $id)
                ->get();

            // Ambil paket wisata terkait desa
            $paket = TourPackage::where('village_id', $data->id)
                ->where('is_published', 1)
                ->withCount(['views as views_count'])
                ->get()
                ->map(function ($item) {
                    $item->views_count = $item->views_count ?? 0; // pastikan tidak null
                    $item->villageName = $item->village->name ?? null;
        return $item;
    });
            break;

        case 'ekonomi-kreatif':
            $data = CreativeEconomy::with(['category', 'images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'ekonomi-kreatif')
                ->where('reviewable_id', $id)
                ->get();
            break;

        case 'transportasi':
            $data = Transportation::with(['images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'transportasi')
                ->where('reviewable_id', $id)
                ->get();
            break;

        case 'fasilitas-kesehatan':
            $data = HealthFacility::with(['images'])
                ->where('is_published', 1)
                ->findOrFail($id);
            $reviews = Review::where('review_type', 'fasilitas-kesehatan')
                ->where('reviewable_id', $id)
                ->get();
            break;

        default:
            $data = collect();
            $reviews = collect();
            $paket = collect();
            break;
    }

    $averageRating = round($reviews->avg('rating') ?? 0, 1);

    // Hitung view untuk data utama
    $viewCount = DestinationDetailView::where('type', $type)
        ->where('destination_id', $id)
        ->count();

    // Ambil nearby
    if (!empty($data->latitude) && !empty($data->longitude)) {
        $nearby = $nearbyService->getNearbyPlaces($data->latitude, $data->longitude, $type, $data->id);
    } else {
        $nearby = [];
    }

    // Hitung views & rating untuk setiap nearby item
    if (!empty($nearby)) {
        collect($nearby)->each(function ($item) {
            $item->views_count = DestinationDetailView::where('destination_id', $item->id)
                ->where('type', $item->type)
                ->count();

            $item->average_rating = !empty($item->reviews) && $item->reviews->count()
                ? $item->reviews->avg('rating')
                : 0;
        });
    }

    // Pastikan paket didefinisikan jika bukan desa-wisata
    if (!isset($paket)) {
        $paket = collect();
    }

    // Kirim ke Inertia
    return Inertia::render('home/detail-destination/Page', [
        'data' => $data,
        'type' => $type,
        'nearby' => $nearby,
        'reviews' => $reviews->map(function ($item) {
            $item->relative_time = TimeHelper::relativeTimeWithOffset($item->created_at);
            return $item;
        }),
        'views' => $viewCount,
        'averageRating' => $averageRating,
        'paket' => $paket,
    ]);
}

    public function detailNews($slug)
    {
        // Ambil berita
        $news = News::whereTranslation('slug', $slug)
            ->where('is_published', 1)
            ->firstOrFail();

        // Tambahkan view baru
        NewsView::create([
            'news_id' => $news->id,
            'ip_address' => request()->ip(), // opsional
        ]);

        // Hitung total view terbaru langsung dari database
        $totalViews = NewsView::where('news_id', $news->id)->count();

        // Render ke Inertia
        return Inertia::render('home/detail-news/Page', [
            'news' => $news,        // data berita
            'views' => $totalViews, // jumlah view terbaru
        ]);
    }


    public function detailPaket($slug)
{
    // Ambil paket wisata beserta relasi desa (village)
    $paket = TourPackage::with('village') // relasi desa
        ->whereTranslation('slug', $slug)
        ->where('is_published', 1)
        ->firstOrFail();

    // Tambahkan view baru
    TourPackageView::create([
        'tour_package_id' => $paket->id,
        'ip_address' => request()->ip(),
        'user_agent' => request()->userAgent(),
    ]);

    // Hitung total view terbaru langsung dari database
    $totalViews = TourPackageView::where('tour_package_id', $paket->id)->count();

    // Kirim ke Inertia termasuk nama desa wisata
    return Inertia::render('home/detail-paket/Page', [
        'paket' => $paket,                           // data paket
        'views' => $totalViews,                      // jumlah view
        'villageName' => $paket->village->name ??0
    ]);
}

    public function detailEvent(Request $request)
    {
        $id = $request->query('id');
        $type = $request->query('type');
        $data = Event::where('id', $id)
            ->with('category')
            ->where('is_published', 1)
            ->first();
        $reviews = Review::where('review_type', 'event')->get();
        return Inertia::render('home/detail-event/Page', [
            'data' => $data,
            'type' => $type,
            'reviews' => $reviews
        ]);
    }

    public function review(Request $request)
    {
        $id = $request->query('id');
        $type = $request->query('type');
        $access = $request->query('access');

        switch ($type) {
            case 'destinasi':
                $data = Review::where('review_type', 'destinasi')->get();
                break;

            case 'restoran':
                $data = Review::where('review_type', 'restoran')->get();
                break;

            case 'akomodasi':
                $data = Review::where('review_type', 'akomodasi')->get();
                break;

            case 'desa-wisata':
                $data = Review::where('review_type', 'desa-wisata')->get();
                break;

            case 'ekonomi-kreatif':
                $data = Review::where('review_type', 'ekonomi-kreatif')->get();
                break;

            case 'transportasi':
                $data = Review::where('review_type', 'transportasi')->get();
                break;

            case 'fasilitas-kesehatan':
                $data = Review::where('review_type', 'fasilitas-kesehatan')->get();
                break;

            case 'event':
                $data = Review::where('review_type', 'event')->get();
                break;

            default:
                $data = collect();
                break;
        }
        return Inertia::render('home/review/Page', [
            'id' => $id,
            'type' => $type,
            'reviews' => $data->map(function ($item) {
                $item->relative_time = TimeHelper::relativeTimeWithOffset($item->created_at);
                return $item;
            }),
            'access' => $access
        ]);
    }

    public function createReview(Request $request)
    {
        try {
            $validated = $request->validate([
                'rating' => 'required|numeric|min:1|max:5',
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'review' => 'required|string',
                'review_type' => 'required|string', // misal: destinasi, restoran, akomodasi, desa-wisata, ekonomi-kreatif, transportasi, fasilitas-kesehatan, event
                'reviewable_id' => 'required|uuid',
                'reviewable_type' => 'required|string', // misal: App\Models\Restaurant
            ]);

            $review = new Review([
                'rating' => $validated['rating'],
                'name' => $validated['name'],
                'review_type' => $validated['review_type'],
                'email' => $validated['email'],
            ]);

            $review->reviewable_id = $validated['reviewable_id'];
            $review->reviewable_type = $validated['reviewable_type'];

            $review->translateOrNew('id')->review = $validated['review'];

            $translator = new GeminiTranslator();
            $review->translateOrNew('en')->review = $translator->translate(
                $validated['review'],
                'id',
                'en'
            );

            $review->save();

            return redirect()
                ->back()
                ->with('success', 'Review berhasil dikirim.');
        } catch (\Throwable $e) {
            Log::error('Error creating review: ' . $e->getMessage(), [
                'request_data' => $request->all(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Gagal mengirim review. Silakan coba lagi.');
        }
    }

    public function searchPage()
    {
        $allData = TouristDestination::where('is_published', 1)
            ->with([
                'category',
                'reviews',
                'views'
            ])
            ->get()
            ->merge(Restaurant::where('is_published', 1)->with(['reviews', 'views'])->get())
            ->merge(Accommodation::where('is_published', 1)->with(['reviews', 'views'])->get())
            ->merge(Village::where('is_published', 1)->with(['reviews', 'views',])->get())
            ->merge(CreativeEconomy::where('is_published', 1)->with(['category', 'reviews', 'views',])->get())
            ->merge(HealthFacility::where('is_published', 1)->with(['reviews', 'views'])->get())
            ->merge(Transportation::where('is_published', 1)->with(['reviews', 'views'])->get())
            ->take(12);
        return Inertia::render('home/search-location/Page', [
            'data' => $allData
        ]);
    }


    public function searchLocation(Request $request)
    {
        $query = $request->input('query');
        $ip = $request->ip();
        $userAgent = $request->userAgent();

        // Cek apakah IP sudah pernah log sebelumnya
        $existingLog = SearchLocationLog::where('ip_address', $ip)->first();

        if (!$existingLog) {
            SearchLocationLog::create([
                'ip_address' => $ip,
                'user_agent' => $userAgent,
            ]);
        }

        if (!$query) {
            return response()->json([
                'message' => 'Query tidak boleh kosong.',
                'data' => []
            ], 400);
        }

        $results = collect();

        $models = [
            ['model' => Accommodation::class, 'with' => ['reviews', 'views']],
            ['model' => Village::class, 'with' => ['reviews', 'views']],
            ['model' => CreativeEconomy::class, 'with' => ['category', 'reviews', 'views']],
            ['model' => HealthFacility::class, 'with' => ['reviews', 'views']],
            ['model' => Transportation::class, 'with' => ['reviews', 'views']],
            ['model' => Restaurant::class, 'with' => ['reviews', 'views']],
            ['model' => TouristDestination::class, 'with' => ['reviews', 'views']],

        ];
        foreach ($models as $entry) {
            $model = $entry['model'];
            $with = $entry['with'];

            $items = $model::where('is_published', 1)
                ->whereHas('translations', function ($q) use ($query) {
                    $q->where('name', 'like', "%$query%");
                })
                ->with($with)
                ->get()
                ->map(function ($item) use ($model) {
                    $item->type = class_basename($model); // ✅ tambahkan tipe model
                    return $item;
                });

            $results = $results->merge($items);
        }

        return response()->json([
            'message' => 'Hasil pencarian.',
            'data' => $results->take(10)->values(), // Ambil maksimal 10 hasil
        ]);
    }
}
