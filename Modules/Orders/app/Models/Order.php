<?php
namespace Modules\Orders\app\Models;use Illuminate\Database\Eloquent\Model;class Order extends Model{protected $guarded=[]; public function items(){return $this->hasMany(OrderItem::class);} public function user(){return $this->belongsTo(\App\Models\User::class);} public function address(){return $this->belongsTo(\Modules\Account\app\Models\Address::class);} }
