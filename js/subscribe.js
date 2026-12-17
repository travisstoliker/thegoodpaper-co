(function () {
  var messages = {
    "1": "You are in. Issue No. 1 is on its way to your inbox now.",
    already: "You are already on the list for The Good Paper.",
    invalid: "Enter a valid email address.",
    error: "The list could not take that address. Please try again.",
    limited: "Too many tries from this connection. Please try again in a little while."
  };

  function show(message, kind) {
    var el = document.getElementById("signup-status");
    if (!el) return;
    el.hidden = false;
    el.textContent = message;
    el.classList.remove("is-ok", "is-error");
    el.classList.add(kind === "error" ? "is-error" : "is-ok");
  }

  function safeMessage(data, fallback) {
    if (!data || typeof data.message !== "string") return fallback;
    var message = data.message.trim();
    if (!message || message.length > 240) return fallback;
    var blocked = new RegExp(["button", "down"].join("") + "|" + ["res", "end"].join("") + "|api[_ ]?key|authorization|\\btoken\\b", "i");
    if (blocked.test(message)) return fallback;
    return message;
  }

  try {
    var flag = new URLSearchParams(window.location.search).get("subscribed");
    if (flag && Object.prototype.hasOwnProperty.call(messages, flag)) {
      var kind = flag === "invalid" || flag === "error" ? "error" : "ok";
      show(messages[flag], kind);
    }
  } catch (err) {
    // The page still works if the query string cannot be read.
  }

  var form = document.getElementById("signup-form");
  if (!form || !window.fetch) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var input = form.querySelector("input[name='email']");
    var button = form.querySelector("button[type='submit']");
    var email = input ? input.value.trim() : "";
    var trap = form.querySelector("input[name='website']");
    var website = trap ? trap.value : "";
    if (!email || (input && input.validity && !input.validity.valid)) {
      show(messages.invalid, "error");
      if (input) input.focus();
      return;
    }
    if (button) button.disabled = true;
    var previous = button ? button.textContent : "";
    if (button) button.textContent = "Sending";

    fetch("/api/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ email: email, website: website })
    })
      .then(function (response) {
        return response.text().then(function (text) {
          var data = {};
          try {
            data = JSON.parse(text);
          } catch (err) {
            data = {};
          }
          return { ok: response.ok, status: response.status, data: data };
        });
      })
      .then(function (result) {
        var fallback = result.status === 429 ? messages.limited : (result.ok ? messages["1"] : messages.error);
        var message = safeMessage(result.data, fallback);
        var good = result.ok && result.data && result.data.ok === true;
        show(message, good ? "ok" : "error");
        if (good && input) input.value = "";
      })
      .catch(function () {
        show(messages.error, "error");
      })
      .then(function () {
        if (!button) return;
        button.disabled = false;
        button.textContent = previous || "Subscribe free";
      });
  });
})();
