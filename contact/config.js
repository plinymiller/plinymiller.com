/* Contact form delivery settings for plinymiller.com/contact/.
 *
 * endpoint: the Google Apps Script web app already used by the b-tuff.co
 *           contact form. It emails each message to brian@b-tuff.co.
 *           The form sends topic = "plinymiller.com: <reason>" and starts the
 *           message with "Sent from the plinymiller.com contact page." so the
 *           email shows which site it came from.
 * endpoint: ""  -> email fallback only (opens the visitor's email app).
 */
window.PM_CONTACT = {
  endpoint: "https://script.google.com/macros/s/AKfycbx2l4ChuEPdwFhrlbu6fGlAI8vh-P-rG4roOLt8NU1dy55s3O75d0J54cv1tmH1k3mcyw/exec",
  fallbackEmail: "brian@b-tuff.co"
};
