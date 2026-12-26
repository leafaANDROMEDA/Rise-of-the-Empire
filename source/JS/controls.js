function openImage(img) {
  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("modalImage");
  modal.style.display = "flex";
  const imgsrc = img.currentTarget.src;
  modalImg.src = imgsrc;
}

function closeImage() {
  document.getElementById("imageModal").style.display = "none";
}

function updateCarousel(carousel) {
  
  const track = carousel.getElementsByClassName('carousel-track')[0];
  const curIdx = +carousel.dataset.currentIndex;
  let width = 2;
  for(let i = 0; i < curIdx; i++) {
    width += track.children[i].clientWidth;
    width += 3;
  }
  
  carousel.style.width = track.children[curIdx].clientWidth + 'px';
  track.style.transform = `translateX(-${width}px)`;
}

function spinCarousel(offset, carousel) {
    const totalSlides = +carousel.dataset.slides;
    let currentIndex = +carousel.dataset.currentIndex;
    let num = (currentIndex + offset + totalSlides) % totalSlides;
    carousel.dataset.currentIndex = num;
    updateCarousel(carousel);
}

// Stejný zápis podporují názvy v menu, tagy v souboru i bloky Player_Info.
function roleId(value) {
  const name = value.replace(/^--|--$/g, '').trim().toUpperCase();
  if (name === 'ALGAR') return 'ALGAAR';
  if (campaignId === 'REDGLASS' && (name === 'KAJA' || name === 'KÁJA')) return 'ANDARNA';
  const entry = Object.entries(campaign.roles).find(([, label]) => label.toUpperCase() === name);
  return entry ? entry[0] : name;
}

// Vrací true, pokud se má položka v aktuálním pohledu skrýt.
function testVisibility(value) {
  if (window.PLAYER_ROLE === 'DM') return false;
  const tags = Array.isArray(value) ? value : [value];
  const roles = tags.map(roleId).filter(id => PLAYERS.has(id));
  return roles.length > 0 && !roles.includes(window.PLAYER_ROLE);
}
