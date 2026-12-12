/* Medium feed: renders ./medium.json (written at deploy time) into
   #medium-feed. Text goes in via textContent and links only get an href
   when they parse as https URLs. */
(function () {
  var PROFILE_URL = "https://medium.com/@tiomothybryant3";
  var TIMEOUT_MS = 10000;

  function httpsUrl(url) {
    try {
      var parsed = new URL(url);
      return parsed.protocol === "https:" ? parsed.href : null;
    } catch (e) {
      return null;
    }
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function messageTile(text, href, linkText) {
    var link = make("a", "mono", linkText);
    link.href = href;
    var p = make("p", null, text);
    p.append(link, ".");
    var tile = make("div", "tile");
    tile.append(p);
    return tile;
  }

  function render(container, data) {
    var items = (data && data.items) || [];
    if (!items.length) {
      container.replaceChildren(
        messageTile(
          "No recent posts found. See ",
          httpsUrl(data && data.profile_url) || PROFILE_URL,
          "Medium",
        ),
      );
      return;
    }

    var list = make("div", "list");
    for (var i = 0; i < items.length; i++) {
      var it = items[i] || {};
      var href = httpsUrl(it.url);
      var item = href ? make("a") : make("div", "list-plain");
      if (href) item.href = href;

      var title = make("div", "list-title");
      title.append(
        make("strong", null, it.title || "Untitled"),
        make("span", "mono", it.published || ""),
      );
      item.append(title);
      if (it.summary) item.append(make("p", null, it.summary));
      list.append(item);
    }
    container.replaceChildren(list);
  }

  var container = document.getElementById("medium-feed");
  if (!container) return;

  var controller = new AbortController();
  var timeoutId = setTimeout(function () {
    controller.abort();
  }, TIMEOUT_MS);

  fetch("./medium.json", { cache: "no-store", signal: controller.signal })
    .then(function (r) {
      clearTimeout(timeoutId);
      if (!r.ok) throw new Error("medium.json fetch failed");
      return r.json();
    })
    .then(function (data) {
      render(container, data);
    })
    .catch(function () {
      clearTimeout(timeoutId);
      container.replaceChildren(
        messageTile(
          "Unable to load the Medium feed right now. See ",
          PROFILE_URL,
          "medium.com/@tiomothybryant3",
        ),
      );
    });
})();
