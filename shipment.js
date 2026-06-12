// 🐔 SHIPMENT MANAGEMENT FUNCTIONS (shipment.js)

function saveShipment(e) { 
    e.preventDefault(); 
    if(!currentUser) return alert("লগইন নেই"); 
    
    const d={
        name:document.getElementById('shipment-name').value, 
        chickenCount:document.getElementById('shipment-chicken-count').value, 
        startDate:document.getElementById('shipment-start-date').value,
        timestamp: new Date().toISOString()
    }; 
    
    if (!navigator.onLine) showToast("এড হয়েছে, আপডেট হতে নেটওয়ার্ক প্রয়োজন ⚠️");
    
    db.ref(`users/${currentUser.uid}/shipments`).push(d).then(()=>{
        if(navigator.onLine) showToast("সফলভাবে সেভ হয়েছে ✅"); 
        goBack();
    }); 
}

function saveEntry(e) { 
    e.preventDefault(); 
    if(!currentUser) return; 
    const d={amount:document.getElementById('entry-amount').value, date:document.getElementById('entry-date').value, note:document.getElementById('entry-note').value}; 
    if(currentEntryType==='expense') d.type=document.getElementById('expense-type').value; 
    else d.description=document.getElementById('income-description').value; 
    
    if (!navigator.onLine) showToast("এড হয়েছে, আপডেট হতে নেটওয়ার্ক প্রয়োজন ⚠️");
    
    const p=`users/${currentUser.uid}/shipments/${currentShipmentId}/${currentEntryType}s`; 
    (currentEntryId?db.ref(`${p}/${currentEntryId}`).update(d):db.ref(p).push(d)).then(()=>{
        if(navigator.onLine) showToast("সেভ হয়েছে ✅"); 
        goBack();
    }); 
}

function prepareEntryForm() { document.forms[1].reset(); currentEntryId=null; document.getElementById('entry-date').valueAsDate=new Date(); document.getElementById('entry-form-title').innerText=currentEntryType==='expense'?'নতুন খরচ':'নতুন আয়'; document.getElementById('expense-fields').classList.toggle('hidden', currentEntryType!=='expense'); document.getElementById('income-fields').classList.toggle('hidden', currentEntryType!=='income'); navigate('add-entry-page'); }
function editEntry(t,i) { db.ref(`users/${currentUser.uid}/shipments/${currentShipmentId}/${t}s/${i}`).once('value',s=>{ const d=s.val(); currentEntryId=i; document.getElementById('entry-amount').value=d.amount; document.getElementById('entry-date').value=d.date; document.getElementById('entry-note').value=d.note||''; if(t==='expense'){document.getElementById('expense-type').value=d.type;document.getElementById('expense-fields').classList.remove('hidden');document.getElementById('income-fields').classList.add('hidden');}else{document.getElementById('income-description').value=d.description;document.getElementById('expense-fields').classList.add('hidden');document.getElementById('income-fields').classList.remove('hidden');} navigate('add-entry-page'); }); }
function deleteCurrentShipment() { if(confirm("মুছবেন?")) db.ref(`users/${currentUser.uid}/shipments/${currentShipmentId}`).remove().then(()=>navigate('dashboard')); }
function deleteEntry(t,i) { if(confirm("মুছবেন?")) db.ref(`users/${currentUser.uid}/shipments/${currentShipmentId}/${t}s/${i}`).remove(); }

function renderShipments(data) { 
    const list=document.getElementById('ongoing-shipments-list'), all=document.getElementById('all-shipments-list'); 
    list.innerHTML=all.innerHTML=''; 
    if(!data){ list.innerHTML="<p class='text-center text-gray-400 py-10 dark:text-gray-500'>কোনো চালান নেই</p>"; return; } 
    
    let total=0; 
    Object.keys(data).reverse().forEach(k => { 
        total++; 
        all.innerHTML += createChalanHTML(k, data[k], 'all'); 
        
        if(list.children.length < 3) {
            list.innerHTML += createChalanHTML(k, data[k], 'home');
        }
    }); 
    
    document.getElementById('dashboard-summary').innerHTML=`<div class="bg-gradient-to-r from-teal-600 to-teal-500 rounded-2xl p-6 text-white shadow-lg shadow-teal-200 dark:shadow-none"><p class="text-teal-100 text-sm font-medium">মোট চালান</p><h2 class="text-4xl font-bold mt-1">${total}</h2></div>`; 
    updateAllChalanTimers();
}

