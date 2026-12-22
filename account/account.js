/* Festora website accounts: /login, /signup and /account.
   The same Firebase accounts as the Android app, so one account works in both places.
   Nobody can register, pay or create events here: the website has no code for it, and the server and database
   rules decide those things anyway.
   This file is the source. After changing it run "npm run build" in this folder; that writes site/assets/account.js.
   Keep in step with the app (festora-mobile): AuthRepo.signUp and Api.saveProfile in data/Festora.kt, Terms.VERSION in data/Terms.kt. */
import { initializeApp } from "firebase/app";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, linkWithCredential,
  sendEmailVerification, sendPasswordResetEmail, updateProfile, signOut
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore/lite";

// Public identifiers, not secrets: every Firebase website shows them. Access is decided by the database rules.
const app = initializeApp({
  "apiKey": "AIzaSyAa_qvr4RR2G75GmevOYqBwJTHqlA8jvdA",
  "authDomain": "festora-221blabsdotcom.firebaseapp.com",
  "projectId": "festora-221blabsdotcom",
  "appId": "1:831886621943:web:f9c650eee161a1cc33a7f2"
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
const db = getFirestore(app);

const TERMS_VERSION = 7;
const COOLDOWN = 60;
const $ = (id) => document.getElementById(id);
const onAccountPage = !!$("account");

/** Where to go afterwards. Only pages of this website, so a crafted link can't send people elsewhere. */
const next = (() => {
  const n = new URLSearchParams(location.search).get("next") || "";
  return /^\/(explore|account|(events|organizers)\/[A-Za-z0-9_-]{1,128})$/.test(n) ? n : "/account";
})();

/* ------------------------------------------------------------ profile, written exactly like the app writes it */
const isActive = (u) => !!u && (u.emailVerified || u.providerData.some((p) => p.providerId === "google.com"));

function nameFields(name) {
  const clean = String(name || "").trim().replace(/\s+/g, " ").slice(0, 60).trim();
  if (!clean) return {};
  const i = clean.indexOf(" ");
  return { displayName: clean, firstName: i < 0 ? clean : clean.slice(0, i), lastName: i < 0 ? "" : clean.slice(i + 1) };
}

async function readProfile(u) {
  const s = await getDoc(doc(db, "users", u.uid));
  return s.exists() ? s.data() : null;
}

async function saveProfile(u, name, existing, extra) {
  let claims = (await u.getIdTokenResult()).claims;
  if (u.emailVerified && claims.email_verified !== true) claims = (await u.getIdTokenResult(true)).claims;
  const verified = claims.email_verified === true;
  const provider = (u.providerData.find((p) => p.providerId !== "firebase") || {}).providerId || "password";
  const data = { uid: u.uid, provider, updatedAt: serverTimestamp(), ...nameFields(name), ...extra };
  if (verified || !existing) data.emailVerified = verified;
  const email = claims.email || u.email;
  if (email) data.email = email;
  if (!existing) data.createdAt = serverTimestamp();
  await setDoc(doc(db, "users", u.uid), data, { merge: true });
}

const acceptedVersion = (p) => (p && p.termsAccepted === true ? 1 : Number(p && p.termsAccepted) || 0);
const termsFields = () => ({ termsAccepted: TERMS_VERSION, termsAcceptedAt: serverTimestamp() });

/* ------------------------------------------------------------ small helpers */
function remember(u) {
  try {
    if (u) localStorage.setItem("festora:name", (u.displayName || "Account").trim().split(/\s+/)[0].slice(0, 20) || "Account");
    else localStorage.removeItem("festora:name");
  } catch (e) { /* private browsing */ }
}

function message(e) {
  switch (e && e.code) {
    case "auth/email-already-in-use": return "An account with this email already exists. Sign in instead, or reset your password.";
    case "auth/invalid-credential": case "auth/wrong-password": case "auth/user-not-found": case "auth/invalid-login-credentials":
      return "Wrong password, or there\u2019s no account with this email. If your account was deleted, sign up again.";
    case "auth/invalid-email": return "Enter a valid email address.";
    case "auth/weak-password": return "Use at least 8 characters for your password.";
    case "auth/too-many-requests": return "Too many attempts. Please wait a while and try again.";
    case "auth/network-request-failed": return "No connection. Check your internet and try again.";
    case "auth/user-disabled": return "This account has been disabled. Write to festora@221blabs.com.";
    case "auth/popup-blocked": return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain": case "auth/operation-not-supported-in-this-environment": case "auth/web-storage-unsupported":
      return "Google sign-in doesn\u2019t work in this browser. Open this page in Chrome, or use your email and password.";
    default: return "Something went wrong. Please try again.";
  }
}

/* ------------------------------------------------------------ /account */
function accountPage() {
  onAuthStateChanged(auth, (u) => {
    if (!isActive(u)) { if (!u) remember(null); location.replace("/login?next=/account"); return; }
    remember(u);
    $("acc-name").textContent = u.displayName || "Your account";
    $("acc-email").textContent = u.email || "";
    $("acc-how").textContent = u.providerData.map((p) => (p.providerId === "google.com" ? "Google" : p.providerId === "password" ? "Email and password" : "")).filter(Boolean).join(" and ");
    $("account").hidden = false;
    $("acc-wait").hidden = true;
  });
  $("sign-out").addEventListener("click", async () => {
    await signOut(auth).catch(() => {});
    remember(null);
    location.replace("/");
  });
}

/* ------------------------------------------------------------ /login and /signup */
function loginPage() {
  const views = ["v-form", "v-link", "v-verify", "v-terms", "v-wait"];
  let creating = location.pathname === "/signup";
  let busy = false;
  let pendingGoogle = null;   // a Google sign-in waiting for the account's password
  let sentAt = 0, timer = 0;

  function show(id) {
    views.forEach((v) => { $(v).hidden = v !== id; });
    const h = $(id).querySelector("h1");
    if (h && id !== "v-form") h.focus();
  }
  function say(text, good) {
    const n = $("msg");
    n.textContent = text || "";
    n.hidden = !text;
    n.classList.toggle("good", !!good);
  }
  function fieldError(id, text) {
    $(id).setAttribute("aria-invalid", text ? "true" : "false");
    $(id + "-err").textContent = text || "";
  }
  function setMode(c) {
    creating = c;
    $("f-title").textContent = c ? "Create your account" : "Sign in";
    $("f-sub").textContent = c ? "One account for the website and the Festora app." : "Use the same account as in the Festora app.";
    $("row-name").hidden = !c;
    $("row-agree").hidden = !c;
    $("forgot").hidden = c;
    $("password").autocomplete = c ? "new-password" : "current-password";
    $("l-password").textContent = c ? "Password (8 or more characters)" : "Password";
    $("submit").textContent = c ? "Create account" : "Sign in";
    $("switch-text").textContent = c ? "Already have an account?" : "New to Festora?";
    $("switch").textContent = c ? "Sign in" : "Sign up";
    document.title = (c ? "Sign up" : "Sign in") + " | Festora";
    ["name", "email", "password", "agree"].forEach((f) => fieldError(f, ""));
    say("");
  }
  async function run(work) {
    if (busy) return;
    busy = true;
    document.body.classList.add("busy");
    document.querySelectorAll("main button").forEach((b) => { b.disabled = true; });
    say("");
    try { await work(); } catch (e) {
      if (!e || (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request")) say(message(e));
    } finally {
      busy = false;
      document.body.classList.remove("busy");
      document.querySelectorAll("main button").forEach((b) => { b.disabled = false; });
      tick();
    }
  }

  function tick() {
    clearTimeout(timer);
    const left = Math.ceil(COOLDOWN - (Date.now() - sentAt) / 1000);
    const b = $("resend");
    b.disabled = busy || left > 0;
    b.textContent = left > 0 ? "Send again in " + left + "s" : "Send the email again";
    if (left > 0) timer = setTimeout(tick, 1000);
  }
  async function sendVerification(u) {
    try { await sendEmailVerification(u); sentAt = Date.now(); say("Verification email sent.", true); }
    catch (e) { say(e.code === "auth/too-many-requests" ? "Too many emails. Try again in a few minutes." : "Couldn\u2019t send the verification email. Use the button to try again."); }
    tick();
  }

  /** Signed in: ask for whatever is still missing (verified email, then terms), otherwise finish. */
  async function proceed(u) {
    if (!isActive(u)) {
      $("verify-email").textContent = u.email || "your email";
      show("v-verify"); tick();
      return;
    }
    let profile;
    try { profile = await readProfile(u); } catch (e) { finish(u); return; } // the app asks again if this failed
    if (acceptedVersion(profile) < 1) { show("v-terms"); return; }
    if (profile.emailVerified !== true || !profile.displayName) {
      await saveProfile(u, u.displayName || profile.displayName, profile).catch(() => {});
    }
    finish(u);
  }
  function finish(u) { remember(u); location.replace(next); }

  async function checkVerified(quiet) {
    const u = auth.currentUser;
    if (!u) { show("v-form"); return; }
    await u.reload();
    if (isActive(auth.currentUser)) { await auth.currentUser.getIdToken(true); await proceed(auth.currentUser); }
    else if (!quiet) say("Not verified yet. Open the link in the email, then try again.");
  }

  $("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = $("name").value.trim(), email = $("email").value.trim().toLowerCase(), password = $("password").value;
    const bad = {
      name: creating ? (!name ? "Enter your name." : name.length > 60 ? "Use 60 characters or fewer." : "") : "",
      email: !email ? "Enter your email." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Enter a valid email address.",
      password: !password ? "Enter your password." : creating && password.length < 8 ? "Use at least 8 characters for your password." : "",
      agree: creating && !$("agree").checked ? "Tick the box to create an account." : ""
    };
    Object.keys(bad).forEach((f) => fieldError(f, bad[f]));
    const first = Object.keys(bad).find((f) => bad[f]);
    if (first) { $(first).focus(); return; }
    run(async () => {
      if (!creating) { await proceed((await signInWithEmailAndPassword(auth, email, password)).user); return; }
      const u = (await createUserWithEmailAndPassword(auth, email, password)).user;
      const clean = nameFields(name).displayName;
      await updateProfile(u, { displayName: clean }).catch(() => {});
      await saveProfile(u, clean, null, termsFields()).catch(() => {});
      await proceed(u);
      await sendVerification(u);
    });
  });

  $("google").addEventListener("click", () => run(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try { await proceed((await signInWithPopup(auth, provider)).user); } catch (e) {
      if (e.code !== "auth/account-exists-with-different-credential") throw e;
      pendingGoogle = { credential: GoogleAuthProvider.credentialFromError(e), email: e.customData && e.customData.email };
      if (!pendingGoogle.credential || !pendingGoogle.email) throw e;
      $("link-email").textContent = pendingGoogle.email;
      show("v-link");
    }
  }));
  $("link-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const password = $("link-password").value;
    fieldError("link-password", password ? "" : "Enter your password to link Google.");
    if (!password || !pendingGoogle) return;
    run(async () => {
      const u = (await signInWithEmailAndPassword(auth, pendingGoogle.email, password)).user;
      await linkWithCredential(u, pendingGoogle.credential);
      pendingGoogle = null;
      $("link-password").value = "";
      await proceed(auth.currentUser);
    });
  });
  $("link-cancel").addEventListener("click", () => { pendingGoogle = null; $("link-password").value = ""; say(""); show("v-form"); });

  $("forgot").addEventListener("click", () => {
    const email = $("email").value.trim().toLowerCase();
    fieldError("email", email ? "" : "Enter your email first.");
    if (!email) { $("email").focus(); return; }
    // The same words whether or not the account exists, so nobody can use this to find out who has one.
    run(async () => { await sendPasswordResetEmail(auth, email).catch((e) => { if (e.code !== "auth/user-not-found") throw e; }); say("If there\u2019s an account with this email, a reset link is on its way. Check spam too.", true); });
  });
  $("switch").addEventListener("click", () => { setMode(!creating); history.replaceState(null, "", (creating ? "/signup" : "/login") + location.search); });
  $("resend").addEventListener("click", () => run(async () => { if (auth.currentUser) await sendVerification(auth.currentUser); }));
  $("verified").addEventListener("click", () => run(() => checkVerified(false)));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("v-verify").hidden) run(() => checkVerified(true)); });
  document.querySelectorAll(".other-account").forEach((b) => b.addEventListener("click", () => run(async () => { await signOut(auth); remember(null); setMode(false); show("v-form"); })));
  $("terms-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const ok = $("terms-agree").checked;
    fieldError("terms-agree", ok ? "" : "Tick the box to continue.");
    if (!ok) return;
    run(async () => {
      const u = auth.currentUser, profile = await readProfile(u);
      await saveProfile(u, u.displayName || (profile && profile.displayName), profile, termsFields());
      finish(u);
    });
  });

  setMode(creating);
  const stop = onAuthStateChanged(auth, (u) => {
    stop();
    if (u) run(() => proceed(u)); else { remember(null); show("v-form"); }
  });
}

if (onAccountPage) accountPage(); else if ($("v-form")) loginPage();
