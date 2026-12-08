/* Contact form delivery settings for plinymiller.com/contact/.
 *
 * endpoint: ""  -> email fallback. "Send message" opens the visitor's own
 *                  email app with a message addressed to fallbackEmail and the
 *                  chosen reason as the subject line. Nothing is sent by the site.
 * endpoint: URL -> the form POSTs the fields (as form-encoded data) to that URL
 *                  and shows the thank-you only when the request succeeds.
 *                  If the URL is on another domain, add it to connect-src in
 *                  the Content-Security-Policy meta tag in contact/index.html.
 */
window.PM_CONTACT = {
  endpoint: "",
  fallbackEmail: "admin@b-tuff.co"
};