function viewShipment(id) { 
    currentShipmentId = id; 
    navigate('shipment-details-page'); 
    const renderUI = (d) => {
        currentShipmentData = d; 
        document.getElementById('details-shipment-name').innerText = d.name; 
        const exp = Object.values(d.expenses||{}), inc = Object.values(d.incomes||{}); 
        const te = exp.reduce((a,b)=>a+(+b.amount),0), ti = inc.reduce((a,b)=>a+(+b.amount),0), p = ti-te; 
        document.getElementById('details-summary-cards').innerHTML = `<div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"><p class="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">লাভ / লস</p><p class="text-2xl font-bold mt-1 ${p>=0?'text-green-600':'text-red-500'}">৳${p.toLocaleString()}</p></div><div class="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"><p class="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">মোট আয়</p><p class="text-2xl font-bold mt-1 text-teal-600 dark:text-teal-400">৳${ti.toLocaleString()}</p></div><div class="col-span-2 bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex justify-between items-center"><div><p class="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider">মোট ব্যয়</p><p class="text-2xl font-bold mt-1 text-red-500">৳${te.toLocaleString()}</p></div></div>`; 
        
        // 🛠️লম্বা টেক্সট ঠিক করার জন্য এখানে CSS ক্লাস যোগ করা হয়েছে
        const row = (list, t) => Object.entries(list||{}).reverse().map(([k,v])=>`<div class="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm flex justify-between items-start border border-gray-50 dark:border-gray-700"><div class="min-w-0 flex-1 pr-4"><h4 class="font-bold text-gray-800 dark:text-gray-200">${t==='expense'?v.type:v.description}</h4><p class="text-xs text-gray-500 dark:text-gray-400 mt-1">${v.date}</p>${v.note?`<p class="text-xs text-gray-400 mt-1 bg-gray-50 dark:bg-gray-700 inline-block px-2 py-1 rounded break-all whitespace-normal">📝 ${v.note}</p>`:''}</div><div class="text-right flex-shrink-0"><p class="font-bold text-gray-800 dark:text-gray-200">৳${v.amount}</p><div class="relative mt-2"><button onclick="event.stopPropagation(); toggleMenu('opt-${k}')" class="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"><span class="material-symbols-outlined text-gray-400">more_vert</span></button><div id="opt-${k}" class="hidden absolute right-0 mt-1 w-32 bg-white dark:bg-gray-700 shadow-xl rounded-xl z-10 border dark:border-gray-600 overflow-hidden"><button onclick="editEntry('${t}','${k}')" class="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-600 dark:text-white">এডিট</button><button onclick="deleteEntry('${t}','${k}')" class="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">ডিলিট</button></div></div></div></div>`).join(''); 
        
        document.getElementById('expense-list-container').innerHTML = row(d.expenses,'expense') || '<div class="text-center py-10 text-gray-400 dark:text-gray-500">খরচ নেই</div>'; 
        document.getElementById('income-list-container').innerHTML = row(d.incomes,'income') || '<div class="text-center py-10 text-gray-400 dark:text-gray-500">আয় নেই</div>';
    };
    const offlineData = localStorage.getItem('offline_shipments_' + currentUser.uid);
    if (offlineData) { const parsedData = JSON.parse(offlineData); if (parsedData[id]) renderUI(parsedData[id]); }
    db.ref(`users/${currentUser.uid}/shipments/${id}`).on('value', s => { if(!s.exists()) return; renderUI(s.val()); }); 
}

