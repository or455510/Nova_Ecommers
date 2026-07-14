<?php
namespace Modules\Admin\app\Http\Controllers;
use Illuminate\Routing\Controller;use Illuminate\Http\Request;use Modules\Catalog\app\Models\Product;use Modules\Catalog\app\Models\Category;use Modules\Orders\app\Models\Order;use Modules\Coupons\app\Models\Coupon;use Modules\Reviews\app\Models\Review;use Modules\Marketers\app\Models\MarketerProfile;
class AdminController extends Controller{
 public function dashboard(){ $products=Product::with('category')->take(5)->get(); $orders=Order::with('items')->latest()->take(10)->get(); $revenue=Order::sum('total_amount'); return view('admin::dashboard',compact('products','orders','revenue')); }
 public function products(){ $items=Product::with('category')->latest()->paginate(50); $cats=Category::all(); return view('admin::products',compact('items','cats')); }
 public function storeProduct(Request $r){
    $data=$r->only('name','slug','sku','price','stock','image_url','description');
    if($r->hasFile('image_file')){
        $file=$r->file('image_file');
        $name=time().'_'.preg_replace('/[^A-Za-z0-9_.-]/','_', $file->getClientOriginalName());
        $file->move(public_path('uploads/products'), $name);
        $data['image_url']='uploads/products/'.$name;
    }
    Product::create($data+['category_id'=>$r->category_id,'is_active'=>1]);
    return back()->with('success','تم حفظ المنتج بنجاح');
 }
 public function deleteProduct($id){ Product::findOrFail($id)->delete(); return back(); }
 public function orders(){ $items=Order::with('items','user')->latest()->paginate(50); return view('admin::orders',compact('items')); }
 public function updateOrder(Request $r,$id){ Order::findOrFail($id)->update(['status'=>$r->status]); return back(); }
 public function deleteOrder($id){ Order::findOrFail($id)->delete(); return back(); }
 public function categories(){ $items=Category::paginate(50); return view('admin::categories',compact('items')); }
 public function storeCategory(Request $r){
    $data=$r->only('name','slug','image_url');
    if($r->hasFile('image_file')){
        $file=$r->file('image_file');
        $name=time().'_'.preg_replace('/[^A-Za-z0-9_.-]/','_', $file->getClientOriginalName());
        $file->move(public_path('uploads/categories'), $name);
        $data['image_url']='uploads/categories/'.$name;
    }
    Category::create($data+['is_active'=>1]);
    return back()->with('success','تم حفظ القسم بنجاح');
 }
 public function deleteCategory($id){ Category::findOrFail($id)->delete(); return back(); }
 public function coupons(){ $items=Coupon::paginate(50); return view('admin::coupons',compact('items')); }
 public function storeCoupon(Request $r){ Coupon::create($r->only('code','name','type','value','minimum_amount')+['status'=>'ACTIVE']); return back(); }
 public function inventory(){ $items=Product::with('category')->paginate(50); return view('admin::inventory',compact('items')); }
 public function updateInventory(Request $r,$id){ Product::findOrFail($id)->update(['stock'=>$r->stock]); return back(); }
 public function analytics(){ $orders=Order::all(); return view('admin::analytics',compact('orders')); }
 public function reviews(){ $items=Review::with('product','user')->paginate(50); return view('admin::reviews',compact('items')); }
 public function marketers(){ $items=MarketerProfile::paginate(50); return view('admin::marketers',compact('items')); }
}
