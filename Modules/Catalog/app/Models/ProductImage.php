<?php
namespace Modules\Catalog\app\Models;
use Illuminate\Database\Eloquent\Model;
class ProductImage extends Model{public $timestamps=false; protected $guarded=[]; public function product(){return $this->belongsTo(Product::class);} }
