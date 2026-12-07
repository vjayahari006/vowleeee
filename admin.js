(() => {
 'use strict';
 const cfg=window.VOWLEE_SUPABASE;
 if(!cfg||!window.supabase)return;
 const db=window.supabase.createClient(cfg.url,cfg.publishableKey);
 const $=id=>document.getElementById(id);
 const loginPanel=$('loginPanel'),dashboardPanel=$('dashboardPanel');
 const say=(id,msg)=>{$(id).textContent=msg;};
 const eventLabels={birthday:'Birthday',wedding:'Wedding',proposal:'Proposal',anniversary:'Anniversary',love_story:'Memories / Love Story',custom:'Custom'};
 $('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();const email=$('adminEmail').value.trim().toLowerCase();
  if(email!=='massjayahari@gmail.com'){say('loginStatus','This email is not authorised for VOWLEE admin access.');return;}
  say('loginStatus','Sending a secure sign-in link…');
  const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});
  say('loginStatus',error?error.message:'Check massjayahari@gmail.com for the secure VOWLEE sign-in link. Open the link on this device to continue.');
 });
 $('refreshBtn').addEventListener('click',loadOrders);
 $('logoutBtn').addEventListener('click',async()=>{await db.auth.signOut();location.reload();});
 async function loadOrders(){
  say('dashboardStatus','Loading orders…');
  const {data:orders,error}=await db.from('orders').select('*').order('created_at',{ascending:false}).limit(100);
  if(error){say('dashboardStatus',error.message);return;}
  const body=$('ordersBody');body.innerHTML='';
  if(!orders.length){say('dashboardStatus','No customer orders yet. New orders will appear here after successful upload.');return;}
  say('dashboardStatus',`${orders.length} most recent order(s) loaded. Photo links are private and expire after 1 hour.`);
  for(const order of orders){
   const {data:photos}=await db.from('order_photos').select('*').eq('order_id',order.id).order('created_at');
   const links=[];
   for(const photo of (photos||[])){
    const {data:signed}=await db.storage.from('vowlee-order-photos').createSignedUrl(photo.storage_path,3600);
    if(signed?.signedUrl)links.push(`<a href="${signed.signedUrl}" target="_blank" rel="noopener">${escapeHtml(photo.original_filename||'Open photo')}</a>`);
   }
   const tr=document.createElement('tr');
   tr.innerHTML=`<td data-label="Order"><b>${escapeHtml(order.id.slice(0,8).toUpperCase())}</b><div class="order-meta">${new Date(order.created_at).toLocaleString()}</div></td>
   <td data-label="Customer"><b>${escapeHtml(order.customer_name)}</b><div class="order-meta">${escapeHtml(order.customer_phone)}<br>${escapeHtml(order.customer_email||'')}<br>${escapeHtml(order.recipient_name||'')}</div><div class="order-meta">${escapeHtml(order.personal_message||'')}</div></td>
   <td data-label="Celebration">${escapeHtml(eventLabels[order.event_type]||order.event_type)}<div class="order-meta">${escapeHtml(order.event_date||'Date not set')}</div></td>
   <td data-label="Package">${order.photo_count} photos<div class="order-meta">₹${order.package_price}</div></td>
   <td data-label="Photos"><div class="photo-list">${links.join('')||'No photo files found'}</div></td>
   <td data-label="Status"><select data-order="${order.id}" aria-label="Order status"><option value="pending">Pending</option><option value="paid">Paid</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td>`;
   body.appendChild(tr);tr.querySelector('select').value=order.status;
  }
  body.querySelectorAll('select[data-order]').forEach(sel=>sel.addEventListener('change',async()=>{
   const {error}=await db.from('orders').update({status:sel.value,updated_at:new Date().toISOString()}).eq('id',sel.dataset.order);
   if(error){say('dashboardStatus',`Could not update status: ${error.message}`);return;}
   say('dashboardStatus','Order status updated.');
  }));
 }
 function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 async function boot(){
  const {data:{session}}=await db.auth.getSession();
  if(!session)return;
  const {data:userData}=await db.auth.getUser();
  const email=(userData.user?.email||'').toLowerCase();
  if(email!=='massjayahari@gmail.com'){await db.auth.signOut();say('loginStatus','This account is not authorised for VOWLEE admin access.');return;}
  const {data:admin,error}=await db.from('admin_users').select('user_id').eq('user_id',userData.user.id).maybeSingle();
  if(error||!admin){say('loginStatus','Admin membership is not active yet. Sign in once using the approved email. If this persists, run the admin bootstrap SQL in SETUP_SUPABASE.sql.');return;}
  loginPanel.classList.add('hidden');dashboardPanel.classList.remove('hidden');$('refreshBtn').classList.remove('hidden');$('logoutBtn').classList.remove('hidden');$('adminIdentity').textContent=`Signed in as ${email}`;
  await loadOrders();
 }
 db.auth.onAuthStateChange(()=>{setTimeout(boot,0);});
 boot();
})();
