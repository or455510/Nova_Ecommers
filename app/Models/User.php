<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
class User extends Authenticatable{
    use Notifiable, HasRoles;
    protected $guarded=[];
    protected $hidden=['password','remember_token'];
    public function addresses(){return $this->hasMany(\Modules\Account\app\Models\Address::class);}
    public function orders(){return $this->hasMany(\Modules\Orders\app\Models\Order::class);}
}
