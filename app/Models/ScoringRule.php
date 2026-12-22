<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScoringRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'level',
        'section_key',
        'score_mode',
        'label',
        'min_score',
        'max_score',
        'color',
        'severity_group',
        'recommendation',
        'advice_title',
        'tips',
        'order_index',
    ];

    protected function casts(): array
    {
        return [
            'min_score' => 'integer',
            'max_score' => 'integer',
            'order_index' => 'integer',
            'tips' => 'array',
        ];
    }
}
