/* Homepage homelab status panel: live data from the public homelab
   live-status API. Shows an explicit "Unavailable" state on fetch failure
   instead of leaving stale placeholders. */
(function () {
  var API = "https://status.timmybtech.com";
  var TIMEOUT_MS = 10000;

  function el(id) {
    return document.getElementById(id);
  }

  function setText(id, text) {
    var node = el(id);
    if (node) node.textContent = text;
  }

  /* Colour comes from CSS on [data-state]; the text label always stays. */
  function setState(state) {
    var stats = el("homelab-stats");
    if (stats) stats.setAttribute("data-state", state);
  }

  function countUp(items) {
    return items.filter(function (i) {
      return i && i.status === "up";
    }).length;
  }

  function timeAgo(iso) {
    var then = new Date(iso).getTime();
    if (isNaN(then)) return "unknown";
    var mins = Math.max(0, Math.round((Date.now() - then) / 60000));
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + "h ago";
    return Math.round(hours / 24) + "d ago";
  }

  function renderUnavailable() {
    setState("bad");
    setText("metric-status-text", "Unavailable");
    setText("metric-services", "--/--");
    setText("metric-infra", "--/--");
    setText("metric-last-updated", "Unavailable");
  }

  var controller = new AbortController();
  var timeoutId = setTimeout(function () {
    controller.abort();
  }, TIMEOUT_MS);

  fetch(API + "/api/v1/status", {
    cache: "no-store",
    signal: controller.signal,
  })
    .then(function (r) {
      clearTimeout(timeoutId);
      if (!r.ok) throw new Error("status fetch failed");
      return r.json();
    })
    .then(function (data) {
      var services = (data && data.services) || [];
      var infra = ((data && data.hosts) || []).concat(
        (data && data.nodes) || [],
      );
      var servicesUp = countUp(services);
      var infraUp = countUp(infra);
      var total = services.length + infra.length;
      /* An empty snapshot (collector wrote nothing) is never "operational". */
      var operational = total > 0 && servicesUp + infraUp === total;

      setState(operational ? "ok" : "warn");
      setText("metric-status-text", operational ? "Operational" : "Degraded");
      setText("metric-services", servicesUp + "/" + services.length);
      setText("metric-infra", infraUp + "/" + infra.length);
      setText(
        "metric-last-updated",
        data && data.generated_at ? timeAgo(data.generated_at) : "unknown",
      );
    })
    .catch(function () {
      clearTimeout(timeoutId);
      renderUnavailable();
    });
})();
