<?php
namespace Modules\Auth\app\Http\Controllers;
use Illuminate\Routing\Controller;use Illuminate\Http\Request;use Illuminate\Support\Facades\Auth;use Illuminate\Support\Facades\Hash;use App\Models\User;use Laravel\Socialite\Facades\Socialite;
class AuthController extends Controller{
 public function showLogin(){return view('auth::login',['registerMode'=>false]);}
 public function showRegister(){return view('auth::login',['registerMode'=>true]);}
 public function login(Request $r){$data=$r->validate(['email'=>'required|email','password'=>'required']); if(Auth::attempt($data)){ $r->session()->regenerate(); return redirect()->intended(in_array(Auth::user()->role,['ADMIN','SUPER_ADMIN'])?route('admin.dashboard'):route('home'))->with('success','تم تسجيل الدخول بنجاح');} return back()->withErrors(['email'=>'بيانات الدخول غير صحيحة'])->withInput();}
 public function register(Request $r){$data=$r->validate(['full_name'=>'required|string|max:255','email'=>'required|email|unique:users,email','phone'=>'nullable|string','password'=>'required|confirmed|min:6']); $u=User::create(['full_name'=>$data['full_name'],'name'=>$data['full_name'],'email'=>$data['email'],'phone'=>$data['phone']??null,'password'=>Hash::make($data['password']),'role'=>'CUSTOMER']); Auth::login($u); return redirect()->route('home')->with('success','تم إنشاء الحساب بنجاح');}
 public function logout(Request $r){Auth::logout(); $r->session()->invalidate(); $r->session()->regenerateToken(); return redirect()->route('login');}
 public function google(){return Socialite::driver('google')->redirect();}
 public function googleCallback(){ $g=Socialite::driver('google')->user(); $u=User::firstOrCreate(['email'=>$g->getEmail()],['full_name'=>$g->getName()?:'Google User','name'=>$g->getName(),'password'=>Hash::make(str()->random(32))]); Auth::login($u); return redirect()->route('home');}
}
