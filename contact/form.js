(function () {
  var cfg = window.PM_CONTACT || {};
  var endpoint = String(cfg.endpoint || "").trim();
  var fallback = String(cfg.fallbackEmail || "brian@b-tuff.co");
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var loadedAt = Date.now();

  var form = document.getElementById("contact-form");
  if (!form) return;
  var submitBtn = document.getElementById("submit-btn");
  var errorPanel = document.getElementById("error-panel");
  var successPanel = document.getElementById("success-panel");
  var successTitle = document.getElementById("success-title");
  var successText = document.getElementById("success-text");
  var successNote = document.getElementById("success-note");

  var fields = {
    name: { el: document.getElementById("name"), msg: "Please enter your name." },
    email: { el: document.getElementById("email"), msg: "Please enter your email address." },
    phone: { el: document.getElementById("phone") },
    reason: { el: document.getElementById("reason"), msg: "Please choose a reason for contacting us." },
    message: { el: document.getElementById("message"), msg: "Please tell us a little about what you need." }
  };

  function wrap(id) { return document.getElementById("field-" + id); }
  function val(id) { return fields[id].el.value.trim(); }
  function setError(id, text) {
    wrap(id).classList.add("is-invalid");
    document.getElementById("error-" + id).textContent = text;
    fields[id].el.setAttribute("aria-invalid", "true");
  }
  function clearError(id) {
    wrap(id).classList.remove("is-invalid");
    document.getElementById("error-" + id).textContent = "";
    fields[id].el.removeAttribute("aria-invalid");
  }

  function validate() {
    var first = null;
    function bad(id, text) { setError(id, text); if (!first) first = fields[id].el; }
    Object.keys(fields).forEach(clearError);
    if (!val("name")) bad("name", fields.name.msg);
    if (!val("email")) bad("email", fields.email.msg);
    else if (!EMAIL_RE.test(val("email"))) bad("email", "That email address does not look right. Please check it.");
    var phone = val("phone");
    if (phone && (phone.replace(/\D/g, "").length < 7 || !/^[0-9+().\-\s]+(ext\.?\s*\d+)?$/i.test(phone))) {
      bad("phone", "Please enter a phone number, or leave this blank.");
    }
    if (!val("reason")) bad("reason", fields.reason.msg);
    if (!val("message")) bad("message", fields.message.msg);
    if (first) { first.focus(); return false; }
    return true;
  }

  Object.keys(fields).forEach(function (id) {
    var ev = id === "reason" ? "change" : "input";
    fields[id].el.addEventListener(ev, function () {
      if (wrap(id).classList.contains("is-invalid") && fields[id].el.value.trim()) clearError(id);
    });
  });

  function mailtoHref() {
    var subject = "plinymiller.com contact: " + val("reason");
    var body = [
      "Name: " + val("name"),
      "Email: " + val("email"),
      "Phone: " + (val("phone") || "(not given)"),
      "Reason: " + val("reason"),
      "",
      val("message")
    ].join("\n");
    return "mailto:" + fallback + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function payload() {
    var p = new URLSearchParams();
    p.set("name", val("name"));
    p.set("email", val("email"));
    p.set("phone", val("phone"));
    p.set("reason", val("reason"));
    /* The b-tuff.co Apps Script reads "topic" and puts it in the subject. */
    p.set("topic", "plinymiller.com: " + val("reason"));
    p.set("message", "Sent from the plinymiller.com contact page.\n\n" + val("message"));
    p.set("_source", "plinymiller.com");
    p.set("_honey", document.getElementById("website").value);
    p.set("_elapsed_ms", String(Date.now() - loadedAt));
    p.set("_page", location.href);
    return p;
  }

  /* Apps Script web apps redirect to script.googleusercontent.com and do not
     send CORS headers, so a cors-mode fetch fails even when the mail was sent.
     A completed no-cors (opaque) request is treated as sent, the same way the
     b-tuff.co contact form does it. If fetch is unavailable, post through a
     hidden iframe instead. */
  function send(body) {
    if (typeof fetch === "function") {
      return fetch(endpoint, { method: "POST", mode: "no-cors", redirect: "follow", body: body });
    }
    return postThroughIframe(body);
  }

  function postThroughIframe(body) {
    return new Promise(function (resolve, reject) {
      var frame = document.createElement("iframe");
      frame.name = "pm-contact-sink";
      frame.setAttribute("title", "");
      frame.style.cssText = "position:absolute;width:1px;height:1px;left:-9999px;border:0;";
      var work = document.createElement("form");
      work.action = endpoint;
      work.method = "POST";
      work.target = "pm-contact-sink";
      work.style.display = "none";
      body.forEach(function (value, key) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        work.appendChild(input);
      });
      var done = false;
      var timer = window.setTimeout(function () {
        if (done) return;
        done = true;
        cleanup();
        resolve();
      }, 8000);
      frame.addEventListener("load", function () {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        cleanup();
        resolve();
      });
      function cleanup() {
        if (work.parentNode) work.parentNode.removeChild(work);
        if (frame.parentNode) frame.parentNode.removeChild(frame);
      }
      document.body.appendChild(frame);
      document.body.appendChild(work);
      try { work.submit(); } catch (err) {
        window.clearTimeout(timer);
        cleanup();
        reject(err);
      }
    });
  }

  function showSuccess(mode) {
    form.hidden = true;
    errorPanel.hidden = true;
    if (mode === "mailto") {
      successTitle.textContent = "Your email app should now be open.";
      successText.textContent = "Press send in your email app to deliver your message to " + fallback + ".";
      var link = document.getElementById("success-mailto");
      link.href = mailtoHref();
      successNote.hidden = false;
    } else {
      successTitle.textContent = "Thank you. Your message was sent.";
      successText.textContent = "We will read it and write back to you at " + val("email") + ".";
      successNote.hidden = true;
    }
    successPanel.hidden = false;
    successTitle.focus();
  }

  function showError() {
    var link = document.getElementById("error-mailto");
    if (link) link.href = mailtoHref();
    errorPanel.hidden = false;
    errorPanel.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorPanel.hidden = true;
    if (!validate()) return;

    if (document.getElementById("website").value) { showSuccess(endpoint ? "sent" : "mailto"); return; }

    if (!endpoint) {
      window.location.href = mailtoHref();
      showSuccess("mailto");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending\u2026";
    send(payload()).then(function () {
      showSuccess("sent");
    }).catch(function () {
      showError();
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send message";
    });
  });
})();
