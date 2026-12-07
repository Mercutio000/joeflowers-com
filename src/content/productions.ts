/**
 * `thumb` is the path of the responsive WebP copies without size or extension.
 * A gallery photo has `<thumb>-320.webp` and `<thumb>-640.webp`; a production's `lead` (its card cover) has
 * `<thumb>-480.webp`, `-800.webp` and `-1200.webp`. Both are written by `npm run production:thumbnails`.
 */
export type ProductionPhoto = { src: string; alt: string; credit?: string; thumb?: string };

/** Each production has its own page; the cards link to it. */
export const productionPath = (id: string) => `/directing/${id}/`;

export const coverWidths = [480, 800, 1200] as const;
export const coverSrcSet = (thumb: string) => coverWidths.map((width) => `${thumb}-${width}.webp ${width}w`).join(", ");
export type Production = {
  id: string;
  title: string;
  year: string;
  note?: string;
  lead: ProductionPhoto;
  photos: readonly ProductionPhoto[];
};

const credit = "Photo: North Valley Arts Academies";

/** `descriptions` is hand-written alt text per photo (null drops a photo), or a photo count when only generic alt text exists. */
function production(
  id: string,
  title: string,
  year: string,
  leadIndex: number,
  descriptions: readonly (string | null)[] | number,
  note?: string,
): Production {
  const list = typeof descriptions === "number"
    ? Array.from({ length: descriptions }, (_, index) => `${title} at North Valley Arts Academies, production photo ${index + 1}`)
    : descriptions;
  const photos = list.map((description, index): ProductionPhoto | null => {
    if (description === null) return null;
    const name = `${id}__${String(index).padStart(2, "0")}`;
    return { src: `/media/productions/${name}.jpg`, thumb: `/media/productions/thumbs/${name}`, alt: description, credit };
  });

  const lead = photos[leadIndex]!;
  return {
    id,
    title,
    year,
    note,
    lead: { src: `/media/productions/${id}-cover.jpg`, thumb: `/media/productions/covers/${id}`, alt: lead.alt, credit: lead.credit },
    photos: [lead, ...photos.filter((photo) => photo !== null && photo !== lead)],
  };
}

