// Fill these in once; every page reads them.
window.VIATRIX = {
  firebase: {
    apiKey: "AIzaSyAFDXJuv-279zcsJ-Qry41uxNyXNlC4Cpw",
    authDomain: "viatrix-4d7ef.firebaseapp.com",
    databaseURL: "https://viatrix-4d7ef-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "viatrix-4d7ef",
    storageBucket: "viatrix-4d7ef.firebasestorage.app",
    messagingSenderId: "734351535565",
    appId: "1:734351535565:web:7df7d9fdd0c1f24d45e884"
  },
  cloudName: "fhi7cfcg",
  uploadPreset: "viatrix_gallery",
  emailjs: {
    publicKey: "txQwi8NUI0VTouoC1",
    serviceId: "service_b16u6ch",
    templateId: "template_oy2vgxc"
  },
  recaptchaKey: "YOUR_RECAPTCHA_ENTERPRISE_SITE_KEY",
  adminUid: "VBSoasha9TZ4TGNvrGoLVzPfGo72",
  aiModel: "gemini-3.8-flash"
};
// Admin sign-in through Firebase Auth; admins are listed in Firestore admins/{uid}.
window.viatrixSignIn = async function (email, password) {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  const A = await import(base + "firebase-app.js");
  const U = await import(base + "firebase-auth.js");
  const F = await import(base + "firebase-firestore.js");
  const app = A.getApps().length ? A.getApp() : A.initializeApp(VIATRIX.firebase);
  const { user } = await U.signInWithEmailAndPassword(U.getAuth(app), email, password);
  const admin = await F.getDoc(F.doc(F.getFirestore(app), "admins", user.uid));
  if (user.uid !== VIATRIX.adminUid && !admin.exists()) { await U.signOut(U.getAuth(app)); throw new Error("not-admin"); }
};
