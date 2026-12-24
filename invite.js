(() => {
  "use strict";

  const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
  const tokenPattern = new RegExp("^" + uuid + "$", "i");
  const pathPattern = new RegExp("^/invite/(" + uuid + ")/?$", "i");

  if (document.body.dataset.invitePage === "redirect") {
    // GitHub Pages serves this custom 404 for the existing /invite/<UUID> links.
    const match = pathPattern.exec(window.location.pathname);
    if (!match) return;
    const destination = "/invite.html#" + match[1].toLowerCase();
    document.title = "Roster invitation | FIFOKIT";
    document.getElementById("not-found").hidden = true;
    document.getElementById("opening-invitation").hidden = false;
    document.getElementById("continue-invitation").href = destination;
    window.location.replace(destination);
    return;
  }

  if (document.body.dataset.invitePage !== "landing") return;

  function renderInvitation() {
    const message = document.getElementById("invite-message");
    const button = document.getElementById("open-invitation");
    const help = document.getElementById("invite-help");
    const link = document.getElementById("invite-link");

    button.hidden = true;
    button.removeAttribute("href");
    help.hidden = true;
    link.hidden = true;
    link.textContent = "";

    // Keep the invitation token in the fragment, outside HTTP requests/referrers.
    const rawToken = window.location.hash.slice(1);
    if (!tokenPattern.test(rawToken)) {
      message.textContent = "This invitation link is incomplete or invalid. Ask the sender for a new link.";
      return;
    }
    const token = rawToken.toLowerCase();
    const userAgent = navigator.userAgent || "";
    const android = /Android/i.test(userAgent);
    const apple = /iPhone|iPad|iPod/i.test(userAgent) ||
      (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1);

    if (apple) {
      button.href = "fifokit://invite/" + token;
    } else if (android) {
      const fallback = encodeURIComponent("https://fifokit.com/app/roster/");
      button.href = "intent://fifokit.com/invite/" + token +
        "#Intent;scheme=https;package=com.fifokit.app;S.browser_fallback_url=" + fallback + ";end";
    } else {
      message.textContent = "Open this invitation on the iPhone or Android phone where FIFOKIT is installed.";
      link.textContent = "https://fifokit.com/invite/" + token;
      link.hidden = false;
      return;
    }

    message.textContent = "Open FIFOKIT to review and accept the shared roster invitation.";
    help.textContent = "If FIFOKIT does not open, make sure it is installed and up to date, then tap Open FIFOKIT again.";
    help.hidden = false;
    button.hidden = false;
  }

  // Opening the app requires the person's tap. Acceptance remains inside FIFOKIT.
  renderInvitation();
  window.addEventListener("hashchange", renderInvitation);
})();
