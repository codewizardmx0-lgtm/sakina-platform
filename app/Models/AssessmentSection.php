<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AssessmentSection extends Model
{
    use HasFactory;

    protected $fillable = [
        'key',
        'label',
        'english_label',
        'goal',
        'icon',
        'type',
        'order_index',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'order_index' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
