// Curated CMF knowledge: materials, finishes, moods and trend colours.
// The search pipeline matches the user's prompt against these to decide
// what to look for and how to annotate the board.

export const TREND_COLORS = [
  {
    name: 'Aqua Splash',
    code: 'PANTONE 14-4812',
    hex: '#85CED1',
    note: 'Pantone Color of the Year 2027: a bright, clarifying aqua that signals a return to saturated colour.',
  },
  {
    name: 'Cloud Dancer',
    code: 'PANTONE 11-4201',
    hex: '#F0EEE9',
    note: 'Pantone Color of the Year 2026: a calm, balanced white used as a quiet base.',
  },
];

// Finish vocabulary used in callouts. Values follow common industry shorthand:
// gloss units (GU) measured at 60°, SPI mould polish grades, VDI 3400 EDM
// texture references and Mold-Tech style grain references.
export const FINISHES = {
  matte: { label: 'Matte', gloss: '3–10 GU @60°', touch: 'Dry, low glare' },
  softtouch: { label: 'Soft-touch coat', gloss: '2–5 GU @60°', touch: 'Velvety, warm' },
  satin: { label: 'Satin', gloss: '25–40 GU @60°', touch: 'Smooth, soft sheen' },
  gloss: { label: 'High gloss', gloss: '85+ GU @60°', touch: 'Slick, reflective' },
  spiA2: { label: 'SPI A-2 polish', gloss: 'Mirror', touch: 'Glass-smooth (moulded)' },
  spiB1: { label: 'SPI B-1 paper finish', gloss: 'Semi-gloss', touch: 'Fine, even' },
  spiD1: { label: 'SPI D-1 bead blast', gloss: 'Satin-matte', touch: 'Fine tooth' },
  vdi27: { label: 'VDI 3400 Ref 27', gloss: 'Matte', touch: 'Fine EDM grain' },
  vdi33: { label: 'VDI 3400 Ref 33', gloss: 'Matte', touch: 'Medium EDM grain' },
  mtfine: { label: 'Fine grain texture (e.g. Mold-Tech MT-11010)', gloss: 'Matte', touch: 'Subtle stipple' },
  mtleather: { label: 'Leather grain texture', gloss: 'Low', touch: 'Organic pebble' },
  brushed: { label: 'Brushed / hairline', gloss: 'Directional', touch: 'Linear grain' },
  beadblast: { label: 'Bead blast', gloss: 'Satin-matte', touch: 'Even, fine' },
  anodizeII: { label: 'Anodize Type II (MIL-A-8625)', gloss: 'Per pre-treatment', touch: 'Hard, cool' },
  pvd: { label: 'PVD coating', gloss: 'Satin to mirror', touch: 'Hard, metallic' },
  powder: { label: 'Powder coat', gloss: '10–30 GU @60°', touch: 'Slight orange peel' },
  oiled: { label: 'Hard-wax oil', gloss: 'Low sheen', touch: 'Natural, open grain' },
  lacquer: { label: 'Clear lacquer', gloss: '20–40 GU @60°', touch: 'Sealed, smooth' },
  glaze: { label: 'Reactive glaze', gloss: 'Variable', touch: 'Pooling, depth' },
  etched: { label: 'Acid etched', gloss: 'Frosted', touch: 'Silky diffuse' },
  ar: { label: 'AR / AF coating', gloss: 'Low reflection', touch: 'Smudge-resistant' },
  dyed: { label: 'Solution dyed', gloss: 'Natural', touch: 'Textile hand' },
  imd: { label: 'In-mould decoration (IMD)', gloss: 'Gloss or matte', touch: 'Graphic under film' },
};

