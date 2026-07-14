<?php
namespace Modules\Catalog\app\Models;
use Illuminate\Database\Eloquent\Model;
use Cviebrock\EloquentSluggable\Sluggable;
class Category extends Model{
    use Sluggable; protected $guarded=[];
    public function sluggable():array{return ['slug'=>['source'=>'name']];}
    public function products(){return $this->hasMany(Product::class);}
}
