// Pemeran sulih suara (Gemini TTS): [suara, arahan gaya, laju (biasanya 1.12)]. "tokoh@cerita" dipakai lebih dulu daripada "tokoh".
const IKLAN = 'professional Indonesian TV commercial voice-over, native Jakarta accent, ', LAKON = 'Indonesian voice actor in a funny animated ad, native Jakarta accent, natural acting, ';
const SUARA = {
  penyiar: ['Orus', LAKON + 'serious breaking-news anchor, urgent and authoritative'],
  reporter: ['Zephyr', LAKON + 'energetic female field reporter'],
  raka: ['Puck', LAKON + 'broke college guy in his early twenties, casual and a bit clueless'],
  dinda: ['Leda', LAKON + 'young woman in her twenties, casual, lively, expressive'],
  ibu: ['Gacrux', LAKON + 'warm Indonesian mother in her fifties, affectionate and a little nagging'],
  host: ['Fenrir', LAKON + 'excited TV quiz show host, fast and playful'],
  pembela: ['Laomedeia', LAKON + 'overly dramatic defense lawyer, objecting loudly'],
  hakim: ['Algenib', LAKON + 'old stern judge, deep, slow and solemn', 1.06],
  hoodie: ['Umbriel', LAKON + 'a talking hoodie, smooth-talking, persuasive then pitiful'],
  'narator@horor': ['Enceladus', 'Indonesian horror podcast narrator, low, breathy, slow, suspenseful, with dry humor at the end', 1],
  'narator@alam': ['Iapetus', 'Indonesian nature documentary narrator, calm, deep, full of wonder, quietly funny', 1.04],
  'narator@mundur': ['Algieba', IKLAN + 'smooth, cool, movie-trailer pace'],
  'komentator@bola': ['Sadachbia', 'Indonesian football commentator at a stadium, shouting, very fast, ecstatic', 1.05],
  'komentator@game': ['Alnilam', 'epic arcade fighting game announcer speaking Indonesian, powerful and dramatic'],
  gaji: ['Achird', LAKON + 'a talking banknote, charming, cheerful and too confident'],
  'gaji@putus': ['Achird', LAKON + 'a man gently breaking up with his girlfriend in a melodramatic soap opera, soft and sorry'],
  'dinda@putus': ['Leda', LAKON + 'heartbroken girlfriend in a melodramatic soap opera'],
  kos: ['Autonoe', LAKON + 'polite but persistent landlady collecting rent, sweet voice'],
  paylater: ['Rasalgethi', LAKON + 'sly debt collector, slow, low, smiling menacingly'],
  kopi: ['Callirrhoe', LAKON + 'a cute hyperactive cup of iced coffee, very cheerful'],
  saldo: ['Achernar', LAKON + 'tiny lonely voice in an empty room, timid and confused'],
  guru: ['Kore', LAKON + 'strict but kind homeroom teacher talking to a parent'],
  cuaca: ['Despina', LAKON + 'bright TV weather presenter'],
  pemandu: ['Vindemiatrix', LAKON + 'elegant museum guide, soft and proud'],
  laci: ['Schedar', LAKON + 'a sad cash drawer confessing its feelings, melancholic and theatrical'],
  // Penutup dan narasi iklan: bergantian supaya tidak terdengar satu orang di semua video.
  pembaca: ['Charon', IKLAN + 'warm, confident, relaxed, with a smile'],
};
Object.assign(SUARA, Object.fromEntries(['sidang', 'alam', 'pasangan', 'ibu', 'putus', 'museum'].map(id => ['pembaca@' + id, ['Sulafat', IKLAN + 'warm, reassuring, with a smile']])),
  Object.fromEntries(['kuis', 'bola', 'rapor', 'game'].map(id => ['pembaca@' + id, ['Sadaltager', IKLAN + 'friendly, upbeat, like a good friend']])));
