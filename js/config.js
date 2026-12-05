// Central configuration for the public site.
//
// Zero-config on GitHub Pages: when the site is served from
// https://<user>.github.io/GamerWorld/, the content base and site URL are
// derived automatically from the hostname. Manual overrides below take
// precedence (use them only for custom domains or local development).

(function(){
  var OVERRIDE = {
    // CONTENT_BASE: "https://your-name.github.io/GamerWorld-Content",
    // SITE_URL:     "https://your-name.github.io/GamerWorld",
    CONTENT_BASE: "",
    SITE_URL: ""
  };

  function detect() {
    var host = location.hostname;
    if (!host || host === "localhost" || host === "127.0.0.1" || location.protocol === "file:") {
      return null; // local preview - cannot derive
    }
    var m = host.match(/^([a-z0-9-]+)\.github\.io$/i);
    if (m) {
      var user = m[1];
      var pathBase = location.pathname.replace(/\/[^\/]*\.html?$/, "/").replace(/\/+$/, "");
      // Site lives at /GamerWorld (repo name). Content lives at /GamerWorld-Content.
      var sitePath = pathBase && pathBase !== "" ? pathBase : "/GamerWorld";
      var site = "https://" + user + ".github.io" + sitePath;
      // If the site itself is not under /GamerWorld (user site or renamed repo),
      // fall back to the sibling of the current path.
      var content;
      if (/\/GamerWorld$/i.test(site)) {
        content = site.replace(/\/GamerWorld$/i, "/GamerWorld-Content");
      } else {
        content = site.replace(/\/[^\/]+$/, "") + "/GamerWorld-Content";
      }
      return { content: content, site: site };
    }
    return null;
  }

  // localStorage overrides (useful for local testing across two ports)
  var lsContent = "", lsSite = "";
  try {
    lsContent = localStorage.getItem("gw_content_base") || "";
    lsSite = localStorage.getItem("gw_site_url") || "";
  } catch (e) { /* storage unavailable */ }

  var detected = detect();
  var contentBase = OVERRIDE.CONTENT_BASE || lsContent || (detected && detected.content) || "https://your-username.github.io/GamerWorld-Content";
  var siteUrl = OVERRIDE.SITE_URL || lsSite || (detected && detected.site) || "https://your-username.github.io/GamerWorld";

  if (!(detected || lsContent || OVERRIDE.CONTENT_BASE)) {
    console.warn("[GamerWorld] Content base could not be auto-detected (local preview?). " +
      "Set gw_content_base in localStorage or edit js/config.js.");
  }

  window.GW_CONFIG = {
    CONTENT_BASE: contentBase.replace(/\/+$/, ""),
    SITE_URL: siteUrl.replace(/\/+$/, ""),
    SITE_NAME: "GamerWorld",
    DISCORD_INVITE: "", // e.g. "https://discord.gg/xxxx" - the widget hides itself when empty
    DEFAULT_THUMB: "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><text x="50%" y="50%" font-family="Arial,sans-serif" font-size="44" font-weight="700" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">GamerWorld</text></svg>'
    )
  };
})();
