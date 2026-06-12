// 🏠 MY POULTRY FARM - MAIN APP LOGIC (app.js)

// Firebase Configurations (অপরিবর্তিত রাখা হয়েছে)
const firebaseConfig = {
    apiKey: "AIzaSyBD3Ev8Gg2yValARgfxeRlSwDWrdERmtKE",
    authDomain: "mypoltyfarm.firebaseapp.com",
    databaseURL: "https://mypoltyfarm-default-rtdb.firebaseio.com",
    projectId: "mypoltyfarm",
    storageBucket: "mypoltyfarm.firebasestorage.app",
    messagingSenderId: "620769276564",
    appId: "1:620769276564:web:939c4e1065d8dfb9d6fa81"
};
const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const auth = firebase.auth();

const medicineConfig = {
    apiKey: "AIzaSyDkqjA1Io411uidSZBLbYJlYHWGVY36zc8",
    authDomain: "shuvo-all-tools.firebaseapp.com",
    databaseURL: "https://shuvo-all-tools-default-rtdb.firebaseio.com/",
    projectId: "shuvo-all-tools",
    storageBucket: "shuvo-all-tools.appspot.com",
    messagingSenderId: "475600173705",
    appId: "1:475600173705:android:0251b1d46457dc4e806458"
};
const medApp = firebase.initializeApp(medicineConfig, "medApp");
const medDb = medApp.database();

// Global Variables
let currentUser = null;
let pageHistory = ['dashboard'];
let currentShipmentId = null;
let currentEntryType = 'expense';
let currentEntryId = null;
let currentShipmentData = {};

let activeShipmentsForTimer = {};
let activeAutoCloseTimers = {};

// Auth State Changer
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        document.getElementById('auth-page').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');
        document.getElementById('current-date').innerText = new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        loadUserData();
    } else {
        currentUser = null;
        document.getElementById('auth-page').classList.remove('hidden');
        document.getElementById('main-app').classList.add('hidden');
    }
});

// User Data Loader
function loadUserData() {
    if(!currentUser) return;
    const uid = currentUser.uid;
    const offlineShipments = localStorage.getItem('offline_shipments_' + uid);
    if(offlineShipments) { activeShipmentsForTimer = JSON.parse(offlineShipments); renderShipments(activeShipmentsForTimer); }
    const offlineDues = localStorage.getItem('offline_dues_' + uid);
    if(offlineDues) renderDue(JSON.parse(offlineDues));
    db.ref(`users/${uid}/shipments`).on('value', s => {
        const data = s.val();
        if(data) { localStorage.setItem('offline_shipments_' + uid, JSON.stringify(data)); activeShipmentsForTimer = data; }
        else { activeShipmentsForTimer = {}; }
        renderShipments(data);
    });
    db.ref(`users/${uid}/due_list`).on('value', s => {
        const data = s.val();
        if(data) localStorage.setItem('offline_dues_' + uid, JSON.stringify(data));
        renderDue(data);
    });
    medDb.ref('admin_scroll_text').on('value', s => {
        const el = document.getElementById('scrollText');
        if(el) el.innerText = s.val() || "কোনো আপডেট নেই";
    });
}

// Navigation Functions
function navigate(p) { document.querySelectorAll('.page').forEach(e=>e.classList.remove('page-visible')); document.getElementById(p).classList.add('page-visible'); pageHistory.push(p); document.getElementById('add-shipment-button-container').classList.toggle('hidden', !['dashboard','shipments-page'].includes(p)); }
function goBack() { if(pageHistory.length>1) pageHistory.pop(); navigate(pageHistory[pageHistory.length-1]); pageHistory.pop(); }
function navigateToTab(p) { pageHistory=[p]; navigate(p); document.querySelectorAll('.nav-item').forEach(e=>{ e.classList.remove('text-teal-700', 'dark:text-teal-400'); if(e.id===`nav-${p}`) e.classList.add('text-teal-700', 'dark:text-teal-400'); }); }
function switchTab(t) { currentEntryType=t; document.getElementById('expense-list-container').classList.toggle('hidden', t!=='expense'); document.getElementById('income-list-container').classList.toggle('hidden', t!=='income'); document.getElementById('expense-tab-button').className=`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${t==='expense'?'bg-white dark:bg-gray-600 shadow text-teal-700 dark:text-white':'text-gray-500 dark:text-gray-400'}`; document.getElementById('income-tab-button').className=`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${t==='income'?'bg-white dark:bg-gray-600 shadow text-teal-700 dark:text-white':'text-gray-500 dark:text-gray-400'}`; }

// Startup
navigateToTab('dashboard');
