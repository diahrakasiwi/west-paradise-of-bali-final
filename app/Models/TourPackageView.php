<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TourPackageView extends Model
{
    use HasFactory;

    // ✅ Field yang bisa diisi secara massal
    protected $fillable = [
        'tour_package_id',
        'ip_address',
        'user_agent',
    ];

    // ✅ Relasi ke model Paket
    public function paket()
    {
        return $this->belongsTo(TourPackage::class);
    }
}