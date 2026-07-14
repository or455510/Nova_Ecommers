<?php
namespace Modules\Orders\app\Models;use Illuminate\Database\Eloquent\Model;class OrderItem extends Model{public $timestamps=false; protected $guarded=[]; public function order(){return $this->belongsTo(Order::class);} public function product(){return $this->belongsTo(\Modules\Catalog\app\Models\Product::class);} }
