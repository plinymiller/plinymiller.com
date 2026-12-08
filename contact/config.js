/* Contact form delivery settings for plinymiller.com/contact/.
 *
 * endpoint: the dedicated "plinymiller.com contact form" Google Apps Script
 *           web app (/exec URL). It emails each message to brian@b-tuff.co
 *           with the subject "plinymiller.com contact: <reason>".
 *           While this is the placeholder ENDPOINT, the form opens the
 *           visitor's email app addressed to fallbackEmail instead.
 */
window.PM_CONTACT = {
  endpoint: "https://script.google.com/macros/s/AKfycbzJS1V-UQyW83HlHaYliZ4lXDRKMKfD_ZMIgeQm_tQbX4qOu_aoJc15yzLTZwZAmkbs/exec",
  fallbackEmail: "brian@b-tuff.co"
};