// Each material: name, family, how it reads, search terms for texture
// imagery, finishes it pairs with, and a CSS fallback texture.
export const MATERIALS = [
  { id: 'anodized-aluminum', name: 'Anodized aluminium 6063', family: 'Metal', process: 'Extrusion + CNC', keywords: ['aluminum', 'aluminium', 'metal', 'tech', 'premium', 'laptop', 'phone', 'speaker', 'modern', 'sleek', 'minimal'], texture: 'brushed aluminum surface', finishes: ['beadblast', 'anodizeII', 'brushed'], css: 'linear-gradient(115deg,#b9bdc2,#e8eaed 40%,#a9adb3 60%,#d5d8dc)' },
  { id: 'stainless', name: 'Stainless steel 304', family: 'Metal', process: 'Sheet forming', keywords: ['steel', 'stainless', 'kitchen', 'appliance', 'industrial', 'professional', 'chef', 'fridge', 'oven', 'cooker'], texture: 'brushed stainless steel texture', finishes: ['brushed', 'pvd', 'ar'], css: 'repeating-linear-gradient(90deg,#c9ccd0 0 2px,#b5b9be 2px 3px,#d8dadd 3px 5px)' },
  { id: 'brass', name: 'Solid brass C360', family: 'Metal', process: 'CNC / casting', keywords: ['brass', 'gold', 'luxury', 'art deco', 'deco', 'vintage', 'warm', 'heritage', 'hotel', 'jewel'], texture: 'brushed brass metal texture', finishes: ['brushed', 'pvd', 'lacquer'], css: 'linear-gradient(120deg,#a8843f,#e3c77d 45%,#9d7a35 70%,#d4b569)' },
  { id: 'copper', name: 'Copper', family: 'Metal', process: 'Spinning / forming', keywords: ['copper', 'rose gold', 'warm', 'craft', 'patina', 'rustic'], texture: 'copper metal texture', finishes: ['brushed', 'lacquer'], css: 'linear-gradient(120deg,#8c4a2f,#d98b5f 45%,#7a3f27 70%,#c27650)' },
  { id: 'powder-steel', name: 'Powder-coated steel', family: 'Metal', process: 'Laser cut + bend', keywords: ['outdoor', 'furniture', 'industrial', 'utility', 'bauhaus', 'colorful', 'playful', 'office'], texture: 'powder coated metal texture', finishes: ['powder', 'matte'], css: 'radial-gradient(circle at 30% 30%,rgba(255,255,255,.15),transparent 60%),#6d7378' },
  { id: 'pcabs', name: 'PC/ABS', family: 'Polymer', process: 'Injection moulding', keywords: ['plastic', 'electronics', 'appliance', 'device', 'consumer', 'housing', 'tech', 'kitchen', 'home', 'smart'], texture: 'matte plastic texture', finishes: ['mtfine', 'spiD1', 'softtouch', 'gloss'], css: 'radial-gradient(#0000 1px,#00000008 1px) 0 0/3px 3px,#e7e5e1' },
  { id: 'pp', name: 'Polypropylene (PP)', family: 'Polymer', process: 'Injection moulding', keywords: ['plastic', 'kitchen', 'storage', 'playful', 'affordable', 'colorful', 'colourful', 'kids', 'appliance'], texture: 'polypropylene plastic texture', finishes: ['vdi27', 'spiB1', 'matte'], css: 'radial-gradient(#0000 1px,#0000000a 1px) 0 0/4px 4px,#ece8df' },
  { id: 'tpu', name: 'TPU overmould', family: 'Polymer', process: '2K moulding', keywords: ['rugged', 'outdoor', 'sport', 'grip', 'kids', 'active', 'adventure', 'waterproof', 'tool'], texture: 'rubber texture surface', finishes: ['mtleather', 'softtouch', 'matte'], css: 'radial-gradient(#0000 1.5px,#0000001a 1.5px) 0 0/5px 5px,#3d4144' },
  { id: 'silicone', name: 'LSR silicone', family: 'Polymer', process: 'LSR moulding', keywords: ['soft', 'baby', 'kitchen', 'wellness', 'wearable', 'friendly', 'pastel', 'playful', 'calm'], texture: 'silicone rubber texture', finishes: ['matte', 'softtouch'], css: 'radial-gradient(circle at 40% 30%,#ffffff40,transparent 60%),#d9c7bf' },
  { id: 'glass', name: 'Tempered glass', family: 'Glass', process: 'Float + temper', keywords: ['glass', 'clean', 'premium', 'display', 'kitchen', 'appliance', 'oven', 'transparent', 'light', 'pure'], texture: 'frosted glass texture', finishes: ['etched', 'ar', 'gloss'], css: 'linear-gradient(135deg,#dfeef0cc,#f7fbfbcc 50%,#cfe3e5cc),#eef5f5' },
  { id: 'borosilicate', name: 'Borosilicate glass', family: 'Glass', process: 'Blown / pressed', keywords: ['lab', 'kitchen', 'coffee', 'tea', 'transparent', 'clear', 'pure'], texture: 'clear glass texture', finishes: ['gloss', 'etched'], css: 'linear-gradient(160deg,#f5fafb,#dbe9ea 60%,#f3f8f8)' },
  { id: 'ceramic', name: 'Stoneware ceramic', family: 'Ceramic', process: 'Slip cast / thrown', keywords: ['ceramic', 'clay', 'pottery', 'craft', 'wabi', 'wabi-sabi', 'japandi', 'earthy', 'organic', 'handmade', 'tableware', 'natural'], texture: 'stoneware ceramic glaze texture', finishes: ['glaze', 'matte', 'satin'], css: 'radial-gradient(circle at 20% 30%,#0000000d 0 1px,transparent 2px) 0 0/7px 7px,#d8cfc2' },
  { id: 'porcelain', name: 'Porcelain', family: 'Ceramic', process: 'Slip cast', keywords: ['porcelain', 'white', 'pure', 'elegant', 'luxury', 'minimal', 'clean'], texture: 'white porcelain texture', finishes: ['gloss', 'satin'], css: 'linear-gradient(150deg,#fbfaf7,#efede8)' },
  { id: 'marble', name: 'Carrara marble', family: 'Stone', process: 'CNC / honing', keywords: ['marble', 'stone', 'luxury', 'classic', 'elegant', 'bathroom', 'kitchen', 'hotel'], texture: 'white marble texture', finishes: ['satin', 'gloss', 'matte'], css: 'linear-gradient(115deg,transparent 40%,#9aa0a640 42%,transparent 44%),linear-gradient(35deg,transparent 60%,#9aa0a630 61%,transparent 63%),#eeece8' },
  { id: 'terrazzo', name: 'Terrazzo composite', family: 'Stone', process: 'Cast + polish', keywords: ['terrazzo', 'playful', 'memphis', 'retro', 'colorful', 'colourful', 'speckled'], texture: 'terrazzo texture', finishes: ['satin', 'matte'], css: 'radial-gradient(circle at 20% 30%,#c46b4e 0 3px,transparent 4px),radial-gradient(circle at 70% 60%,#6b8a7a 0 4px,transparent 5px),radial-gradient(circle at 45% 80%,#d9b26a 0 2px,transparent 3px),#ebe5dc' },
  { id: 'oak', name: 'White oak', family: 'Wood', process: 'CNC / veneer', keywords: ['wood', 'oak', 'scandinavian', 'scandi', 'nordic', 'natural', 'warm', 'japandi', 'minimal', 'cozy', 'cosy', 'calm', 'furniture', 'home'], texture: 'white oak wood grain', finishes: ['oiled', 'lacquer', 'matte'], css: 'repeating-linear-gradient(92deg,#c9a877 0 6px,#bf9c69 6px 9px,#d1b083 9px 16px)' },
  { id: 'walnut', name: 'American walnut', family: 'Wood', process: 'CNC / veneer', keywords: ['walnut', 'wood', 'mid-century', 'midcentury', 'retro', 'luxury', 'warm', 'heritage', 'audio', 'dark'], texture: 'walnut wood grain', finishes: ['oiled', 'lacquer'], css: 'repeating-linear-gradient(88deg,#5a3d2b 0 5px,#4b3122 5px 8px,#664633 8px 14px)' },
  { id: 'bamboo', name: 'Bamboo laminate', family: 'Wood', process: 'Laminated + CNC', keywords: ['bamboo', 'eco', 'sustainable', 'natural', 'green', 'asian', 'spa'], texture: 'bamboo texture', finishes: ['oiled', 'matte'], css: 'repeating-linear-gradient(90deg,#d6bb85 0 10px,#c9ad76 10px 11px)' },
  { id: 'cork', name: 'Agglomerated cork', family: 'Natural', process: 'Compression moulding', keywords: ['cork', 'eco', 'sustainable', 'natural', 'soft', 'acoustic', 'warm', 'earthy'], texture: 'cork texture', finishes: ['matte'], css: 'radial-gradient(circle at 30% 40%,#8a5a35 0 1px,transparent 2px) 0 0/5px 5px,radial-gradient(circle at 70% 70%,#a87348 0 1px,transparent 2px) 0 0/7px 7px,#b9875a' },
  { id: 'leather', name: 'Full-grain leather', family: 'Textile', process: 'Cut + stitch', keywords: ['leather', 'luxury', 'heritage', 'automotive', 'car', 'premium', 'classic', 'craft', 'fashion'], texture: 'full grain leather texture', finishes: ['matte', 'satin'], css: 'radial-gradient(circle at 50% 50%,#00000014 1px,transparent 2px) 0 0/4px 4px,#7a4b2e' },
  { id: 'felt', name: 'Recycled PET felt', family: 'Textile', process: 'Thermoformed', keywords: ['felt', 'acoustic', 'eco', 'sustainable', 'office', 'soft', 'scandinavian', 'scandi', 'calm', 'recycled'], texture: 'wool felt texture', finishes: ['dyed'], css: 'radial-gradient(#ffffff10 1px,transparent 1px) 0 0/2px 2px,#8c8f8a' },
  { id: 'knit', name: 'Acoustic knit textile', family: 'Textile', process: 'Flat knit', keywords: ['fabric', 'textile', 'speaker', 'audio', 'soft', 'cozy', 'cosy', 'home', 'fashion', 'knit', 'wool'], texture: 'knit fabric texture', finishes: ['dyed'], css: 'repeating-linear-gradient(45deg,#0000 0 2px,#00000010 2px 3px),repeating-linear-gradient(-45deg,#0000 0 2px,#00000010 2px 3px),#a9a49b' },
  { id: 'ripstop', name: 'Nylon ripstop', family: 'Textile', process: 'Cut + bond', keywords: ['outdoor', 'gorpcore', 'technical', 'sport', 'adventure', 'rugged', 'waterproof', 'fashion'], texture: 'ripstop nylon fabric texture', finishes: ['dyed', 'matte'], css: 'repeating-linear-gradient(0deg,#0000 0 6px,#00000018 6px 7px),repeating-linear-gradient(90deg,#0000 0 6px,#00000018 6px 7px),#5e6b4f' },
  { id: 'biopolymer', name: 'Bio-based polymer (PLA/PHA blend)', family: 'Polymer', process: 'Injection moulding', keywords: ['eco', 'sustainable', 'bio', 'compostable', 'green', 'recycled', 'circular'], texture: 'recycled plastic texture speckled', finishes: ['vdi33', 'matte'], css: 'radial-gradient(circle at 30% 40%,#4b5a3f 0 1px,transparent 2px) 0 0/6px 6px,radial-gradient(circle at 60% 70%,#8b6d4a 0 1px,transparent 2px) 0 0/9px 9px,#d9d3c3' },
  { id: 'acrylic', name: 'Cast acrylic (PMMA)', family: 'Polymer', process: 'Laser cut / thermoform', keywords: ['acrylic', 'translucent', 'transparent', 'colorful', 'colourful', 'y2k', 'futuristic', 'playful', 'light', 'neon'], texture: 'translucent acrylic color', finishes: ['gloss', 'etched'], css: 'linear-gradient(135deg,#ffffff80,#ffffff10 60%),#9ad6d1' },
];

