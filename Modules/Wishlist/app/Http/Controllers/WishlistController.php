<?php
namespace Modules\Wishlist\app\Http\Controllers;use Illuminate\Routing\Controller;use Illuminate\Http\Request;use Modules\Catalog\app\Models\Product;
class WishlistController extends Controller{ public function index(){ $ids=session('wishlist',[]); $items=Product::with('category')->whereIn('id',$ids)->get(); return view('wishlist::index',compact('items')); } public function add(Request $r){$ids=session('wishlist',[]); $ids[]=$r->product_id; session(['wishlist'=>array_unique($ids)]); return back()->with('success','تم تحديث المفضلة');} }
