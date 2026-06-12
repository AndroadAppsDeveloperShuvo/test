// 🔐 AUTHENTICATION FUNCTIONS (auth.js)

function handleGoogleLogin() {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
        .then((result) => showToast("স্বাগতম " + result.user.displayName))
        .catch((error) => alert("সমস্যা হয়েছে: " + error.message));
}

function handleForgotPassword() {
    const email = document.getElementById('login-email').value;
    if (!email) return alert("দয়া করে ইমেইল বক্সে আপনার ইমেইলটি লিখুন, তারপর আবার 'পাসওয়ার্ড ভুলে গেছেন' এ ক্লিক করুন।");
    auth.sendPasswordResetEmail(email)
        .then(() => alert("আপনার ইমেইলে রিসেট লিংক পাঠানো হয়েছে!"))
        .catch((error) => alert("সমস্যা হয়েছে: " + error.message));
}

function handleLogin() { const e=document.getElementById('login-email').value,p=document.getElementById('login-pass').value; if(e&&p)auth.signInWithEmailAndPassword(e,p).catch(err=>alert(err.message)); }
function handleRegister() { const e=document.getElementById('reg-email').value,p=document.getElementById('reg-pass').value; if(e&&p)auth.createUserWithEmailAndPassword(e,p).catch(err=>alert(err.message)); }
function toggleAuthMode() { document.getElementById('login-form-container').classList.toggle('hidden'); document.getElementById('register-form-container').classList.toggle('hidden'); }
function logoutUser() { auth.signOut(); }
function toggleTheme() {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}
