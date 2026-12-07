/* VOWLEE configuration — replace contact details only if your business numbers change. */
const VOWLEE_CONFIG = {
  whatsappNumbers: [
    { label: "VOWLEE WhatsApp 1", number: "918610704653" },
    { label: "VOWLEE WhatsApp 2", number: "917092210880" }
  ],
  email: "massjayahari@gmail.com"
};
const pageOrder = [
  ["index.html","Home"],["services.html","Services"],["process.html","How it works"],
  ["demos.html","Demos"],["web4.html","Birthday demo"],["pricing.html","Pricing"],
  ["contact.html","Contact"],["order.html","Order"]
];
const currentFile = location.pathname.split("/").pop() || "index.html";
const header = document.getElementById("site-header");
if (header) {
  const links = [["index.html","Home"],["services.html","Services"],["process.html","How it works"],["demos.html","Demos"],["pricing.html","Pricing"],["contact.html","Contact"]];
  header.innerHTML = `<nav class="site-nav"><a class="brand" href="index.html"><img class="brand-logo" src="logo.png" alt="VOWLEE logo"><span>VOWLEE<small>THE ART OF SPECIAL MOMENTS</small></span></a><button class="menu-toggle" id="menuToggle" aria-label="Toggle navigation" aria-expanded="false">MENU</button><div class="nav-links" id="navLinks">${links.map(([url,label])=>`<a href="${url}" class="${currentFile===url?'active':''}">${label}</a>`).join("")}<a class="nav-cta" href="order.html">START AN ORDER ↗</a></div></nav>`;
  const toggle = document.getElementById("menuToggle");
  toggle.addEventListener("click",()=>{const nav=document.getElementById("navLinks");nav.classList.toggle("open");toggle.setAttribute("aria-expanded",nav.classList.contains("open")?"true":"false");});
}
const footer = document.getElementById("site-footer");
if (footer) {
  footer.insertAdjacentHTML("beforebegin", (() => {
    const i = pageOrder.findIndex(x=>x[0]===currentFile);
    if(i<0)return "";
    const prev=pageOrder[Math.max(0,i-1)], next=pageOrder[Math.min(pageOrder.length-1,i+1)];
    return `<nav class="page-flow" aria-label="Page navigation"><a href="${prev[0]}" aria-label="Previous page">← Back</a><span class="flow-count">PAGE ${i+1} OF ${pageOrder.length} · ${pageOrder[i][1].toUpperCase()}</span><a href="${next[0]}" aria-label="Next page">Next →</a></nav>`;
  })());
  footer.innerHTML = `<footer class="site-footer"><div class="footer-top"><div><div class="footer-brand">VOWLEE</div><div class="footer-tag">THE ART OF SPECIAL MOMENTS</div></div><div class="footer-links"><a href="services.html">SERVICES</a><a href="demos.html">DEMOS</a><a href="order.html">PLACE AN ORDER</a><a href="contact.html">CONTACT</a><a href="admin.html">STUDIO LOGIN</a></div></div><div class="footer-bottom">© ${new Date().getFullYear()} VOWLEE. MADE FOR MOMENTS THAT MATTER.</div></footer>`;
}
const waUrl = n => `https://wa.me/${n}`;
const emailLink = `mailto:${VOWLEE_CONFIG.email}`;
const contactWhatsApp = document.getElementById("contactWhatsApp");
if(contactWhatsApp) contactWhatsApp.href=waUrl(VOWLEE_CONFIG.whatsappNumbers[0].number);
const contactEmail=document.getElementById("contactEmail");
if(contactEmail){contactEmail.href=emailLink;contactEmail.textContent=VOWLEE_CONFIG.email;}
const contactNumbers=document.getElementById("contactNumbers");
if(contactNumbers) contactNumbers.innerHTML=VOWLEE_CONFIG.whatsappNumbers.map(x=>`<a class="btn dark-btn" href="${waUrl(x.number)}" target="_blank" rel="noopener">${x.label}: ${x.number.slice(2)} ↗</a>`).join("");
