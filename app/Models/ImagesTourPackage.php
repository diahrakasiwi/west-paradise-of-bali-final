<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImagesTourPackage extends Model
{
    use HasFactory;
    protected $table = 'images_tour_package';
    protected $fillable = [
        'id',
        'image_url',
        'tour_package_id',
    ];

    public $incrementing = false;
    protected $keyType = 'string';

    public function paket()
    {
        return $this->belongsTo(TourPackage::class);
    }
}
