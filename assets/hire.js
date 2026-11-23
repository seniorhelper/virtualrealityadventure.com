/* Hire form: builds a pre-filled email in the visitor's own mail app. Nothing is sent to or stored on this site. */
(function () {
  "use strict";
  var f = document.getElementById("brief");
  if (!f) return;
  var shown = Date.now();
  var status = document.getElementById("f-status");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (f._honey && f._honey.value.trim()) { status.textContent = "Thanks!"; return; }
    if (Date.now() - shown < 3000) { status.textContent = "Thanks!"; return; }
    var missing = [];
    [["name", "your name"], ["type", "what you're looking for"], ["msg", "your idea"]].forEach(function (p) {
      var el = f.elements[p[0]];
      var bad = !el.value.trim();
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad) missing.push(p[1]);
    });
    if (missing.length) {
      status.textContent = "Please add " + missing.join(", ") + ".";
      f.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    var v = function (n) { return f.elements[n].value.trim().slice(0, 2000); };
    var subject = "VR project: " + v("type");
    var body = "Name: " + v("name") + "\nCompany or project: " + (v("org") || "-") + "\nLooking for: " + v("type") +
      "\nTimeline: " + (v("when") || "-") + "\n\nThe idea:\n" + v("msg") + "\n\n(Sent from virtualrealityadventure.com/hire/)";
    try { if (window.gtag) gtag("event", "generate_lead", { form_id: "hire_brief", page_type: "hire", method: "mailto" }); } catch (_) {}
    window.location.href = "mailto:zach@eyetoad.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.textContent = "Your email app should open now. If it doesn't, email zach@eyetoad.com directly.";
  });
})();
