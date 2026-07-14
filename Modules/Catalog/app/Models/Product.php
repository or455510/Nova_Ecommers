<?php
namespace Modules\Catalog\app\Models;
use Illuminate\Database\Eloquent\Model;
use Cviebrock\EloquentSluggable\Sluggable;
class Product extends Model{
    use Sluggable; protected $guarded=[];
    protected $casts=['price'=>'decimal:2','compare_at_price'=>'decimal:2','is_featured'=>'boolean','is_active'=>'boolean'];
    public function sluggable():array{return ['slug'=>['source'=>'name']];}
    public function category(){return $this->belongsTo(Category::class);}
    public function images(){return $this->hasMany(ProductImage::class);}
    public function variants(){return $this->hasMany(ProductVariant::class);}
    public function reviews(){return $this->hasMany(\Modules\Reviews\app\Models\Review::class);}
}
