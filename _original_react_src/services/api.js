export const RAW_API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
export const API_BASE = RAW_API_BASE.replace(/\/$/, '');
export const API_ORIGIN = API_BASE.replace(/\/api\/v1\/?$/, '');
const TOKEN_KEYS = ['accessToken', 'token', 'jwt', 'GALAL_ACCESS_TOKEN'];

export function getToken(){
  for (const k of TOKEN_KEYS){ const v = localStorage.getItem(k); if(v) return v; }
  return '';
}
export function setSession(data){
  const token = data?.accessToken || data?.token || data?.data?.accessToken || data?.data?.token;
  const user = data?.user || data?.data?.user || data?.data?.profile || data?.profile;
  if(token){ localStorage.setItem('accessToken', token); localStorage.setItem('token', token); }
  if(user && typeof user === 'object') localStorage.setItem('user', JSON.stringify(user));
  return { token, user };
}
export function getStoredUser(){ try{return JSON.parse(localStorage.getItem('user')||'null')}catch{return null} }
export function clearSession(){ TOKEN_KEYS.forEach(k=>localStorage.removeItem(k)); localStorage.removeItem('user'); }

export async function request(path, options={}){
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
  const token = getToken();
  const headers = {
    Accept: 'application/json',
    ...(options.body instanceof FormData ? {} : {'Content-Type':'application/json'}),
    ...(token ? {Authorization:`Bearer ${token}`} : {}),
    ...(options.headers || {})
  };
  let body = options.body;
  if(body && typeof body !== 'string' && !(body instanceof FormData)) body = JSON.stringify(body);
  const res = await fetch(url, { credentials:'include', ...options, headers, body });
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { message:text }; }
  if(!res.ok){
    const err = new Error(data?.message || data?.error || `Request failed ${res.status}`);
    err.status = res.status; err.response = data; err.url = url; throw err;
  }
  setSession(data);
  return data;
}

export function unwrapData(payload){ return payload?.data?.data ?? payload?.data?.result ?? payload?.result ?? payload?.data ?? payload; }
export function unwrapList(payload,key){
  const data = unwrapData(payload);
  if(Array.isArray(data)) return data;
  if(Array.isArray(data?.[key])) return data[key];
  if(Array.isArray(payload?.[key])) return payload[key];
  const keys=['items','products','categories','orders','coupons','reviews','marketers','addresses','wishlist','cartItems','rows','data'];
  for(const k of keys){ if(Array.isArray(data?.[k])) return data[k]; if(Array.isArray(payload?.[k])) return payload[k]; }
  if(data && typeof data==='object'){ for(const v of Object.values(data)){ if(Array.isArray(v)) return v; } }
  return [];
}
export function getErrorMessage(error){ return error?.response?.message || error?.response?.error || error?.message || 'حدث خطأ غير متوقع'; }
export async function tryMany(calls){ let last; for(const c of calls){ try{return await c()}catch(e){last=e} } throw last || new Error('تعذر تنفيذ العملية'); }

function productIdOf(productOrId){ return typeof productOrId === 'object' ? (productOrId.id || productOrId.productId || productOrId.slug) : productOrId; }
function dispatchCart(){ window.dispatchEvent(new Event('galal-cart-updated')); }
function dispatchAdmin(){ window.dispatchEvent(new Event('galal-admin-updated')); }