// Moods steer colour hints, materials and finish character.
export const MOODS = [
  { id: 'minimal', words: ['minimal', 'minimalist', 'clean', 'simple', 'pure', 'quiet', 'calm'], hints: ['#F0EEE9', '#D9D5CE', '#8F8B85', '#2E2D2B'], finish: 'matte' },
  { id: 'scandi', words: ['scandinavian', 'scandi', 'nordic', 'hygge', 'japandi'], hints: ['#EDE6DA', '#C9A877', '#8C8F8A', '#3F4A44'], finish: 'matte' },
  { id: 'warm', words: ['warm', 'cozy', 'cosy', 'earthy', 'terracotta', 'autumn', 'sunset', 'desert'], hints: ['#C46B4E', '#D9A46B', '#8A5A3B', '#EFE3D0'], finish: 'satin' },
  { id: 'cool', words: ['cool', 'icy', 'arctic', 'winter', 'frost', 'clinical', 'medical'], hints: ['#DCE7EC', '#9CB4C0', '#4E6A7A', '#F4F7F8'], finish: 'satin' },
  { id: 'luxury', words: ['luxury', 'luxurious', 'premium', 'elegant', 'opulent', 'hotel', 'jewel'], hints: ['#1E1C1A', '#B8935A', '#5B2C36', '#E9E2D6'], finish: 'satin' },
  { id: 'tech', words: ['tech', 'futuristic', 'digital', 'smart', 'cyber', 'electronic', 'ai'], hints: ['#16181B', '#3A3F45', '#C8CCD0', '#4BD0C4'], finish: 'beadblast' },
  { id: 'playful', words: ['playful', 'fun', 'kids', 'memphis', 'bold', 'pop', 'colorful', 'colourful', 'vibrant'], hints: ['#F2C14E', '#F26C4F', '#4F86C6', '#7BC47F'], finish: 'gloss' },
  { id: 'retro', words: ['retro', 'vintage', '70s', '1970s', 'mid-century', 'midcentury', '60s', 'nostalgic'], hints: ['#D98E32', '#7B5E3B', '#C9B37E', '#2F4F4F'], finish: 'satin' },
  { id: 'nature', words: ['nature', 'natural', 'forest', 'botanical', 'organic', 'green', 'eco', 'sustainable', 'biophilic'], hints: ['#5E6B4F', '#A3AE8A', '#D9D3C3', '#7B5E43'], finish: 'matte' },
  { id: 'coastal', words: ['coastal', 'ocean', 'sea', 'beach', 'marine', 'aqua', 'water', 'summer', 'mediterranean'], hints: ['#85CED1', '#2F6F8F', '#EFE6D3', '#D9C6A0'], finish: 'satin' },
  { id: 'outdoor', words: ['outdoor', 'rugged', 'gorpcore', 'adventure', 'utility', 'camping', 'trail', 'hiking'], hints: ['#5E6B4F', '#C46B2E', '#2E3236', '#B9B2A0'], finish: 'mtfine' },
  { id: 'industrial', words: ['industrial', 'brutalist', 'raw', 'concrete', 'urban', 'workshop'], hints: ['#8A8C8E', '#3B3D3F', '#B5603A', '#D6D3CE'], finish: 'powder' },
  { id: 'pastel', words: ['pastel', 'soft', 'gentle', 'dreamy', 'baby', 'spring', 'blush'], hints: ['#F2D4CC', '#CFE3D8', '#D9D3EE', '#F6EBC8'], finish: 'matte' },
  { id: 'dark', words: ['dark', 'moody', 'noir', 'black', 'night', 'gothic', 'stealth'], hints: ['#151515', '#2C2A29', '#4A4642', '#8C7A64'], finish: 'softtouch' },
];

