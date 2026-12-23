const res = await fetch("https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@500;600;700;800;900&family=IBM+Plex+Mono:wght@500;600;700&display=swap");
console.log("Google fonts status:", res.status);
const css = await res.text();
console.log("Cairo woff2 matches:", (css.match(/Cairo/g) || []).length);
