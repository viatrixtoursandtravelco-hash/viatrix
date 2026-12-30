/* Shared top bar: logo, links and menu. The page's hero photo or video starts below it. */
(function () {
  var css = `
  body{margin-top:0!important;padding-top:0!important}
  .vxt{position:sticky;top:0;z-index:10000;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:20px;padding:12px max(20px,calc((100% - 1180px)/2));background:#fff;border-bottom:6px solid #276e30;border-image:linear-gradient(90deg,#276e30 60%,#d49f24 60% 78%,#f69412 78% 90%,#f8d309 90%) 1;text-align:left;font:500 16px/1.2 "Nunito Sans",system-ui,sans-serif}
  .vxt *{box-sizing:border-box}
  .vxt a{color:#141a14;text-decoration:none}
  .vxt .vxt-brand{display:flex;align-items:center;gap:10px;margin-right:auto;color:#1f5a27;font:1.15rem/1.15 "Caveat Brush",cursive}
  .vxt .vxt-brand img{width:104px;height:auto;margin:0}
  .vxt-brand small{display:block;font:.75rem "Nunito Sans",sans-serif;color:#4c554d}
  .vxt-links{display:flex;gap:26px}
  .vxt .vxt-book{background:#f8d309;color:#111;padding:10px 22px;border-radius:4px 18px;font-weight:700;white-space:nowrap}
  .vxt details{position:relative;margin:0}
  .vxt summary{list-style:none;cursor:pointer;border:1.5px solid #1f5a27;color:#1f5a27;border-radius:40px;padding:8px 18px;font-weight:700}
  .vxt summary::-webkit-details-marker{display:none}
  .vxt-menu{position:absolute;right:0;top:calc(100% + 8px);width:min(280px,85vw);max-height:70vh;overflow:auto;background:#fff;border:1px solid #dbe6da;border-radius:12px;box-shadow:0 12px 30px #0003;padding:8px}
  .vxt .vxt-menu a{display:block;padding:10px 12px}
  .vxt .vxt-menu a:hover,.vxt-links a:hover{color:#276e30;text-decoration:underline}
  @media(max-width:900px){.vxt .vxt-links,.vxt .vxt-book{display:none}.vxt{gap:10px}.vxt .vxt-brand img{width:52px}.vxt .vxt-brand{font-size:.95rem}.vxt-brand small{display:none}}`;
  var html = `<a class="vxt-brand" href="index.html"><img src="viatrix-savanna.png" alt=""><span>Viatrix Tours &amp; Travel<small>"Adventurous Travellers"</small></span></a>
  <div class="vxt-links"><a href="destination.html">Destinations</a><a href="itineraries.html">Itineraries</a><a href="lodge.html">Accommodation</a><a href="about.html">About</a></div>
  <a class="vxt-book" href="index.html#booking">Book Now</a>
  <details><summary>&#9776; Menu</summary><div class="vxt-menu"><a href="index.html">Home</a><a href="about.html">About Us</a><a href="destination.html">Destinations</a><a href="featuredtrips.html">Featured Trips</a><a href="itineraries.html">Itineraries</a><a href="lodge.html">Accommodation</a><a href="services.html">Services</a><a href="get-started.html">Get Started</a><a href="gallery.html">Guides</a><a href="photos.html">Photos</a><a href="stories.html">Stories</a><a href="testimonial.html">Testimonials</a><a href="location.html">Location</a><a href="admin-news.html">Newsletter</a><a href="viatrix-company-staff.html">Main Staffs</a><a href="viatrix-agent-portal.html">Agent signin</a><a href="Payments.html">Payment &amp; Policy</a><a href="privacy.html">Privacy Policy</a><a href="tel:+256754189883">Call Us</a><a href="mailto:viatrixtoursandtravelco@gmail.com">Email Us</a><a href="https://wa.me/256777271601">WhatsApp</a></div></details>`;
  var style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);
  var bar = document.createElement("div"); bar.className = "vxt"; bar.innerHTML = html;
  document.body.insertBefore(bar, document.body.firstChild);
  function fit() { document.documentElement.style.setProperty("--vxt-h", bar.offsetHeight + "px"); }
  fit(); addEventListener("load", fit); addEventListener("resize", fit);
})();
