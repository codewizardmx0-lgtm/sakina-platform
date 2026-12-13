<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'section_key',
        'category',
        'category_label',
        'sub_section',
        'question_text',
        'scale_type',
        'options',
        'counts_in_score',
        'counts_in_impact',
        'is_safety',
        'order_index',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'counts_in_score' => 'boolean',
            'counts_in_impact' => 'boolean',
            'is_safety' => 'boolean',
            'is_active' => 'boolean',
            'order_index' => 'integer',
        ];
    }
}
