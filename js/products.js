/* ==========================================================
   PRODUCT DATA + SMALL CARDS (all in this one file)
   "id" must match the data-filter value in products.html and
   the folder name under images/products/.
   "photoCount" = how many small cards / photos for that category.
   Photos are named id-1.jpg, id-2.jpg ... for example
   images/products/earrings/earrings-1.jpg
   "shape" is "arch" (rounded top) or "rect" (soft-edged rectangle).
   ========================================================== */
const PRODUCTS = [
  { id: "earrings", name: "Earrings", photoCount: 8, shape: "arch",
    description: "[Placeholder: description to be written by owner]",
    price: "[Placeholder: price to be added by owner]" },
  { id: "joodas", name: "Joodas", photoCount: 2, shape: "arch",
    description: "[Placeholder: description to be written by owner]",
    price: "[Placeholder: price to be added by owner]" },
  { id: "chocolate-boxes", name: "Chocolate boxes", photoCount: 2, shape: "arch",
    description: "[Placeholder: description to be written by owner]",
    price: "[Placeholder: price to be added by owner]" },
  { id: "art-work", name: "Art work", photoCount: 8, shape: "rect",
    description: "[Placeholder: description to be written by owner]",
    price: "[Placeholder: price to be added by owner]" }
];

PRODUCTS.forEach(function (product) {
  product.photos = [];
  for (let n = 1; n <= product.photoCount; n++) {
    product.photos.push(`images/products/${product.id}/${product.id}-${n}.jpg`);
  }
});

/* Small cards: one per photo. Runs after main.js has finished. */
window.addEventListener("load", function () {
  setTimeout(function () {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    let visible = [];
    let current = 0;

    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.innerHTML =
      '<button type="button" class="btn btn-ghost lb-close">Close</button>' +
      '<figure class="lb-figure"><img class="lb-image" alt="">' +
      '<figcaption class="lb-caption"></figcaption></figure>' +
      '<div class="lb-controls">' +
      '<button type="button" class="btn btn-ghost lb-prev">Previous</button>' +
      '<button type="button" class="btn btn-ghost lb-next">Next</button></div>';
    document.body.appendChild(box);
    const bigImg = box.querySelector(".lb-image");
    const caption = box.querySelector(".lb-caption");

    function show(i) {
      current = (i + visible.length) % visible.length;
      bigImg.src = visible[current].src;
      bigImg.alt = visible[current].label;
      caption.textContent = visible[current].label;
    }
    box.querySelector(".lb-close").onclick = () => box.close();
    box.querySelector(".lb-prev").onclick = () => show(current - 1);
    box.querySelector(".lb-next").onclick = () => show(current + 1);
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

    function build(filter) {
      grid.innerHTML = "";
      visible = [];
      PRODUCTS.filter((p) => filter === "all" || p.id === filter).forEach(function (product) {
        product.photos.forEach(function (src, n) {
          const label = product.name + " " + (n + 1);
          const index = visible.length;
          visible.push({ src: src, label: label });

          const card = document.createElement("article");
          card.className = "card" + (product.shape === "rect" ? " card--rect" : "");

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "card-photo-btn";
          btn.setAttribute("aria-label", "View " + label);

          const photo = document.createElement("img");
          photo.className = "card-photo";
          photo.src = src;
          photo.alt = label;
          photo.addEventListener("error", function () {
            const ph = document.createElement("div");
            ph.className = "card-photo ph";
            ph.innerHTML = "<span>Photo placeholder: add " + src + "</span>";
            photo.replaceWith(ph);
          });
          btn.appendChild(photo);
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            show(index);
            box.showModal();
          });

          const body = document.createElement("div");
          body.className = "card-body";
          body.innerHTML = "<h3>" + label + "</h3>";

          card.appendChild(btn);
          card.appendChild(body);
          grid.appendChild(card);
        });
      });
    }

    document.querySelectorAll(".chip").forEach(function (old) {
      const chip = old.cloneNode(true);
      old.replaceWith(chip);
      chip.addEventListener("click", function (e) {
        e.stopPropagation();
        document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
        chip.setAttribute("aria-pressed", "true");
        build(chip.dataset.filter);
      });
    });

    const params = new URLSearchParams(window.location.search);
const category = params.get("category");

const validCategory = PRODUCTS.some(p => p.id === category)
  ? category
  : "earrings";

build(validCategory);

document.querySelectorAll(".chip").forEach(function (chip) {
  const active = chip.dataset.filter === validCategory;
  chip.setAttribute("aria-pressed", active ? "true" : "false");
});
  }, 0);
});