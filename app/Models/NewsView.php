<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NewsView extends Model
{
    use HasFactory;

    // ✅ Field yang bisa diisi secara massal
    protected $fillable = [
        'news_id',
        'ip_address',
        'user_agent',
    ];

    // ✅ Relasi ke model News
    public function news()
    {
        return $this->belongsTo(News::class);
    }

}