export const api = {
  health:()=>request('/health'),
  me:()=>request('/auth/me'),
  login:(body)=>request('/auth/login',{method:'POST',body}),
  register:(body)=>request('/auth/register',{method:'POST',body}),
  logout:()=>request('/auth/logout',{method:'POST'}).catch(()=>{}),
  googleUrl:()=>`${API_BASE}/auth/google`,

  products:(q='')=>request(`/products${q}`),
  product:(slug)=>tryMany([()=>request(`/products/${encodeURIComponent(slug)}`),()=>request(`/products/slug/${encodeURIComponent(slug)}`),()=>request(`/products?id=${encodeURIComponent(slug)}`)]),
  categories:()=>request('/categories'),

  cart:()=>request('/cart'),
  addCart:async(productOrId, quantity=1, variantId)=>{
    const productId = productIdOf(productOrId);
    const r = await tryMany([
      ()=>request('/cart/items',{method:'POST',body:{productId,quantity,variantId}}),
      ()=>request('/cart',{method:'POST',body:{productId,quantity,variantId}}),
      ()=>request('/cart/add',{method:'POST',body:{product_id:productId,productId,quantity,qty:quantity,variant_id:variantId,variantId}})
    ]);
    dispatchCart(); return r;
  },
  updateCart:async(itemId,quantity)=>{const r=await tryMany([()=>request(`/cart/items/${itemId}`,{method:'PATCH',body:{quantity}}),()=>request(`/cart/${itemId}`,{method:'PATCH',body:{quantity}}),()=>request(`/cart/items/${itemId}`,{method:'PUT',body:{quantity}})]);dispatchCart();return r;},
  removeCart:async(itemId)=>{const r=await tryMany([()=>request(`/cart/items/${itemId}`,{method:'DELETE'}),()=>request(`/cart/${itemId}`,{method:'DELETE'})]);dispatchCart();return r;},
  clearCart:async()=>{const r=await request('/cart',{method:'DELETE'});dispatchCart();return r;},
  applyCoupon:(code)=>tryMany([()=>request('/cart/coupon',{method:'POST',body:{code}}),()=>request('/coupons/apply',{method:'POST',body:{code}})]),

  wishlist:()=>request('/wishlist'),
  addWishlist:(productId)=>tryMany([()=>request('/wishlist/items',{method:'POST',body:{productId}}),()=>request('/wishlist',{method:'POST',body:{productId}}),()=>request(`/wishlist/${productId}`,{method:'POST'})]),
  removeWishlist:(productId)=>tryMany([()=>request(`/wishlist/items/${productId}`,{method:'DELETE'}),()=>request(`/wishlist/${productId}`,{method:'DELETE'})]),

  orders:()=>tryMany([()=>request('/orders/my'),()=>request('/orders'),()=>request('/users/orders')]),
  createOrder:async(body)=>{
    const checkoutBody={addressId:body.addressId||'',couponCode:body.couponCode||body.coupon||'',paymentMethod:body.paymentMethod||'cash_on_delivery',notes:body.notes||'',marketerCode:body.marketerCode||''};
    const r=await tryMany([()=>request('/orders/checkout',{method:'POST',body:checkoutBody}),()=>request('/orders',{method:'POST',body})]);
    dispatchCart();return r;
  },
  cancelOrder:(id)=>request(`/orders/${id}/cancel`,{method:'PATCH'}),

  addresses:()=>request('/addresses'),
  createAddress:(body)=>request('/addresses',{method:'POST',body}),
  deleteAddress:(id)=>request(`/addresses/${id}`,{method:'DELETE'}),
  setDefaultAddress:(id)=>request(`/addresses/${id}/default`,{method:'PATCH'}),

  newsletter:(email)=>tryMany([()=>request('/newsletter',{method:'POST',body:{email}}),()=>request('/newsletter/subscribe',{method:'POST',body:{email}})]),
  contact:(body)=>tryMany([()=>request('/contact',{method:'POST',body}),()=>request('/support/contact',{method:'POST',body})]),

  adminStats:()=>tryMany([()=>request('/analytics/dashboard'),()=>request('/analytics'),()=>request('/admin/dashboard')]),
  adminProducts:()=>tryMany([()=>request('/products?limit=100'),()=>request('/admin/products')]),
  createProduct:async(b)=>{const r=await tryMany([()=>request('/products',{method:'POST',body:b}),()=>request('/admin/products',{method:'POST',body:b})]);dispatchAdmin();return r;},
  updateProduct:async(id,b)=>{const r=await tryMany([()=>request('/products/'+id,{method:'PATCH',body:b}),()=>request('/admin/products/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteProduct:async(id)=>{const r=await tryMany([()=>request('/products/'+id,{method:'DELETE'}),()=>request('/admin/products/'+id,{method:'DELETE'})]);dispatchAdmin();return r;},

  adminOrders:()=>tryMany([()=>request('/orders?limit=100'),()=>request('/admin/orders'),()=>request('/orders/my')]),
  updateOrder:async(id,b)=>{const r=await tryMany([()=>request('/orders/'+id,{method:'PATCH',body:b}),()=>request('/admin/orders/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteOrder:async(id)=>{const r=await tryMany([()=>request('/orders/'+id,{method:'DELETE'}),()=>request('/admin/orders/'+id,{method:'DELETE'})]);dispatchAdmin();return r;},

  adminCategories:()=>tryMany([()=>request('/categories?limit=100'),()=>request('/admin/categories')]),
  createCategory:async(b)=>{const r=await tryMany([()=>request('/categories',{method:'POST',body:b}),()=>request('/admin/categories',{method:'POST',body:b})]);dispatchAdmin();return r;},
  updateCategory:async(id,b)=>{const r=await tryMany([()=>request('/categories/'+id,{method:'PATCH',body:b}),()=>request('/admin/categories/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteCategory:async(id)=>{const r=await tryMany([()=>request('/categories/'+id,{method:'DELETE'}),()=>request('/admin/categories/'+id,{method:'DELETE'})]);dispatchAdmin();return r;},

  adminCoupons:()=>tryMany([()=>request('/coupons'),()=>request('/admin/coupons')]),
  createCoupon:async(b)=>{const r=await tryMany([()=>request('/coupons',{method:'POST',body:b}),()=>request('/admin/coupons',{method:'POST',body:b})]);dispatchAdmin();return r;},
  updateCoupon:async(id,b)=>{const r=await tryMany([()=>request('/coupons/'+id,{method:'PATCH',body:b}),()=>request('/admin/coupons/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteCoupon:async(id)=>{const r=await tryMany([()=>request('/coupons/'+id,{method:'DELETE'}),()=>request('/admin/coupons/'+id,{method:'DELETE'})]);dispatchAdmin();return r;},

  adminInventory:()=>tryMany([()=>request('/inventory'),()=>request('/products?limit=100')]),
  updateInventory:async(id,stock)=>{const r=await tryMany([()=>request('/inventory/'+id,{method:'PATCH',body:{stock:Number(stock)}}),()=>request('/products/'+id,{method:'PATCH',body:{stock:Number(stock)}})]);dispatchAdmin();return r;},

  adminReviews:()=>tryMany([()=>request('/reviews'),()=>request('/admin/reviews')]),
  updateReview:async(id,b)=>{const r=await tryMany([()=>request('/reviews/'+id,{method:'PATCH',body:b}),()=>request('/admin/reviews/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteReview:async(id)=>{const r=await tryMany([()=>request('/reviews/'+id,{method:'DELETE'}),()=>request('/admin/reviews/'+id,{method:'DELETE'})]);dispatchAdmin();return r;},

  adminMarketers:()=>tryMany([()=>request('/marketers'),()=>request('/analytics/marketers'),()=>request('/admin/marketers')]),
  createMarketer:async(b)=>{const r=await tryMany([()=>request('/marketers',{method:'POST',body:b}),()=>request('/admin/marketers',{method:'POST',body:b})]);dispatchAdmin();return r;},
  updateMarketer:async(id,b)=>{const r=await tryMany([()=>request('/marketers/'+id,{method:'PATCH',body:b}),()=>request('/admin/marketers/'+id,{method:'PATCH',body:b})]);dispatchAdmin();return r;},
  deleteMarketer:async(id)=>{const r=await tryMany([()=>request('/marketers/'+id,{method:'DELETE'}),()=>request('/admin/marketers/'+id,{method:'DELETE'})]);dispatchAdmin();return r;}
};
