import { film } from "/film.js";
const [one, two] = [...document.querySelectorAll(".film")];
for (const box of [one, two]) {
  film(box);
  const slab = box.querySelector(".slab");
  slab.insertAdjacentHTML("afterbegin", '<div class="under"></div><div class="edge l"></div><div class="edge r"></div><div class="edge t"></div>');
}
one.querySelector(".back").remove();
one.querySelector(".slab").insertAdjacentHTML("beforeend", '<div class="face front"><img src="/art/v1/lights.webp"></div>');
two.querySelector("header").lastChild.textContent = "First Atmosphere";
