<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Assessment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'condition_key',
        'condition_label',
        'symptom_score',
        'symptom_max_score',
        'impact_score',
        'impact_max_score',
        'total_score',
        'mood_score',
        'anxiety_score',
        'burnout_score',
        'severity_level',
        'result_label',
        'result_color',
        'safety_flagged',
        'safety_level',
        'recommendation',
        'result_advice_title',
        'result_tips',
        'answers',
        'general_answers',
        'treatment_answers',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'general_answers' => 'array',
            'treatment_answers' => 'array',
            'result_tips' => 'array',
            'symptom_score' => 'integer',
            'symptom_max_score' => 'integer',
            'impact_score' => 'integer',
            'impact_max_score' => 'integer',
            'total_score' => 'integer',
            'mood_score' => 'integer',
            'anxiety_score' => 'integer',
            'burnout_score' => 'integer',
            'safety_flagged' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
