// services.js
// Exposes Services namespace with helpers for stay/meals/laundry pages.
// This file expects modal markup (same IDs) + script.js functions already loaded (so alert/modal callback uses showModal/hideModal).

const Services = (function(){
  // helper to create image URLs (picsum placeholder with seed)
  function imgURL(seed, w=900, h=600){
    return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
  }

  // reveal animation using IntersectionObserver
  function watchReveal(containerSelector){
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12});
    document.querySelectorAll(containerSelector + ' > *').forEach(el=>{
      observer.observe(el);
    });
  }

  // Generic card element for stay (PG/Flat)
  function createStayCard(item){
    const div = document.createElement('article');
    div.className = 'stay-card';
    div.innerHTML = `
      <img class="stay-thumb" src="${item.img}" alt="${item.title}">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <h3 style="margin:0;font-size:16px">${item.title}</h3>
          <div class="pill">₹${item.price.toLocaleString()}/mo</div>
        </div>
        <p class="muted" style="margin:8px 0">${item.location} • ${item.dist} km from campus</p>
        <p style="font-weight:600;margin:8px 0 12px">${item.desc}</p>
        <div style="display:flex;gap:8px">
          <button class="btn btn-primary small-book">Book Demo</button>
          <button class="btn btn-ghost small-more">Details</button>
        </div>
      </div>
    `;
    // handlers
    div.querySelector('.small-more').addEventListener('click', ()=>{
      showModal(item.title, `<p><b>Price:</b> ₹${item.price.toLocaleString()} / month</p>
        <p><b>Location:</b> ${item.location} • ${item.dist} km from campus</p>
        <p style="margin-top:8px">${item.long || 'Student-friendly PG with amenities & verified reviews.'}</p>
        <img src="${item.img}" style="width:100%;border-radius:10px;margin-top:10px;">`, 'Request Demo', ()=>alert('Demo request sent (demo)!'));
    });
    div.querySelector('.small-book').addEventListener('click', ()=>{
      showModal('Request Demo', `<p>Request a demo for <strong>${item.title}</strong></p>
        <label style="display:block;margin:8px 0 4px;color:#666">Your name</label>
        <input id="m_name" style="width:100%;padding:10px;border-radius:8px;border:1px solid #eee;margin-bottom:8px;">
        <label style="display:block;margin:8px 0 4px;color:#666">Phone / Email</label>
        <input id="m_contact" style="width:100%;padding:10px;border-radius:8px;border:1px solid #eee;margin-bottom:8px;">`, 'Send', ()=>{
          const nm = document.getElementById('m_name')?.value || '';
          const ct = document.getElementById('m_contact')?.value || '';
          if(!nm || !ct){ alert('Please enter name and contact'); return; }
          alert(`Demo requested for ${item.title} — ${nm} • ${ct} (demo)`);
        });
    });

    return div;
  }

  // render stay list
  function renderStay(containerId, opts){
    const cont = document.getElementById(containerId);
    if(!cont) return;
    cont.innerHTML = '';

    const items = [];
    // Generate PGs (opts.pgCount) and Flats (opts.flatsCount) as data
    for(let i=1;i<=opts.pgCount;i++){
      items.push({
        type: 'pg',
        title: `PG ${i} • Student Home`,
        price: 4500 + Math.floor(Math.random()*4000),
        location: ['Demo Campus', 'North Gate', 'East Colony', 'City Center'][i%4],
        dist: (1 + Math.random()*4).toFixed(1),
        img: imgURL('pg-'+i, 900, 600),
        desc: 'Shared / single rooms, mess available, WiFi & laundry nearby.'
      });
    }
    for(let j=1;j<=opts.flatsCount;j++){
      const k = j + 100;
      items.push({
        type: 'flat',
        title: `Flat ${j} • Cozy Apartment`,
        price: 8000 + Math.floor(Math.random()*7000),
        location: ['Lake View', 'Green Park', 'Old Town', 'Near University'][j%4],
        dist: (0.5 + Math.random()*6).toFixed(1),
        img: imgURL('flat-'+j, 900, 600),
        desc: '1/2 BHK options ideal for students or small groups.'
      });
    }

    // default view show all PGs first or filter applied by tabs
    items.forEach(it=>{
      const card = createStayCard(it);
      cont.appendChild(card);
    });

    // trigger reveal observer
    window.setTimeout(()=> watchReveal('#'+containerId), 120);
  }

  // meals
  function renderMeals(containerId){
    const meals = [
      {title:'Weekly Veg Plan A', price:1400, tag:'Veg', img: imgURL('veg1')},
      {title:'Weekly Veg Plan B', price:1250, tag:'Veg', img: imgURL('veg2')},
      {title:'Weekly Non-Veg Plan A', price:1600, tag:'Non-Veg', img: imgURL('nonveg1')},
      {title:'Weekly Non-Veg Plan B', price:1750, tag:'Non-Veg', img: imgURL('nonveg2')},
      {title:'Monthly Combo (Student)', price:5200, tag:'Combo', img: imgURL('combo1')},
      {title:'Budget Veg', price:1000, tag:'Veg', img: imgURL('veg3')}
    ];
    const cont = document.getElementById(containerId);
    if(!cont) return;
    cont.innerHTML = '';
    meals.forEach((m, idx)=>{
      const d = document.createElement('div');
      d.className = 'meal-card';
      d.innerHTML = `
        <img class="meal-img" src="${m.img}" alt="${m.title}">
        <h3 style="margin:0;font-size:18px">${m.title}</h3>
        <p class="muted" style="margin:6px 0">Fresh home-cooked style • Weekly menu changes</p>
        <div class="meal-tags">
          <div class="tag-pill">${m.tag}</div>
          <div style="font-weight:700;margin-left:auto">₹${m.price}</div>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px">
          <button class="btn btn-primary meal-order">Order (Demo)</button>
          <button class="btn btn-ghost meal-details">Details</button>
        </div>
      `;
      // handlers
      d.querySelector('.meal-details').addEventListener('click', ()=>{
        showModal(m.title, `<p><b>Price:</b> ₹${m.price}</p><p>Sample menu: Dal, Sabji, Roti, Rice, Salad. Menu rotates weekly.</p>
          <img src="${m.img}" style="width:100%;border-radius:10px;margin-top:8px;">`, 'Order (Demo)', ()=>alert('Order placed (demo)!'));
      });
      d.querySelector('.meal-order').addEventListener('click', ()=> alert('Order placed (demo)!'));
      cont.appendChild(d);
    });
    window.setTimeout(()=> watchReveal('#'+containerId), 100);
  }

  // laundry
  function renderLaundry(containerId){
    const plans = [
      {title:'Quick Wash','price':99,'desc':'24-hour turnaround • Per kg', img: imgURL('laundry1')},
      {title:'Economy','price':69,'desc':'48-hour • Budget friendly', img: imgURL('laundry2')},
      {title:'Premium Care','price':149,'desc':'Stain treatment + express', img: imgURL('laundry3')}
    ];
    const cont = document.getElementById(containerId);
    if(!cont) return;
    cont.innerHTML = '';
    plans.forEach(p=>{
      const e = document.createElement('div');
      e.className = 'laundry-card';
      e.innerHTML = `
        <img class="laundry-img" src="${p.img}" alt="${p.title}">
        <h3 style="margin:0;font-size:18px">${p.title}</h3>
        <p class="muted" style="margin:6px 0">${p.desc}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px">
          <div style="font-weight:800">₹${p.price}/kg</div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary pickup">Schedule Pickup</button>
            <button class="btn btn-ghost details">Details</button>
          </div>
        </div>
      `;
      e.querySelector('.details').addEventListener('click', ()=> {
        showModal(p.title, `<p><b>Price:</b> ₹${p.price}/kg</p><p>${p.desc}</p>`, 'Schedule (Demo)', ()=>alert('Pickup scheduled (demo)'));
      });
      e.querySelector('.pickup').addEventListener('click', ()=>alert('Pickup scheduled (demo)'));
      cont.appendChild(e);
    });
    window.setTimeout(()=> watchReveal('#'+containerId), 100);
  }

  // Public API
  return {
    initStayPage: function(opts){
      // default counts
      opts = Object.assign({pgCount:30, flatsCount:25, containerId:'listGrid', tabsSelector:'.tab'}, opts || {});
      const contId = opts.containerId;
      renderStay(contId, opts);
      // add tab handlers to filter
      document.querySelectorAll(opts.tabsSelector).forEach(btn=>{
        btn.addEventListener('click', ()=>{
          document.querySelectorAll(opts.tabsSelector).forEach(x=>x.classList.remove('active'));
          btn.classList.add('active');
          const view = btn.dataset.view;
          // rebuild container with filter
          const cg = document.getElementById(contId);
          cg.innerHTML = '';
          if(view === 'pg'){
            // only PGs
            for(let i=1;i<=opts.pgCount;i++){
              const it = {title:`PG ${i} • Student Home`, price:4500 + Math.floor(Math.random()*4000),
                location:['Demo Campus','North Gate','East Colony','City Center'][i%4], dist:(1+Math.random()*4).toFixed(1),
                img: imgURL('pg-'+i), desc:'Shared / single rooms, mess available.'};
              cg.appendChild(createStayCard(it));
            }
          } else {
            for(let j=1;j<=opts.flatsCount;j++){
              const it = {title:`Flat ${j} • Cozy Apartment`, price:8000 + Math.floor(Math.random()*7000),
                location:['Lake View','Green Park','Old Town','Near University'][j%4], dist:(0.5+Math.random()*6).toFixed(1),
                img: imgURL('flat-'+j), desc:'1/2 BHK options ideal for students.'};
              cg.appendChild(createStayCard(it));
            }
          }
          window.setTimeout(()=> watchReveal('#'+contId), 90);
        });
      });
    },

    initMealsPage: function(opts){
      opts = opts || {};
      renderMeals(opts.containerId || 'mealGrid');
    },

    initLaundryPage: function(opts){
      opts = opts || {};
      renderLaundry(opts.containerId || 'laundryGrid');
    }
  };
})();