// Simple colour words → hex, for prompts that name colours directly.
export const COLOR_WORDS = {
  red: '#B8332E', crimson: '#9E1B32', burgundy: '#6D1F2E', orange: '#E0782E', terracotta: '#C46B4E', rust: '#A3502B', amber: '#E0A030',
  yellow: '#F2C94C', mustard: '#D4A12A', gold: '#C9A24C', cream: '#F2EAD8', beige: '#D9CBB0', sand: '#D9C6A0', tan: '#C3A27A', brown: '#7A5134', chocolate: '#4A2E22',
  green: '#4E8A5A', olive: '#6B6B3A', sage: '#A3AE8A', moss: '#5E6B3F', mint: '#BFE3D0', emerald: '#1F7A5A', forest: '#2F4A36', teal: '#2C7A7B',
  aqua: '#85CED1', turquoise: '#3FB8B0', cyan: '#3CC4D9', blue: '#3A6EA5', navy: '#1F2E4A', cobalt: '#1F4FA0', indigo: '#3A3F86', sky: '#A8CFE8',
  purple: '#6A4C93', lilac: '#C8B6E2', lavender: '#C9C1E6', violet: '#7B4FA0', pink: '#E8A0B0', blush: '#F2D4CC', magenta: '#B83280', coral: '#F07C6A', peach: '#F4B89A',
  white: '#F5F4F0', ivory: '#F3EFE3', grey: '#8F9194', gray: '#8F9194', silver: '#C0C4C8', charcoal: '#36393D', black: '#151515', graphite: '#43464A', stone: '#B5AEA2', concrete: '#A6A39E',
};

export const STOPWORDS = new Set(('a an the and or of for to in on with without by from at into about as is are be that this these those it its my our your their i we you they ' +
  'want need like make create design board cmf color colour colors colours material materials finish finishes inspired inspiration feel feeling look style vibe ' +
  'some very more less new using use based kind sort mood something product products').split(' '));
