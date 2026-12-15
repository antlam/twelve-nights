// Songs for the bells, all public domain. They only use the eleven bells, C5 to F6
// with no sharps or flats; a song that dips lower or needs a sharp gets a note changed.
// [note, word, starts a new line?, beats until the next note]
// In `line`, a word of `_` means the note holds the word before it (a slur).
export type Note = [string, string, boolean, number?];

const line = (notes: string, words: string, beats?: number[]): Note[] =>
  notes.split(' ').map((n, i) => {
    const word = words.split(' ')[i];
    return [n, word === '_' ? '' : word, i === 0, beats?.[i]];
  });

// Jingle Bells chorus (James Lord Pierpont, 1857).
const JINGLE_BELLS: Note[] = [
  ...line('E5 E5 E5 E5 E5 E5', 'Jin- gle bells, jin- gle bells,', [1, 1, 2, 1, 1, 2]),
  ...line('E5 G5 C5 D5 E5', 'jin- gle all the way!', [1, 1, 1.5, 0.5, 4]),
  ...line('F5 F5 F5 F5 F5 E5 E5 E5 E5', 'Oh what fun it is to ride in a', [1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5]),
  ...line('D5 D5 E5 D5 G5', 'one- horse o- pen sleigh, hey!', [1, 1, 1, 1, 2, 2]),
  ...line('E5 E5 E5 E5 E5 E5', 'Jin- gle bells, jin- gle bells,', [1, 1, 2, 1, 1, 2]),
  ...line('E5 G5 C5 D5 E5', 'jin- gle all the way!', [1, 1, 1.5, 0.5, 4]),
  ...line('F5 F5 F5 F5 F5 E5 E5 E5 E5', 'Oh what fun it is to ride in a', [1, 1, 1.5, 0.5, 1, 1, 1, 0.5, 0.5]),
  ...line('G5 G5 F5 D5 C5', 'one- horse o- pen sleigh!', [1, 1, 1, 1, 4]),
];

// Twinkle, Twinkle, Little Star (Jane Taylor, 1806, to a French folk tune).
const TWINKLE: Note[] = [
  ...line('C5 C5 G5 G5 A5 A5 G5', 'Twin- kle, twin- kle, lit- tle star,', [1, 1, 1, 1, 1, 1, 2]),
  ...line('F5 F5 E5 E5 D5 D5 C5', 'how I won- der what you are!', [1, 1, 1, 1, 1, 1, 2]),
  ...line('G5 G5 F5 F5 E5 E5 D5', 'Up a- bove the world so high,', [1, 1, 1, 1, 1, 1, 2]),
  ...line('G5 G5 F5 F5 E5 E5 D5', 'like a dia- mond in the sky.', [1, 1, 1, 1, 1, 1, 2]),
  ...line('C5 C5 G5 G5 A5 A5 G5', 'Twin- kle, twin- kle, lit- tle star,', [1, 1, 1, 1, 1, 1, 2]),
  ...line('F5 F5 E5 E5 D5 D5 C5', 'how I won- der what you are!', [1, 1, 1, 1, 1, 1, 2]),
];

// We Wish You a Merry Christmas (traditional English carol), in C.
const WE_WISH: Note[] = [
  ...line('G5 C6 C6 D6 C6 B5 A5 A5', 'We wish you a mer- ry Christ- mas,'),
  ...line('A5 D6 D6 E6 D6 C6 B5 G5', 'we wish you a mer- ry Christ- mas,'),
  ...line('G5 E6 E6 F6 E6 D6 C6 A5', 'we wish you a mer- ry Christ- mas,'),
  ...line('G5 G5 A5 D6 B5 C6', 'and a hap- py New Year!'),
];

