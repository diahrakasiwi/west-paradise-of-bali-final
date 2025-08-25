<?php

namespace App\Models;

use Astrotomic\Translatable\Translatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TourPackage extends Model
{
    use HasFactory;
    protected $table = 'tour_package';

    use Translatable;

    public $translatedAttributes = ['title', 'slug', 'description'];
    protected $fillable = [
    'id',
    'thumbnail',
    'is_published',
    'village_id', // tambahin ini
    ];

    protected $keyType = 'string';
    public $incrementing = false;
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            $model->id = (string) \Illuminate\Support\Str::uuid();
        });
    }
    
    public function images()
    {
        return $this->hasMany(ImagesTourPackage::class, 'tour_package_id');
    }

    public function views()
    {
        return $this->hasMany(TourPackageView::class, 'tour_package_id');
    }

    public function village()
    {
        return $this->belongsTo(Village::class, 'village_id'); // pastikan kolom foreign key benar
    }

}
