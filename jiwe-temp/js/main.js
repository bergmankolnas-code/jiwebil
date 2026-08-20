document.addEventListener('DOMContentLoaded',function(){
  const navButtons = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.tab-content');

  function show(target){
    sections.forEach(s=>{ if(s.id===target) s.classList.remove('hidden'); else s.classList.add('hidden'); });
    navButtons.forEach(b=>b.classList.toggle('active', b.dataset.target===target));
  }

  navButtons.forEach(btn=>{
    btn.addEventListener('click', ()=> show(btn.dataset.target));
  });

  // Boka-knappar leder till Kontakt och fyller ett kort meddelande
  document.querySelectorAll('.book-btn').forEach(b=>{
    b.addEventListener('click', ()=>{
      show('contact');
      const msg = `Intresse för: ${b.parentElement.querySelector('h4').innerText} - Vänligen ange datum och önskemål.`;
      const textarea = document.querySelector('textarea[name="message"]');
      if(textarea) textarea.value = msg;
      const nameInput = document.querySelector('input[name="name"]');
      if(nameInput) nameInput.focus();
    });
  });

  const form = document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      alert('Tack — ditt meddelande skickades (demo). Vi kontaktar dig snart.');
      form.reset();
      show('home');
    });
  }

  // Hämta bilder från backend (/api/photos)
  const galleryEl = document.getElementById('gallery');
  if(galleryEl){
    fetch('/api/photos').then(r=>{
      if(!r.ok) throw new Error('Network response not ok');
      return r.json();
    }).then(data=>{
      galleryEl.innerHTML = '';
      if(!data.photos || data.photos.length===0){ galleryEl.innerText = 'Inga bilder hittades.'; return; }
      data.photos.forEach(p=>{
        const card = document.createElement('div'); card.className='photocard';
        const a = document.createElement('a'); a.href = p.link || '#'; a.target = '_blank';
        const img = document.createElement('img'); img.src = p.src; img.alt = p.caption || '';
        a.appendChild(img); card.appendChild(a); galleryEl.appendChild(card);
      });
    }).catch(err=>{ console.warn(err); galleryEl.innerText = 'Kunde inte ladda bilder.' });
  }
});
