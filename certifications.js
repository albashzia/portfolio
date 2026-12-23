(function () {
  const grid = document.getElementById("certificates");
  const filters = document.getElementById("cert-filters");

  function createCard(cert) {
    const card = document.createElement("article");
    card.className = "cert-card";

    function append(tag, text, className) {
      const element = document.createElement(tag);
      element.textContent = text;
      element.className = className;
      card.append(element);
      return element;
    }

    append("span", cert.provider, "cert-provider");
    append(filters ? "h2" : "h3", cert.title, "cert-h2");
    if (filters) {
      append("span", cert.domain, "cert-domain");
      if (cert.credentialType) append("span", cert.credentialType, "cert-type");
      if (cert.completionDate) append("time", cert.completionDate, "cert-date");
    }

    const link = append("a", "View Certificate", "cert-link");
    link.href = cert.credentialUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", "View Certificate for " + cert.title);
    return card;
  }

  function render(records) {
    grid.replaceChildren(...records.map(createCard));
    if (filters) {
      document.getElementById("cert-count").textContent = records.length
        ? records.length + (records.length === 1 ? " certificate" : " certificates")
        : "0 certificates found. Try another search or reset the filters.";
    }
  }

  function initCatalog(records) {
    const { query, provider, domain } = filters.elements;
    for (const select of [provider, domain]) {
      const values = new Set(records.map((cert) => cert[select.name]));
      // Keep the full domain list available even without a current match.
      if (select === domain) values.add("Backend Development");
      for (const value of [...values].sort()) {
        select.add(new Option(value, value));
      }
    }

    function update() {
      const term = query.value.trim().toLowerCase();
      render(records.filter((cert) =>
        (!provider.value || cert.provider === provider.value) &&
        (!domain.value || cert.domain === domain.value) &&
        [cert.title, cert.provider, cert.domain].some((value) =>
          value.toLowerCase().includes(term)
        )
      ));
    }

    filters.addEventListener("submit", (event) => event.preventDefault());
    filters.addEventListener("input", update);
    filters.addEventListener("reset", () => render(records));
    update();
  }

  async function loadCertificates() {
    const response = await fetch("./data/certifications.json");
    if (!response.ok) throw new Error("Certificate data unavailable");
    const records = await response.json();
    if (filters) {
      initCatalog(records.sort((a, b) => a.title.localeCompare(b.title)));
    } else {
      render(records.filter((cert) => cert.featured));
    }
  }

  loadCertificates().catch((error) => {
    console.error(error);
    grid.textContent = "Unable to load certificates. Please reload the page.";
  });
})();
