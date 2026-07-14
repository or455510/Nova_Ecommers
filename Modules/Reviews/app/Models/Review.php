<?php
namespace Modules\Reviews\app\Models;use Illuminate\Database\Eloquent\Model;class Review extends Model{protected $guarded=[]; public function product(){return $this->belongsTo(\Modules\Catalog\app\Models\Product::class);} public function user(){return $this->belongsTo(\App\Models\User::class);} }
