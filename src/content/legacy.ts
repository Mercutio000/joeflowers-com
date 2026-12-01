import photoSizes from "./photo-sizes.json";
import actingImageVariants from "./acting-image-variants.json";

export type ResponsiveImageSet = { srcSet: string; sizes: string };
export type LegacyPhoto = { src: string; alt: string; caption?: string; width?: number; height?: number } & Partial<ResponsiveImageSet>;

type ResponsiveImageManifest = Record<string, { sizes: string; variants: Array<{ src: string; width: number }> }>;
const responsiveImageManifest = actingImageVariants as ResponsiveImageManifest;

export function responsiveImageSet(source: string): ResponsiveImageSet | undefined {
  const entry = responsiveImageManifest[source];
  if (!entry?.variants.length) return undefined;
  return { srcSet: entry.variants.map(({ src, width }) => `${src} ${width}w`).join(", "), sizes: entry.sizes };
}

/** Pixel sizes of public/media/original, so images reserve their space before they load. */
const sizes: Record<string, number[]> = photoSizes;

function photo(file: string, alt: string, caption?: string): LegacyPhoto {
  const [width, height] = sizes[file] ?? [];
  return {
    src: `/media/original/${encodeURIComponent(file)}`,
    alt,
    caption,
    width,
    height,
    ...responsiveImageSet(`original/${file}`),
  };
}

export const headshots = [
  photo("1619537153692_IMG_7299ac.jpg", "Black-and-white portrait of Joe Flowers in a dark jacket"),
  photo("1619536613707_IMG_6960ac.jpg", "Joe Flowers smiling in a red plaid shirt"),
  photo("1619628357908_IMG_7265a.jpeg", "Joe Flowers in a blue shirt and grey jacket"),
];

export const onSet = [
  photo("1485793602905_a_stray_shoot4.jpg", "Black-and-white film still with a clapperboard for A Stray", "A Stray"),
  photo("1485734343034_image-asset.jpeg", "Close-up of Joe Flowers resting a hand against his chin", "Rupert's Ship"),
  photo("1485734587109_image-asset.jpeg", "Actors gathered on a period film set", "Cable One: Frankenstein"),
  photo("1485734541437_image-asset.jpeg", "Joe Flowers smiling outside near production tents", "American Blackout"),
  photo("1485734383206_image-asset.jpeg", "Camera monitor and crew on an interior set", "Cable One: Countdown"),
  photo("1485734476869_image-asset.jpeg", "Cast and crew preparing a scene under studio lights", "A Stray"),
  photo("1485734632951_image-asset.jpeg", "Joe Flowers working beside a wooden frame outdoors", "Lost Mail"),
  photo("796897ef-a350_IMG_20230430_144644424.jpg", "Performers posing in front of school lockers", "POMI"),
  photo("9bec8df9-5c1c_Tenet_Health.jpg", "Actor and camera crew in a green-screen studio", "Tenet Healthcare"),
  photo("8854c1f0-b02e_Oklahoma_Lottery.jpg", "Camera monitor framing Joe Flowers in an orange jacket", "Oklahoma State Lottery"),
  photo("1485734809565_image-asset.jpeg", "Joe Flowers with crew in front of a red-lit backdrop", "A Stray"),
  photo("1485734719439_image-asset.jpeg", "Two performers posing on a dark set", "The Nephila"),
  photo("Guitar_capture.JPG", "Black-and-white still of Joe Flowers playing an electric guitar in a Goodwill commercial", "Goodwill"),
  photo("1485796930392_DVD_cover_rough.png", "Black-and-white cover art for A Stray: Joe Flowers holding a young girl", "A Stray"),
];

export const directingPhotos = [
  photo("1485806556891_IWP_3228.jpg", "Cast in dark costumes posed with scythes"),
  photo("1485802591074_Peter_and_the_Starcatcher-20.jpg", "Peter and the Starcatcher cast grouped on a wooden set"),
  photo("1485802631938_IWP_5632.jpg", "Performers on a forest set lit in blue and green"),
  photo("1485802645653_IWP_6971.jpg", "Kilted performer against a red-lit backdrop"),
  photo("1485802820686_IWP_4119.jpg", "An ensemble in dark costumes dances in formation"),
  photo("1485802858509_IWP_4177.jpg", "Theatre ensemble under a row of red stage lights"),
  photo("1485802893612_Shadow_Mountain_The_Odd_Couple.jpg", "The Odd Couple cast on a living-room set"),
  photo("1485802951410_crazy_for_you_cover_cropped.jpg", "Crazy for You cast assembled onstage"),
  photo("IMG_0046.JPG_IMG_0046.JPG", "Wide stage view under colorful hanging lights"),
  photo("1485803047956_IWP_5226.jpg", "Performers crouched in a row under blue stage lighting"),
  photo("1485803080606_IWP_4371.jpg", "A performer in a pale hat on a pink and blue stage"),
  photo("1485803150368_IWP_2909.jpg", "Costumed performers in a stage swordfight"),
  photo("1485803184047_Peter_and_the_Starcatcher-3.jpg", "Peter and the Starcatcher stage with blue spotlights and red draping"),
  photo("1485803225386_Peter_and_the_Starcatcher-8.jpg", "Peter and the Starcatcher ensemble in colorful costumes"),
  photo("1486485353717_Addams_Family.jpg", "The Addams Family cast on a red and blue stage"),
  photo("1485909142059_Frankenstien.jpg", "Black-and-white performance photograph from Frankenstein"),
  photo("IMG_0173.JPG_IMG_0173.JPG", "Black-and-white stage image of a performer with raised hands"),
];

export const resumePdf = "/media/Joe-Flowers-Resume.pdf";
export const teachingPhotos = [directingPhotos[13], directingPhotos[14]];

export const coaching = {
  auditions: ["College auditions", "Film and commercial auditions", "Theatrical auditions"],
  schools: [
    "USC School of Cinematic Arts",
    "UCLA School of Theater, Film and Television",
    "Cornell University",
    "Columbia College Chicago",
    "Pepperdine University",
    "Berklee College of Music",
    "New York Conservatory for Dramatic Arts",
    "American Musical and Dramatic Academy",
    "Arizona State University",
    "University of Arizona",
    "Northern Arizona University",
  ],
};

export const reels = {
  commercial: {
    title: "Commercial Reel",
    tagline: "Approachable - Friendly - Quirky - Fun",
    videoId: "pVpvLjQslgM",
    sourceUrl: "https://www.youtube.com/watch?v=pVpvLjQslgM",
    poster: { src: "/media/reels/commercial.jpg", alt: "Leighton Agency title card for Joe Flowers’s commercial reel", ...responsiveImageSet("reels/commercial.jpg") },
  },
  theatrical: {
    title: "Theatrical Reel",
    tagline: "Natural - Focused - Genuine - Real",
    videoId: "6WB_n-FWZKY",
    sourceUrl: "https://youtu.be/6WB_n-FWZKY",
    poster: photo("1485734343034_image-asset.jpeg", "Film still of Joe Flowers resting his chin on his hand"),
  },
};
