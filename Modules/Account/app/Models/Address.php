<?php
namespace Modules\Account\app\Models;use Illuminate\Database\Eloquent\Model;class Address extends Model{protected $guarded=[]; protected $casts=['is_default'=>'boolean']; public function user(){return $this->belongsTo(\App\Models\User::class);} }
