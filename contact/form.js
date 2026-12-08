(function () {
  var cfg = window.PM_CONTACT || {};
  var endpoint = String(cfg.endpoint || "").trim();
  var configured = /^https:\/\/script\.google\.com\/macros\/s\/[^\/]+\/exec$/.test(endpoint);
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
    p.set("message", val("message"));
    p.set("_honey", document.getElementById("website").value);
    p.set("_elapsed_ms", String(Date.now() - loadedAt));
    p.set("_page", location.href);
    return p;
  }

  /* Sends the fields as application/x-www-form-urlencoded, a "simple"
     content type, so the browser sends no CORS preflight. Apps Script web
     apps answer through a script.googleusercontent.com redirect that carries
     Access-Control-Allow-Origin: *, so the JSON reply can be read here.
     Resolves with the parsed reply, e.g. {ok:true} or {ok:false,error:"busy"}.
     Rejects if the request fails or the reply cannot be read. */
  function send(body) {
    return fetch(endpoint, {
      method: "POST",
      mode: "cors",
      redirect: "follow",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: body.toString()
    }).then(function (res) {
      if (!res.ok) throw new Error("http " + res.status);
      return res.text();
    }).then(function (text) {
      var data = JSON.parse(text);
      if (!data || typeof data.ok !== "boolean") throw new Error("bad reply");
      return data;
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

  function showError(code) {
    var title = document.getElementById("error-title");
    if (title) {
      title.textContent = code === "busy"
        ? "The contact form is busy right now."
        : "Your message did not go through.";
    }
    var link = document.getElementById("error-mailto");
    if (link) link.href = mailtoHref();
    errorPanel.hidden = false;
    errorPanel.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorPanel.hidden = true;
    if (!validate()) return;

    if (document.getElementById("website").value) { showSuccess(configured ? "sent" : "mailto"); return; }

    if (!configured) {
      window.location.href = mailtoHref();
      showSuccess("mailto");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending\u2026";
    send(payload()).then(function (data) {
      if (data.ok) showSuccess("sent");
      else showError(data.error);
    }).catch(function () {
      showError();
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send message";
    });
  });
})();
