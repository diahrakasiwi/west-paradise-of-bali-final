<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class SetLocaleFromQuery
{
    public function handle(Request $request, Closure $next)
    {
        // Kalau ada query lang=xx, update session
        if ($request->has('lang')) {
            $locale = $request->query('lang');
            $request->session()->put('locale', $locale);
        }

        // Ambil locale dari session, kalau kosong baru fallback ke 'id'
        $locale = $request->session()->get('locale', 'id');

        App::setLocale($locale);

        return $next($request);
    }
}