function openCategoryReport() {
    if (!currentShipmentData.expenses) { alert("কোনো খরচ নেই!"); return; }
    const expenses = Object.values(currentShipmentData.expenses);
    const grouped = {}; let total = 0;
    expenses.forEach(e => { if (!grouped[e.type]) grouped[e.type] = { amount: 0, items: [] }; grouped[e.type].amount += +e.amount; grouped[e.type].items.push(e); total += +e.amount; });
    const content = document.getElementById('category-report-content'); content.innerHTML = '';
    Object.entries(grouped).forEach(([type, data]) => {
        const percent = ((data.amount / total) * 100).toFixed(0);
        content.innerHTML += `<details class="bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden group border border-gray-100 dark:border-gray-600"><summary class="flex justify-between items-center p-4 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer select-none"><div><span class="font-bold text-gray-800 dark:text-gray-200">${type}</span><div class="w-24 bg-gray-200 dark:bg-gray-500 rounded-full h-1.5 mt-1"><div class="bg-teal-600 dark:bg-teal-400 h-1.5 rounded-full" style="width: ${percent}%"></div></div></div><span class="font-bold text-teal-700 dark:text-teal-400">৳${data.amount}</span></summary><div class="bg-white dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-600 text-sm space-y-2">${data.items.map(i => `<div class="flex justify-between text-gray-500 dark:text-gray-400"><span>${i.date}</span><span>৳${i.amount}</span></div>`).join('')}</div></details>`;
    });
    document.getElementById('category-modal').classList.remove('hidden');
}

function calculateFCR() {
    const toEn = n => n.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
    const b = parseFloat(toEn(document.getElementById('fcr-bags').value)) || 0;
    const e = parseFloat(toEn(document.getElementById('fcr-extra-feed').value)) || 0;
    const w = parseFloat(toEn(document.getElementById('fcr-total-weight').value)) || 0;
    if(w > 0){
        const totalFeed = (b * 50) + e;
        const f = totalFeed / w;
        document.getElementById('fcr-result').classList.remove('hidden');
        document.getElementById('fcr-value').innerText = f.toFixed(2);
        document.getElementById('fcr-total-feed-display').innerText = `মোট খাবার: ${totalFeed} কেজি`;
        let msg = f <= 1.49 ? "অসাধারণ 🤩" : f <= 1.69 ? "ভালো 🙂" : f <= 1.89 ? "গড়পড়তা 😐" : "মন্দ 😟";
        document.getElementById('fcr-status-title').innerText = msg;
    } else alert("দয়া করে সঠিক ওজন দিন");
}

function sharePDF() { db.ref(`users/${currentUser.uid}/shipments/${currentShipmentId}`).once('value',s=>{ const d=s.val(); document.getElementById('pdf-shipment-name').innerText=d.name; document.getElementById('pdf-shipment-date').innerText=d.startDate; document.getElementById('pdf-chicken-count').innerText="মুরগি: "+d.chickenCount; let ti=0,te=0,h=''; const all=[...Object.values(d.expenses||{}).map(x=>({...x,t:'ব্যয়'})),...Object.values(d.incomes||{}).map(x=>({...x,t:'আয়'}))].sort((a,b)=>new Date(a.date)-new Date(b.date)); all.forEach(x=>{ if(x.t==='ব্যয়')te+=+x.amount;else ti+=+x.amount; h+=`<tr><td>${x.date}</td><td>${x.type||x.description}</td><td>${x.t}</td><td style="text-align:right">${x.amount}</td></tr>`; }); document.getElementById('pdf-total-income').innerText="৳"+ti; document.getElementById('pdf-total-expense').innerText="৳"+te; document.getElementById('pdf-net-profit').innerText="৳"+(ti-te); document.getElementById('pdf-table-body').innerHTML=h; document.getElementById('pdf-overlay').style.display='block'; html2pdf().from(document.getElementById('pdf-content')).save().then(()=>document.getElementById('pdf-overlay').style.display='none'); }); }