export const productions = [
  production("chicago-2025", "Chicago", "2025", 3, [
    "Performers in red and black costumes beneath a ringmaster's raised arm",
    "Two performers isolated in a spotlight against a black backdrop",
    "Silhouetted ringmaster gesturing toward a performer suspended on a hoop",
    "The full ensemble beneath a striped circus canopy and red stage lighting",
    "Two performers face each other under blue light beside a platform",
    "Aerial performers spread across long silks beneath a striped curtain",
    "Three performers in colorful costumes pose at center stage",
    "The ensemble arranged diagonally below bright pink and red lights",
    "One performer raises both arms over a seated performer",
    "A group in bright green costumes poses on a blue-lit stage",
    "The ensemble lines up below the illuminated Chicago marquee",
    "Performers and crew pose in front of the Chicago marquee",
    "Full cast and crew portrait beneath the Chicago sign and circus drapery",
    "Crew poses in several rows beneath the Chicago sign",
    null,
    "Two performers in a shaft of red light",
    "Performers pose with hanging apparatus against a red backdrop",
    "An aerial performer extends horizontally from hanging fabric",
    "Three actors stand together on a wooden stage",
    "Performers stand in a row beneath suspended yellow and green silks",
    "The cast gathers in colorful costumes against pink and purple scenery",
    "Performers huddle inside a circle of turquoise feathers",
    "An ensemble framed by a wide fan of turquoise feathers",
    "A dance line in green costumes under blue light",
    "Performers in military-style costumes march toward the audience",
    "A performer holds a sign above their head under a single spotlight",
    "Performers in dark suits surround a seated figure in green",
    "A performer extends both arms beneath a blue spotlight",
    "A line of performers spreads across a stage lit in red and green",
    "A performer in a green costume opens red drapery",
  ]),
  production("hadestown-2024", "Hadestown", "2024", 15, [
    "A performer in red stands with a dark-clad ensemble behind her",
    "One performer kneels with three figures standing behind",
    "The company poses in several rows in front of scenic drapery",
    "The company poses together on and below the raised set",
    "A seated performer reaches outward in a pool of amber light",
    "A seated performer alone in a spotlight beneath warm hanging lights",
    "A group in dark clothes stands together in a blue-lit scene",
    "A performer in red dances at the front of a blue-lit ensemble",
    "A performer raises one arm at the center of a pool of pink light",
    "Players fill a raised cafe set lit in blue and red",
    "The company gathers around the cafe beneath white spotlights",
    "Performers in black pose around a staircase and railing",
    "Two performers sit together beneath a warm spotlight",
    "A solitary figure in a long dark coat stands in a doorway",
    "An ensemble stretches outward across a purple-lit circular stage",
    "Five performers frame a central figure on a blue-lit circular stage",
    "Two performers face one another beneath amber overhead light",
    "A group reaches upward together beneath purple woodland scenery",
    "Four performers in black stand along a blue-lit railing",
    "Two performers face each other at center stage under purple and blue lights",
    "The cast forms an interconnected pose on a circular platform",
    "The company takes a bow beneath green and red stage lighting",
    "Two performers pose arm in arm on a wooden walkway",
    "Company portrait on the circular stage with green foliage behind",
    "A performer kneels at the edge of a red-lit stage",
    "A red-clad performer stands with another figure in a yellow spotlight",
    "Three performers stand together under pink and blue lights",
    "The ensemble raises their arms on a blue-lit stage",
    "A seated performer opens both hands below a ring of amber lights",
    "An ensemble in silhouette reaches toward a central figure on a blue stage",
    "Performers extend their arms across a vivid red and purple scene",
    "Performers gathered on a cafe set under pink and blue spotlights",
    "A dark-clad figure framed in a scenic doorway",
    "Two seated performers beneath a warm overhead light",
    "Two performers meet in a narrow amber spotlight",
    "Two performers face each other in the foreground of a blue woodland set",
    "Several figures reach upwards together against a violet backdrop",
    "The company gathered onstage below a green-lit foliage backdrop",
    "Two performers in earthy costumes pose shoulder to shoulder",
  ], "Musical of the Year for Arizona, ASU Gammage Awards"),
  production("come-from-away-2026", "Come From Away", "2026", 6, [
    "A row of seated performers in a warmly lit scene",
    "Four performers stand at a counter in front of a blue wall",
    "A figure stands on a raised platform above the ensemble",
    "Company portrait with the cast in dark clothes on the blue set",
    "Company portrait with cast in costume on a stage with travel signs",
    "An ensemble mid-scene around wooden chairs and crates",
    "Full ensemble spread across the blue-lit set",
    "Four performers sit in a row with their arms folded",
    "Performers seated in clusters on a patterned stage floor",
    "A performer raises both arms behind a seated figure",
    "Two performers raise their arms in a blue-lit crowd",
    "A performer stands alone at the edge of a spotlight",
    "Five performers pose in front of a red-lit wall",
    "A performer with a hand over her chest in front of a seated cast",
    "Three seated performers listen as another stands behind them",
    "Two performers stand together in a purple spotlight",
    "The seated ensemble spreads across the stage under deep blue lights",
    "Two performers face one another in a warmly lit interior scene",
    "Three performers sit and stand together under a blue wash",
    "Two cast members face one another during a blue-lit scene",
    "Performers work at a counter beneath a blue spotlight",
    "Behind-the-scenes view of hanging costumes",
  ]),
  production("the-odd-couple-2026", "The Odd Couple", "2026", 3, 17),
  production("footloose-2022", "Footloose", "2022", 7, 22),
  production("the-crucible-2022", "The Crucible", "2022", 29, 36),
  production("urinetown-2021", "Urinetown", "2021", 3, 26),
  production("spamalot-2019", "Spamalot", "2019", 9, 37),
  production("rumors-2018", "Rumors", "2018", 3, 28),
  production("the-laramie-project-2017", "The Laramie Project", "2017", 2, 28),
  production("the-addams-family-2016", "The Addams Family", "2016", 3, 19),
  production("macbeth-2016", "Macbeth", "2016", 0, 17),
  production("peter-and-the-starcatcher-2016", "Peter and the Starcatcher", "2016", 2, 13, "Disney Theatricals pilot production"),
  production("fools-2015", "Fools", "2015", 10, 20),
  production("12-angry-jurors-2014", "12 Angry Jurors", "2014", 11, 22),
  production("high-school-musical-2014", "High School Musical", "2014", 0, 17),
  production("bye-bye-birdie-2013", "Bye Bye Birdie", "2013", 3, 10),
  production("midsummer-jersey-2013", "Midsummer/Jersey", "2013", 0, 7),
  production("awesome-80s-prom-2012", "Awesome 80’s Prom", "2012", 3, 14, "Audience-interactive production"),
  production("the-odd-couple-2012", "The Odd Couple", "2012", 11, 22, "Male and female versions"),
] as const;

/** Newest first: the order the Directing page lists the productions in, and the order of the previous/next links on each production's page. */
export const newestFirst = [...productions].sort((a, b) => b.year.localeCompare(a.year));

/** The three shown on the homepage. */
export const featured = [productions[1], productions[0], productions[2]] as const;
