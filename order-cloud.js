(() => {
  'use strict';
  const cfg = window.VOWLEE_SUPABASE;
  const form = document.getElementById('orderForm');
  if (!form || !cfg || !window.supabase) return;
  const client = window.supabase.createClient(cfg.url, cfg.publishableKey);
  const filesInput = document.getElementById('photos');
  const status = document.getElementById('formStatus');
  const preview = document.getElementById('photoPreview');
  const packagePrices = {'4':49,'8':99,'12':129};
  const waNumbers = ['918610704653','917092210880'];
  const eventMap = {
    'Birthday':'birthday','Wedding':'wedding','Anniversary':'anniversary',
    'Proposal / Love Story':'proposal','Memories':'love_story','Other celebration':'custom'
  };
  const say = (message, error=false) => {
    status.textContent = message;
    status.style.color = error ? '#9d293b' : '#633047';
  };
  filesInput?.addEventListener('change', () => {
    preview.innerHTML = '';
    [...(filesInput.files || [])].forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const image = document.createElement('img');
      image.alt = file.name;
      image.src = URL.createObjectURL(file);
      preview.appendChild(image);
    });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const count = String(data.get('package') || '');
    const files = [...(filesInput?.files || [])];
    if (!packagePrices[count]) return say('Please choose one of the photo packages.', true);
    if (files.length !== Number(count)) return say(`Your selected package includes ${count} photos. Please select exactly ${count} image files.`, true);
    const allowed = ['image/jpeg','image/png','image/webp'];
    for (const file of files) {
      if (!allowed.includes(file.type)) return say('Only JPG, PNG and WEBP images are accepted.', true);
      if (file.size > 10 * 1024 * 1024) return say(`“${file.name}” is larger than 10 MB. Please choose a smaller image.`, true);
    }
    const sendTo = String(data.get('destination') || waNumbers[0]);
    const waWindow = window.open('about:blank', '_blank');
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Uploading your order…';
    try {
      let { data: authData, error: authError } = await client.auth.getSession();
      if (authError) throw authError;
      if (!authData.session) {
        const anon = await client.auth.signInAnonymously();
        if (anon.error) throw new Error('Customer upload sign-in is not enabled yet. In Supabase, enable Anonymous Sign-Ins under Authentication → Sign In / Providers, then try again.');
      }
      const { data: userData, error: userError } = await client.auth.getUser();
      if (userError || !userData.user) throw userError || new Error('Could not create a secure upload session.');
      const ownerId = userData.user.id;
      const { data: order, error: orderError } = await client.from('orders').insert({
        owner_id: ownerId,
        customer_name: String(data.get('customer')).trim(),
        customer_email: String(data.get('email')).trim(),
        customer_phone: String(data.get('phone')).trim(),
        recipient_name: String(data.get('featured') || '').trim() || null,
        event_type: eventMap[String(data.get('type'))] || 'custom',
        event_date: String(data.get('date') || '') || null,
        language: 'ta-en',
        personal_message: String(data.get('message') || '').trim() || null,
        photo_count: Number(count),
        package_price: packagePrices[count],
        status: 'pending'
      }).select('id,created_at').single();
      if (orderError) throw orderError;
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
        const path = `${ownerId}/${order.id}/${String(index + 1).padStart(2,'0')}-${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await client.storage.from('vowlee-order-photos').upload(path, file, { contentType:file.type, upsert:false });
        if (uploadError) throw uploadError;
        const { error: recordError } = await client.from('order_photos').insert({
          order_id: order.id, storage_path: path, original_filename: file.name,
          content_type: file.type, file_size_bytes: file.size
        });
        if (recordError) throw recordError;
      }
      const lines = [
        'VOWLEE — NEW WEBSITE ORDER', `Order ID: ${order.id}`,
        `Customer: ${data.get('customer')}`, `Email: ${data.get('email')}`,
        `WhatsApp: ${data.get('phone')}`, `Occasion: ${data.get('type')}`,
        `Name(s) to feature: ${data.get('featured') || 'Not provided'}`,
        `Event date: ${data.get('date') || 'Not provided'}`,
        `Package: ${count} photos — ₹${packagePrices[count]}`,
        `Photos uploaded: ${files.length} (stored securely in VOWLEE admin dashboard)`,
        `Message: ${data.get('message') || 'Not provided'}`,
        'Please review this order in the VOWLEE admin dashboard.'
      ];
      const waUrl = `https://wa.me/${sendTo}?text=${encodeURIComponent(lines.join('\n'))}`;
      if (waWindow) waWindow.location.href = waUrl;
      else window.location.href = waUrl;
      say(`Order submitted successfully. Order ID: ${order.id}. Your ${files.length} photos are now stored in VOWLEE. WhatsApp is opening with the order details; review and press Send.`);
      form.reset();
      preview.innerHTML = '';
    } catch (error) {
      if (waWindow) waWindow.close();
      console.error('VOWLEE order submission:', error);
      say(error.message || 'Your order could not be submitted. Please check your connection and try again.', true);
    } finally {
      submit.disabled = false;
      submit.textContent = 'Upload photos & send order ↗';
    }
  });
})();
