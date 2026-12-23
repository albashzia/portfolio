(function () {
  const grid = document.getElementById("certificates");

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
    append("h3", cert.title, "cert-h2");

    const link = append("a", "View Certificate", "cert-link");
    link.href = cert.credentialUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", "View Certificate for " + cert.title);
    return card;
  }

  async function loadCertificates() {
    const response = await fetch("./data/certifications.json");
    if (!response.ok) throw new Error("Certificate data unavailable");
    const records = await response.json();
    const featured = records.filter((cert) => cert.featured);
    grid.replaceChildren(...featured.map(createCard));
  }

  loadCertificates().catch((error) => {
    console.error(error);
    grid.textContent = "Unable to load certificates. Please reload the page.";
  });
})();
