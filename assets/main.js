
const hamb=document.querySelector('.hamb');const mob=document.querySelector('.mobile');if(hamb&&mob){const line=document.createElement('span');line.setAttribute('aria-hidden','true');hamb.appendChild(line);hamb.setAttribute('aria-expanded','false');hamb.addEventListener('click',()=>{const isOpen=mob.classList.toggle('open');hamb.setAttribute('aria-expanded',String(isOpen));document.body.classList.toggle('menu-open',isOpen)});document.addEventListener('click',(event)=>{if(!event.target.closest('.nav')&&mob.classList.contains('open')){mob.classList.remove('open');hamb.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open')}});document.addEventListener('keydown',(event)=>{if(event.key==='Escape'&&mob.classList.contains('open')){mob.classList.remove('open');hamb.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');hamb.focus()}});mob.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mob.classList.remove('open');hamb.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open')}));}
const obs=new IntersectionObserver((entries)=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');obs.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));


// V15 scroll polish
(function(){
  const line=document.createElement('div');
  line.className='scroll-line';
  document.body.appendChild(line);
  const nav=document.querySelector('.nav');
  function onScroll(){
    const h=document.documentElement.scrollHeight-window.innerHeight;
    const p=h>0?(window.scrollY/h)*100:0;
    line.style.width=p+'%';
    if(nav) nav.classList.toggle('scrolled', window.scrollY>20);
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
})();

window.addEventListener('scroll',()=>{const n=document.querySelector('.nav'); if(n) n.classList.toggle('scrolled', window.scrollY>8);});

// Direct inquiry form submission to SCIENWAVE email without opening user's mail app.
(function(){
  const forms = document.querySelectorAll('.inquiry-form');
  if(!forms.length) return;

  forms.forEach(function(form){
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const originalText = button ? button.textContent : 'Submit Inquiry';

    form.addEventListener('submit', async function(event){
      event.preventDefault();
      if(status) status.textContent = 'Submitting securely... Please wait for confirmation.';
      if(button){ button.disabled = true; button.textContent = 'Sending...'; }

      try{
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if(!response.ok) throw new Error('Submission failed');

        form.reset();
        if(status) status.textContent = 'Submission received. Thank you for taking a thoughtful step with Scienwave.';
        const pop=document.createElement('div');
        pop.className='success-pop';
        pop.innerHTML='<strong>Submission received with care.</strong><p>Thank you for taking a meaningful step with SCIENWAVE. Your details will be reviewed thoughtfully. Shortlisted applicants or relevant inquiries will be contacted through official channels.</p>';
        document.body.appendChild(pop);
        requestAnimationFrame(()=>pop.classList.add('show'));
        setTimeout(()=>{pop.classList.remove('show'); setTimeout(()=>pop.remove(),300)},4200);
        if(button) button.textContent = 'Submitted';
        setTimeout(()=>{
          if(button){ button.disabled = false; button.textContent = originalText; }
        }, 1800);
      }catch(error){
        if(status) status.textContent = 'Could not send right now. Please try again or contact SCIENWAVE directly.';
        if(button){ button.disabled = false; button.textContent = originalText; }
      }
    });
  });
})();


// Premium career-card navigation feedback
(function(){
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    anchor.addEventListener('click',function(){
      const id=this.getAttribute('href');
      if(!id || id.length<2) return;
      const target=document.querySelector(id);
      if(!target) return;
      setTimeout(function(){
        target.classList.add('target-flash');
        setTimeout(function(){target.classList.remove('target-flash');},1300);
      },450);
    });
  });
})();

// Premium careers navigation feedback
(function(){
  const cards = document.querySelectorAll('.premium-role-grid .career-role-card');
  cards.forEach(card => {
    card.addEventListener('click', function(){
      cards.forEach(c => c.classList.remove('is-selected'));
      this.classList.add('is-selected');
      const label = this.getAttribute('data-track') || 'Selected track';
      this.setAttribute('aria-label', label + ' selected. Opening details.');
    });
  });
})();


