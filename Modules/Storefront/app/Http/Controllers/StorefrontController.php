<?php
namespace Modules\Storefront\app\Http\Controllers;
use Illuminate\Routing\Controller;use Illuminate\Http\Request;use Modules\Catalog\app\Models\Product;use Modules\Catalog\app\Models\Category;
class StorefrontController extends Controller{
 public function home(){ $cats=Category::orderBy('sort_order')->get(); $products=Product::with('category')->where('is_active',1)->latest()->take(12)->get(); $best=Product::with('category')->orderByDesc('is_featured')->orderByDesc('featured_order')->take(12)->get(); return view('storefront::home',compact('cats','products','best')); }
 public function products(Request $r){ $q=Product::with('category')->where('is_active',1); if($r->search)$q->where('name','like','%'.$r->search.'%'); if($r->category)$q->whereHas('category',fn($x)=>$x->where('slug',$r->category)->orWhere('id',$r->category)); match($r->sort){'price_asc'=>$q->orderBy('price'),'price_desc'=>$q->orderByDesc('price'),'popular'=>$q->orderByDesc('is_featured')->orderByDesc('featured_order'),default=>$q->latest()}; $products=$q->paginate(24); $cats=Category::orderBy('sort_order')->get(); return view('storefront::products',compact('products','cats')); }
 public function best(){ $products=Product::with('category')->orderByDesc('is_featured')->orderByDesc('featured_order')->paginate(24); $cats=Category::orderBy('sort_order')->get(); $best=true; return view('storefront::products',compact('products','cats','best')); }
 public function show($slug){ $product=Product::with(['category','images','variants'])->where('slug',$slug)->firstOrFail(); $related=Product::with('category')->where('id','!=',$product->id)->take(4)->get(); return view('storefront::product-details',compact('product','related')); }
 public function page($type='about'){ return view('storefront::static',compact('type')); }
 public function newsletter(Request $r){ return back()->with('success','تم الاشتراك في النشرة البريدية بنجاح'); }
}
