/* Desi Vibes: shared behaviour for every page.
   Runs after js/config.js and js/products.js (see the script order in each HTML file). */
(function () {
  "use strict";

  const NOT_SET_MESSAGE = "The WhatsApp number is not set yet. Edit WHATSAPP_NUMBER in js/config.js.";
  const NAV_LINKS = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "about.html", label: "About", page: "about" },
    { href: "products.html", label: "Products", page: "products" },
    { href: "contact.html", label: "Contact", page: "contact" }
  ];
  const currentPage = document.body.dataset.page;

  /* WhatsApp helpers: the number comes only from js/config.js */
  function isWhatsappReady() {
    return /^\d{8,15}$/.test(WHATSAPP_NUMBER);
  }
  function buildWhatsappLink(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* 1. Shared header and footer: written once, used on every page */
  const menuLinks = NAV_LINKS.map(function (item) {
    const currentMark = item.page === currentPage ? ' aria-current="page"' : "";
    return `<a href="${item.href}"${currentMark}>${item.label}</a>`;
  }).join("");

  document.querySelector("#site-header").innerHTML = `
    <div class="wrap bar">
      <a class="brand" href="index.html">
        <img src="images/logo/logo.png" alt="Desi Vibes logo" data-ph="Logo placeholder: add your logo file at images/logo/logo.png">
      </a>
      <button class="nav-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav id="nav" aria-label="Main">${menuLinks}</nav>
    </div>`;

  document.querySelector("#site-footer").innerHTML = `
    <div class="wrap foot">
      <div>
        <p class="foot-title">Desi Vibes</p>
        <p>paper cutwork | fabric art</p>
      </div>
      <div>
        <p><a class="js-wa" data-msg="Hello Desi Vibes! I have a question." href="#">Chat on WhatsApp</a></p>
      </div>
      <nav class="foot-nav" aria-label="Footer">${menuLinks}</nav>
    </div>`;

  const floatingButton = document.createElement("a");
  floatingButton.className = "wa-float js-wa";
  floatingButton.href = "#";
  floatingButton.textContent = "WhatsApp us";
  floatingButton.dataset.msg = "Hello Desi Vibes! I’d like to know more about your products.";
  document.body.appendChild(floatingButton);

  /* 2. Product cards built from the PRODUCTS array (js/products.js).
        showDetails is true on the Products page (photo opens the gallery)
        and false on the Home page (photo links to the Products page). */
  function buildCard(product, showDetails) {
    const firstPhoto = product.photos[0];
    const secondPhoto = product.photos[1];
    const hoverPhoto = secondPhoto
      ? `<img class="card-photo card-photo-alt" src="${secondPhoto}" alt="" width="800" height="600" loading="lazy">`
      : "";
    const photos = `
      <img class="card-photo" src="${firstPhoto}" alt="${product.name}" width="800" height="600" loading="lazy" data-ph="Photo placeholder: add ${firstPhoto}">
      ${hoverPhoto}`;
    const photoLink = showDetails
      ? `<button type="button" class="card-photo-btn" data-id="${product.id}" aria-label="View photos of ${product.name}">${photos}</button>`
      : `<a class="card-photo-btn" href="products.html?category=${product.id}" aria-label="See ${product.name.toLowerCase()}">${photos}</a>`;
    const details = showDetails
      ? `<p class="tbf">${product.description}</p><p class="tbf">${product.price}</p>`
      : "";
    const action = showDetails
      ? `<a class="btn js-wa" href="#" data-msg="Hello Desi Vibes! I’m interested in: ${product.name}.">Enquire on WhatsApp</a>`
      : `<a class="link" href="products.html?category=${product.id}">See ${product.name.toLowerCase()}</a>`;
    return `
      <article class="card" data-cat="${product.id}">
        ${photoLink}
        <div class="card-body">
          <h3>${product.name}</h3>
          ${details}
          ${action}
        </div>
      </article>`;
  }

  const productGrid = document.querySelector("#product-grid");
  const homeProducts = document.querySelector("#home-products");
  if (productGrid) {
    productGrid.innerHTML = PRODUCTS.map(function (product) { return buildCard(product, true); }).join("");
  }
  if (homeProducts) {
    homeProducts.innerHTML = PRODUCTS.map(function (product) { return buildCard(product, false); }).join("");
  }

  /* The hover photo is optional: if the second photo file is missing, remove it quietly */
  document.querySelectorAll(".card-photo-alt").forEach(function (image) {
    if (image.complete && image.naturalWidth === 0) {
      image.remove();
    } else {
      image.addEventListener("error", function () { image.remove(); }, { once: true });
    }
  });

  /* 3. Mobile menu: toggles the "open" class */
  const menuButton = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#nav");
  menuButton.addEventListener("click", function () {
    const isOpen = menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", isOpen);
  });

  /* 4. Placeholders: a labelled box replaces any photo or logo file that is missing */
  function showPlaceholder(image) {
    const box = document.createElement("div");
    box.className = `ph ${image.className}`;
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", image.alt);
    box.innerHTML = `<span>${image.dataset.ph}</span>`;
    image.replaceWith(box);
  }
  document.querySelectorAll("img[data-ph]").forEach(function (image) {
    if (image.complete && image.naturalWidth === 0) {
      showPlaceholder(image);
    } else {
      image.addEventListener("error", function () { showPlaceholder(image); }, { once: true });
    }
  });

  /* 5. WhatsApp links: every button and link uses WHATSAPP_NUMBER from js/config.js */
  document.querySelectorAll(".js-wa").forEach(function (link) {
    link.href = isWhatsappReady() ? buildWhatsappLink(link.dataset.msg || "Hello Desi Vibes!") : "#";
    link.target = "_blank";
    link.rel = "noopener";
    link.addEventListener("click", function (event) {
      if (!isWhatsappReady()) {
        event.preventDefault();
        alert(NOT_SET_MESSAGE);
      }
    });
  });

  /* 6. Category filter: one listener on the parent (event delegation) */
  const filterBar = document.querySelector(".filters");
  if (filterBar) {
    const showCategory = function (category) {
      filterBar.querySelectorAll(".chip").forEach(function (chip) {
        chip.setAttribute("aria-pressed", chip.dataset.filter === category);
      });
      document.querySelectorAll("#product-grid .card").forEach(function (card) {
        card.classList.toggle("is-hidden", !(category === "all" || card.dataset.cat === category));
      });
    };

    filterBar.addEventListener("click", function (event) {
      const chip = event.target.closest(".chip");
      if (chip) {
        showCategory(chip.dataset.filter);
      }
    });

    /* Links like products.html#joodas open with that category selected */
    const hashCategory = location.hash.replace("#", "");
    const isKnownCategory = PRODUCTS.some(function (product) { return product.id === hashCategory; });
    showCategory(isKnownCategory ? hashCategory : "all");
  }

  /* 7. Photo gallery on the Products page: a native <dialog> that shows every photo of a product */
  if (productGrid) {
    const lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-label", "Photo gallery");
    lightbox.innerHTML = `
      <button type="button" class="btn btn-ghost lb-close" aria-label="Close gallery">Close</button>
      <figure class="lb-figure">
        <img class="lb-image" alt="" width="800" height="600" hidden>
        <div class="lb-missing ph" hidden></div>
        <figcaption class="lb-caption"></figcaption>
      </figure>
      <div class="lb-controls">
        <button type="button" class="btn lb-prev" aria-label="Previous photo">Previous</button>
        <button type="button" class="btn lb-next" aria-label="Next photo">Next</button>
      </div>`;
    document.body.appendChild(lightbox);

    const galleryImage = lightbox.querySelector(".lb-image");
    const galleryMissing = lightbox.querySelector(".lb-missing");
    const galleryCaption = lightbox.querySelector(".lb-caption");
    const galleryControls = lightbox.querySelector(".lb-controls");
    let activeProduct = null;
    let activeIndex = 0;

    function showGalleryPhoto() {
      const path = activeProduct.photos[activeIndex];
      galleryImage.hidden = true;
      galleryMissing.hidden = true;
      galleryMissing.textContent = `Photo placeholder: add ${path}`;
      galleryImage.alt = `${activeProduct.name}, photo ${activeIndex + 1}`;
      galleryImage.src = path;
      galleryCaption.textContent = `${activeProduct.name}: photo ${activeIndex + 1} of ${activeProduct.photos.length}`;
      galleryControls.hidden = activeProduct.photos.length < 2;
    }

    function stepGalleryPhoto(step) {
      const total = activeProduct.photos.length;
      activeIndex = (activeIndex + step + total) % total;
      showGalleryPhoto();
    }

    galleryImage.addEventListener("load", function () {
      galleryImage.hidden = false;
      galleryMissing.hidden = true;
    });
    galleryImage.addEventListener("error", function () {
      galleryImage.hidden = true;
      galleryMissing.hidden = false;
    });

    /* One listener on the grid opens the gallery for whichever card photo was clicked */
    productGrid.addEventListener("click", function (event) {
      const photoButton = event.target.closest(".card-photo-btn");
      if (!photoButton) {
        return;
      }
      activeProduct = PRODUCTS.find(function (product) { return product.id === photoButton.dataset.id; });
      activeIndex = 0;
      showGalleryPhoto();
      lightbox.showModal();
    });

    lightbox.querySelector(".lb-close").addEventListener("click", function () { lightbox.close(); });
    lightbox.querySelector(".lb-prev").addEventListener("click", function () { stepGalleryPhoto(-1); });
    lightbox.querySelector(".lb-next").addEventListener("click", function () { stepGalleryPhoto(1); });

    /* Clicking the dark area outside the box closes it; arrow keys move between photos */
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
    lightbox.addEventListener("keydown", function (event) {
      if (!activeProduct || activeProduct.photos.length < 2) {
        return;
      }
      if (event.key === "ArrowLeft") {
        stepGalleryPhoto(-1);
      }
      if (event.key === "ArrowRight") {
        stepGalleryPhoto(1);
      }
    });
  }

  /* 8. Contact form: checks the fields, then opens WhatsApp with a pre-filled message (no backend) */
  const enquiryForm = document.querySelector("#enquiry");
  if (enquiryForm) {
    const formStatus = document.querySelector("#form-status");
    enquiryForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }
      if (!isWhatsappReady()) {
        formStatus.textContent = NOT_SET_MESSAGE;
        return;
      }
      const formData = new FormData(enquiryForm);
      const message = `Hello Desi Vibes! My name is ${formData.get("name")}.\nInterested in: ${formData.get("product")}\nMessage: ${formData.get("message")}`;
      window.open(buildWhatsappLink(message), "_blank", "noopener");
      formStatus.textContent = "Opening WhatsApp with your message. Press send there to finish.";
    });
  }
})();