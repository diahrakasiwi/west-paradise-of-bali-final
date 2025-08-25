<?php

namespace App\Http\Controllers;

use App\Models\Review;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $sector = $request->query('sector');

        $reviewsQuery = Review::with(['reviewable']);

        if ($sector) {
            // Filter sesuai kolom review_type di DB
            $reviewsQuery->where('review_type', $sector);
        }

        $reviews = $reviewsQuery
            ->get()
            ->map(function ($review) {
                return [
                    'id' => $review->id,
                    'name' => $review->name ?? '-',
                    'review' => $review->review,
                    'rating' => $review->rating,
                    'created_at' => $review->created_at,
                    'relative_time' => $review->created_at->diffForHumans(),
                    'destination_name' => optional($review->reviewable)->name ?? '-',
                    'review_type' => $review->review_type, // ⬅ pakai label dari kolom review_type
                    'reviewable_name' => $review->reviewable?->name ?? '-',
                ];
            });

        return Inertia::render('dashboard/reviews/Page', [
            'review' => $reviews,
        ]);
    }



    public function create()
    {
        //
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'           => 'required|string|max:255',
            'review'         => 'required|string',
            'rating'         => 'required|integer|min:1|max:5',
            'type'           => 'required|string',
            'destination_id' => 'required|integer',
        ]);

        Review::create([
            'name'             => $request->name,
            'rating'           => $request->rating,
            'review_type'      => $request->type,
            'reviewable_id'    => $request->destination_id,
            'reviewable_type'  => 'App\\Models\\Restaurant', // <-- ini mungkin harus dinamis sesuai type
            'review'           => [
                app()->getLocale() => $request->review,
            ],
        ]);

        return redirect()->back()->with('success', 'Review berhasil dikirim!');
    }

    public function show($id)
    {
        //
    }

    public function edit($id)
    {
        //
    }

    public function update(Request $request, $id)
    {
        //
    }

    public function destroy($id)
    {
        try {
            $review = Review::findOrFail($id);
            $review->delete();

            return redirect()
                ->to('/dashboard/reviews')
                ->with('success', 'Data berhasil dihapus');
        } catch (\Throwable $th) {
            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat menghapus data. Silakan periksa log.');
        }
    }

    public function getReviewsByDestination($id, $type)
    {
        $modelType = match ($type) {
            'restoran'  => 'App\\Models\\Restaurant',
            'destinasi' => 'App\\Models\\TouristDestination',
            default     => null
        };

        if (!$modelType) {
            abort(404);
        }

        $reviews = Review::where('reviewable_id', $id)
            ->where('reviewable_type', $modelType)
            ->orderBy('created_at', 'desc')
            ->with('reviewable')
            ->get()
            ->map(function ($review) {
                return [
                    'id'              => $review->id,
                    'name'            => $review->name ?? '-',
                    'review'          => $review->review,
                    'rating'          => $review->rating,
                    'created_at'      => $review->created_at,
                    'relative_time'   => $review->created_at->diffForHumans(),
                    'reviewable_name' => $review->reviewable?->name ?? '-',
                ];
            });

        return Inertia::render('destination/Detail/Page', [
            'id'      => $id,
            'model'   => $type,
            'access'  => 'public',
            'reviews' => $reviews,
        ]);
    }
}