// Animated counters for trust and impact sections
(function(){
  const counters = document.querySelectorAll('.count-up');
  if(!counters.length) return;
  const run = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();
    function tick(now){
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      el.textContent = value + suffix;
      if(progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        run(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, {threshold:.45});
  counters.forEach(el=>io.observe(el));
})();

// Careers accordion: keep detail sections clean by opening only one item per group.
(function(){
  document.querySelectorAll('.career10-accordion, .career10-faqgrid').forEach(function(group){
    group.addEventListener('toggle', function(event){
      const item = event.target;
      if(item.tagName !== 'DETAILS' || !item.open) return;
      group.querySelectorAll('details[open]').forEach(function(other){
        if(other !== item) other.removeAttribute('open');
      });
    }, true);
  });
})();


// Certificate Verification System
// Vercel/static-site compatible PDF verification.
// Upload every issued certificate PDF inside the website root folder: /certificates/
// Example: certificates/SWT-AI-001.pdf
// Student enters: SWT-AI-001
(function(){
  const form = document.getElementById('certificateForm');
  const result = document.getElementById('certificateResult');
  const input = document.getElementById('certificateRef');
  if(!form || !result || !input) return;

  function normalizeRef(value){
    return String(value || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '');
  }

  function originalRef(value){
    return String(value || '').trim();
  }

  function isValidRef(ref){
    return /^[A-Z0-9_-]{3,80}$/.test(ref);
  }

  function escapeHtml(value){
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function encodeFilePath(folder, filename, absolute){
    const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
    const safeName = encodeURIComponent(filename);
    return (absolute ? '/' : '') + cleanFolder + '/' + safeName;
  }

  function showChecking(){
    result.innerHTML =
      '<div class="certificate-empty">' +
        '<strong>Checking certificate...</strong>' +
        '<span>Please wait while we verify the Reference ID.</span>' +
      '</div>';
  }

  function showInvalid(){
    result.innerHTML =
      '<div class="certificate-error">' +
        '<strong>Invalid Reference ID format.</strong>' +
        '<span>Use only letters, numbers, hyphen or underscore. Example format: SWT-AI-001.</span>' +
      '</div>';
  }

  function showNotFound(ref){
    result.innerHTML =
      '<div class="certificate-error certificate-public-error">' +
        '<strong>Certificate Not Found</strong>' +
        '<span>The certificate reference ID entered could not be verified. Please check the Reference ID and try again.</span>' +
        '<span>If you require assistance, contact Scienwave Technologies support.</span>' +
        '<div class="certificate-actions">' +
          '<a class="certificate-download secondary" href="https://wa.me/919150173599?text=Hello%20Scienwave%20Technologies,%20I%20need%20help%20with%20certificate%20verification." target="_blank" rel="noopener noreferrer">Contact Scienwave</a>' +
        '</div>' +
      '</div>';
  }

  function showFound(ref, fileUrl){
    result.innerHTML =
      '<div class="verified-badge">✓ Verified Certificate Found</div>' +
      '<div class="certificate-detail-grid single-certificate-grid">' +
        '<div class="certificate-detail">' +
          '<span>Reference ID</span>' +
          '<strong>' + escapeHtml(ref) + '</strong>' +
        '</div>' +
        '<div class="certificate-detail">' +
          '<span>Verification Status</span>' +
          '<strong>Official certificate copy available</strong>' +
        '</div>' +
      '</div>' +
      '<div class="certificate-actions">' +
        '<a class="certificate-download" href="' + fileUrl + '" target="_blank" rel="noopener noreferrer" download>Download Certificate</a>' +
        '<a class="certificate-download secondary" href="' + fileUrl + '" target="_blank" rel="noopener noreferrer">View Certificate</a>' +
      '</div>' +
      '<p class="certificate-note">Verified using the certificate PDF stored in Scienwave Technologies\' official certificate directory.</p>';
  }

  async function certificateExists(url){
    const cacheFreeUrl = url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now();

    try{
      const headResponse = await fetch(cacheFreeUrl, { method:'HEAD', cache:'no-store' });
      if(headResponse.ok) return true;
      if(headResponse.status === 404) return false;
    }catch(error){
      // Some environments block HEAD. Fallback to GET below.
    }

    try{
      const getResponse = await fetch(cacheFreeUrl, { method:'GET', cache:'no-store' });
      return getResponse.ok;
    }catch(error){
      return false;
    }
  }

  function buildCertificateCandidates(rawValue){
    const raw = originalRef(rawValue);
    const clean = normalizeRef(rawValue);

    const folders = [
      'certificates',      // recommended folder
      'certificate',       // accepted fallback
      'certification',     // accepted fallback if user names folder certification
      'certifications',    // accepted fallback
      'public/certificates'
    ];

    const names = new Set();
    [raw, clean].forEach(function(base){
      if(!base) return;
      names.add(base + '.pdf');
      names.add(base + ' .pdf');       // supports accidental space before .pdf
      names.add(base.replace(/\s+/g, '') + '.pdf');
      names.add(base.toLowerCase() + '.pdf');
      names.add(base.toLowerCase() + ' .pdf');
      names.add(base.toUpperCase() + '.pdf');
      names.add(base.toUpperCase() + ' .pdf');
    });

    const urls = [];
    folders.forEach(function(folder){
      names.forEach(function(filename){
        // Relative path works in local preview and on Vercel when this HTML file is at site root.
        urls.push(encodeFilePath(folder, filename, false));
        // Absolute path works on deployed domain root.
        urls.push(encodeFilePath(folder, filename, true));
      });
    });

    return [...new Set(urls)];
  }

  form.addEventListener('submit', async function(event){
    event.preventDefault();

    const rawValue = input.value;
    const ref = normalizeRef(rawValue);
    input.value = ref;

    if(!ref) return;
    if(!isValidRef(ref)){
      showInvalid();
      return;
    }

    showChecking();

    const certificateCandidates = buildCertificateCandidates(rawValue);
    let matchedFileUrl = '';

    for(const fileUrl of certificateCandidates){
      const exists = await certificateExists(fileUrl);
      if(exists){
        matchedFileUrl = fileUrl;
        break;
      }
    }

    if(matchedFileUrl){
      showFound(ref, matchedFileUrl);
    }else{
      showNotFound(ref);
    }
  });
})();