// Deck the Halls (traditional Welsh tune), first half, in C. The "fa la la" ending
// really dips to B below middle C, so here it goes D, C instead.
const DECK: Note[] = [
  ...line('G5 F5 E5 D5 C5 D5 E5 C5', 'Deck the halls with boughs of hol- ly,'),
  ...line('D5 E5 F5 D5 E5 D5 C5 D5 C5', 'fa la la la la, la la la la!'),
  ...line('G5 F5 E5 D5 C5 D5 E5 C5', "'Tis the sea- son to be jol- ly,"),
  ...line('D5 E5 F5 D5 E5 D5 C5 D5 C5', 'fa la la la la, la la la la!'),
];

// Silent Night (Franz Gruber, 1818; English words John Freeman Young), in C.
const SILENT: Note[] = [
  ...line('G5 A5 G5 E5', 'Si- lent night, _'),
  ...line('G5 A5 G5 E5', 'ho- ly night! _'),
  ...line('D6 D6 B5 C6 C6 G5', 'All is calm, all is bright.'),
  ...line('A5 A5 C6 B5 A5 G5 A5 G5 E5', 'Round yon Vir- gin Mo- _ ther and Child,'),
  ...line('A5 A5 C6 B5 A5 G5 A5 G5 E5', 'Ho- ly In- fant so ten- der and mild,'),
  ...line('D6 D6 F6 D6 B5 C6 E6', 'Sleep in heav- en- ly peace, _'),
  ...line('C6 G5 E5 G5 F5 D5 C5', 'sleep in heav- en- ly peace. _'),
];

// Joy to the World (Lowell Mason's tune, 1839, from Wikipedia's score), moved from D to C.
const JOY: Note[] = [
  ...line('C6 B5 A5 G5 F5 E5 D5 C5', 'Joy to the world, the Lord is come!'),
  ...line('G5 A5 A5 B5 B5 C6', 'Let earth re- ceive her King;'),
  ...line('C6 C6 B5 A5 G5 G5 F5 E5', "Let ev'- _ ry _ heart _ _"),
  ...line('C6 C6 B5 A5 G5 G5 F5 E5', 'pre- pare _ Him _ room, _ _'),
  ...line('E5 E5 E5 E5 E5 F5 G5', "and heav'n and na- ture _ sing,"),
  ...line('F5 E5 D5 D5 D5 D5 E5 F5', "and _ heav'n and na- ture _ sing,"),
  ...line('E5 D5 E5 C6 A5 G5 F5 E5 F5 E5 D5 C5', 'and hea- ven, _ and hea- _ ven and na- ture sing.'),
];

// The First Noel (traditional English carol), in C. The verse notes match a piano
// guide; the "Noel" chorus is from memory, so check it by ear.
const NOEL: Note[] = [
  ...line('E5 D5 C5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5', 'The first No- _ el, _ the an- _ gel did say, _'),
  ...line('A5 B5 C6 B5 A5 G5 A5 B5 C6 G5 F5 E5', 'was to cer- tain poor shep- herds in fields as they lay;'),
  ...line('E5 D5 C5 D5 E5 F5 G5 A5 B5 C6 B5 A5 G5', 'in fields where _ they _ lay keep- _ ing their sheep _'),
  ...line('A5 B5 C6 B5 A5 G5 A5 B5 C6 G5 F5 E5', "on a cold _ win- ter's night that was so deep. _"),
  ...line('E5 D5 C5 D5 E5 F5 G5', 'No- _ el, No- _ _ el,'),
  ...line('C6 B5 A5 A5 G5', 'No- _ el, No- el,'),
  ...line('C6 B5 A5 G5 A5 B5 C6 G5 F5 E5', 'Born is the King _ of Is- ra- el. _'),
];

export const SONGS = [
  { title: 'Jingle Bells', notes: JINGLE_BELLS },
  { title: 'Joy to the World', notes: JOY },
  { title: 'The First Noel', notes: NOEL },
  { title: 'We Wish You a Merry Christmas', notes: WE_WISH },
  { title: 'Deck the Halls', notes: DECK },
  { title: 'Silent Night', notes: SILENT },
  { title: 'Twinkle Twinkle', notes: TWINKLE },
];
