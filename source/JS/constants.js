// Společný registr pro výběr role, nadpis, navigaci i tagy viditelnosti.
const CAMPAIGNS = {
  RISE: {
    title: "Rise of the Empire",
    nav: "source/json/NavBar.json",
    roles: {
      DM: "DM", ALGAAR: "Algaar", KRAG: "Krag", LYBA: "Lyba",
      RAAL: "Raal", SADOSU: "Sadosu", TOHRU: "Tohru"
    }
  },
  NEVERWITCH: {
    title: "Neverwitch all along",
    nav: "source/json/NavBarNever.json",
    roles: { DM: "DM", HENRY: "Henry Bastle", MELORIA: "Meloria", JACHYM: "Jáchym Podolský" }
  },
  REDCITY: {
    title: "Red City of Faith",
    nav: "source/json/NavBarRedCity.json",
    roles: { DM: "DM", JOZA: "Józa", GOLIATH: "Goliath" }
  },
  HUT: {
    title: "The Hut",
    nav: "source/json/NavBarHut.json",
    home: "notes/The Hut/Úvod.md",
    wallpaper: "Images/page_ui/hut.jpg",
    roles: {
      DM: "DM", HURIN: "Ser Hurin Solanis", NORMANTHOS: "Normanthos Balkathos",
      THANIS: "Thanis Niceforos", SHAKEL: "Shakel Silva Belus",
      BRELLKNOCK: "Brellknock Shadeskulk", FERIN: "Ferin Inachos"
    }
  },
  REDGLASS: {
    title: "Under the Red Glass",
    nav: "source/json/NavBarRedGlass.json",
    home: "notes/Under the Red Glass/Úvod.md",
    wallpaper: "Images/redglasswalpaper.png",
    roles: {
      DM: "DM", ROZALINA: "Rozalína", OLTHA: "Oltha Elingoll",
      ANDARNA: "Andarna", BIMBO: "Bimbo Šourek", FRESA: "Fresa"
    }
  }
};

const PLAYERS = new Set(Object.values(CAMPAIGNS).flatMap(c => Object.keys(c.roles)));
const params = new URLSearchParams(location.search);
const requestedCampaign = params.get("campaign") || localStorage.getItem("selectedCampaign");
const campaignId = Object.hasOwn(CAMPAIGNS, requestedCampaign) ? requestedCampaign : "RISE";
const campaign = CAMPAIGNS[campaignId];
