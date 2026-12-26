function renderRoles() {
  document.getElementById("campaign-title").textContent = campaign.title;
  document.title = campaign.title + " · Výběr postavy";
  const container = document.getElementById("roles");
  for (const [role, name] of Object.entries(campaign.roles)) {
    const link = document.createElement("a");
    link.className = "role";
    link.textContent = name;
    link.href = "notes.html?" + new URLSearchParams({campaign: campaignId, role});
    container.appendChild(link);
  }
}

function showBackground() {
  if (campaign.wallpaper) {
    document.body.style.backgroundImage = 'url("' + campaign.wallpaper + '")';
    return;
  }
  let index = Math.floor(Math.random() * 25);
  function rotate() {
    document.body.style.backgroundImage = 'url("Images/page_ui/background_' + index + '.jpg")';
    index = (index + 1) % 25;
  }
  rotate();
  setInterval(rotate, 10000);
}

showBackground();
renderRoles();
