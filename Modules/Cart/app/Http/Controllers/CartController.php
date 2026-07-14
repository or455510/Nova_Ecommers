<?php
namespace Modules\Cart\app\Http\Controllers;
use Illuminate\Routing\Controller;use Illuminate\Http\Request;use Modules\Catalog\app\Models\Product;
class CartController extends Controller{
 private function items(){ $cart=session('cart',[]); $products=Product::with('category')->whereIn('id',array_keys($cart))->get(); return $products->map(function($p)use($cart){$p->cart_qty=$cart[$p->id]['quantity']??1; return $p;});}
 public function index(){ $items=$this->items(); return view('cart::index',compact('items'));}
 public function add(Request $r){$id=$r->product_id; $cart=session('cart',[]); $cart[$id]=['quantity'=>($cart[$id]['quantity']??0)+(int)($r->quantity?:1)]; session(['cart'=>$cart]); return back()->with('success','تمت إضافة المنتج للسلة');}
 public function update(Request $r,$id){$cart=session('cart',[]); if(isset($cart[$id]))$cart[$id]['quantity']=max(1,(int)$r->quantity); session(['cart'=>$cart]); return back();}
 public function remove($id){$cart=session('cart',[]); unset($cart[$id]); session(['cart'=>$cart]); return back();}
 public function clear(){session()->forget('cart'); return back();}
}
