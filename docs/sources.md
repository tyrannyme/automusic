# Where the recordings come from

Automusic plays recordings by many people, and downloads each pack the first time a song needs it. The main instruments come from [automusic-recordings](https://github.com/tyrannyme/automusic-recordings/releases), the others from [instruments](https://github.com/tyrannyme/instruments). Every pack holds its licence.

`pad-synth`, `lead-synth`, `bell-synth`, `tide-glass` and `lung-flute` are computed and use no recordings.

## The main instruments

Their packs also hold a `CREDITS` file, and a `manifest.json` that names the original of each recording.

| Pack | Source | Licence | What was changed | What we couldn’t confirm |
| --- | --- | --- | --- | --- |
| `piano` | [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, his own Ogg Vorbis release | Public domain since 4 March 2022, by [his statement](https://rytmenpinne.wordpress.com/sounds-and-such/salamander-grandpiano/) | Nothing. 10 of the 16 strengths | The archive.org page still shows CC BY 3.0, from 2011. His own page is newer |
| `orchestra` | [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, edited by Marian Becher as [tiny-orchestra](https://github.com/MarianBecher/tiny-orchestra) 0.2.0 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Nothing after tiny-orchestra | Nothing |
| `concert` | [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) by Versilian Studios | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Renamed and stored as FLAC. Every sample is as recorded. `manifest.json` names each original file | Nothing |
| `acoustic-guitar` | Brian Penkrot, 2011, [University of Iowa Electronic Music Studios](https://theremin.music.uiowa.edu/MISguitar.html) | Iowa's own statement: free for any project, without restrictions | Notes cut from scales, tuned, tone and decay adjusted, MP3. D2 and D#2 are the low E played slower | Iowa's permission is [a sentence on its site](https://theremin.music.uiowa.edu/MIS.html), not a named licence. It does not mention passing on edited copies |
| `solo-viola` | Manuel Tabora, 2012, [University of Iowa Electronic Music Studios](https://theremin.music.uiowa.edu/MISviola2012.html) | Iowa's own statement: free for any project, without restrictions | Notes cut from scales, mono 48 kHz Ogg Vorbis | Iowa's permission is [a sentence on its site](https://theremin.music.uiowa.edu/MIS.html), not a named licence. It does not mention passing on edited copies |
| `solo-violin` | [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Trimmed, tuned, mono 48 kHz Ogg Vorbis | Nothing |
| `electric-bass` | [Pastabass](https://github.com/sfzinstruments/karoryfer.pastabass/tree/90135cd026db5d4fa0fe538240b4203f085f5244), recorded by Space Coyote for Karoryfer Samples | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Tuned, trimmed, mono 48 kHz Ogg Vorbis | Nothing |
| `electric-guitar` | [Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar/tree/b4920dc662fd9cad6dcaccdeecffdd91c8725d8c) by D. Smolken, Karoryfer Samples | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Tuned, trimmed, mono 48 kHz Ogg Vorbis | Nothing |
| `vibraphone` | [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Trimmed, mono 48 kHz Ogg Vorbis | Nothing |
| `upright-bass` | [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Trimmed, mono 48 kHz Ogg Vorbis | Nothing |
| `jazz-kit` | [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums) by Austin McMahon, Versilian Studios and Karoryfer Samples | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Trimmed, 48 kHz Ogg Vorbis. `disco-kit` plays these too | Nothing |
| `rock-kit` | [Big Rusty Drums](https://github.com/sfzinstruments/karoryfer.big-rusty-drums) by Karoryfer Samples, and [Salamander Drumkit](https://archive.org/details/SalamanderDrumkit) by Alexander Holm | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), and public domain since 4 March 2022 by [his statement](https://rytmenpinne.wordpress.com/sounds-and-such/salamander-drumkit/) | Microphones mixed, tuned, tone and decay adjusted, mono 48 kHz Ogg Vorbis. `manifest.json` names every hit | The archive.org page of the Salamander kit still shows CC BY-SA 3.0. His own page is newer |
| `cabinets` | `Bogner`, `Fender`, `Marshall` from [BYOD](https://github.com/Chowdhury-DSP/BYOD/tree/1cf22b6ac802b9dc33cfc9f8dd6af5b3c3e40bc9/res/amp_irs), `Proteus` from [Proteus](https://github.com/GuitarML/Proteus/blob/f86335b8bd032f0d75582e40fe85ef559307d4f8/resources/default_ir.wav) | [GPL 3.0](https://www.gnu.org/licenses/gpl-3.0.html), the licence of both programs | Nothing. Byte for byte the files at those commits | Neither project says who recorded them, whether the licence of the program was meant for the recordings, or whether it reaches music played through them |
| `neural-players` | [MIDI-DDSP](https://github.com/magenta/midi-ddsp) by Yusong Wu and others, Google Magenta, the [published URMP weights](https://github.com/magenta/midi-ddsp/raw/models/midi_ddsp_model_weights_urmp_9_10.zip) | [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0), the licence of the program | Only the half that turns notes into pitch, level and harmonics, compressed without loss. No recordings | The weights state no licence of their own. They were trained on [URMP](https://doi.org/10.5061/dryad.ng3r749), which is CC0 |
| `church` | St Andrew's Cathedral, Sydney, a sine sweep recorded by [brookerman](https://freesound.org/people/brookerman/sounds/394234/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Made stereo from one microphone, decay, tone and distance adjusted for two places, 48 kHz FLAC | Made from the Ogg Vorbis copy on the page. The WAV needs a sign-in |
| `harpsichord` | [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/dfcf4a4918771eee884b96ad4493de82ef84daf6) (French harpsichord) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Sustains and releases trimmed and converted to stereo 48 kHz Ogg Vorbis | Nothing |

## More instruments

Use the name in the first column as the instrument, for example `song.part("Keys", "amber-tines")`. Who made each recording and where it came from stand in its pack.

| Instrument | Recording | Maker | Licence |
| --- | --- | --- | --- |
| 272-merry-orks | 272 Merry Orks | Karoryfer Samples | CC0-1.0 |
| a4-grit | Elektron Analog Four · Grit Pad | Richard Taylor (Modular Samples) | CC0-1.0 |
| aliexpress-erhu | AliExpress Erhu | Karoryfer Samples | CC0-1.0 |
| amber-tines | Amber Tines |  | CC0-1.0 |
| bear-sax | Bear Sax | Karoryfer Samples | CC0-1.0 |
| big-little-bass | Big Little Bass | Karoryfer Samples | CC0-1.0 |
| big-rusty-drums | Big Rusty Drums | Karoryfer Samples | CC0-1.0 |
| bigcat-cello | Karoryfer x bigcat cello | Karoryfer Samples and bigcat instruments | CC0-1.0 |
| black-and-blue-basses | Black And Blue Basses | Karoryfer Samples | CC0-1.0 |
| black-and-green-guitars | Black And Green Guitars | Karoryfer Samples | CC0-1.0 |
| black-lodge-metal | Black Lodge Metal | Black Lodge Games, LLC | CC0-1.0 |
| body-percussion | Body Percussion | D. Smolken | CC0-1.0 |
| caveman-cosmonaut | Caveman Cosmonaut | Karoryfer Samples | CC0-1.0 |
| cherry-presses | Cherry Keystrokes | unicaegames | CC0-1.0 |
| clipabay-kit | Clipabay Drum Kit | Clipabay (Black Ribbon Studios) | CC0-1.0 |
| cloud-glass | Cloud Glass |  | CC0-1.0 |
| cowsynth | Cowsynth | Karoryfer Samples | CC0-1.0 |
| cs30-ominous | Yamaha CS-30L · Ominous Pad | Richard Taylor (Modular Samples) | CC0-1.0 |
| cs30-strings | Yamaha CS-30L · Big Strings | Richard Taylor (Modular Samples) | CC0-1.0 |
| dagu | Chinese Dagu | sazanami12 | CC0-1.0 |
| daybreak | Daybreak |  | CC0-1.0 |
| drumbrute | DrumBrute Impact | BREADMACHINE | CC0-1.0 |
| emilyguitar | Emilyguitar | Karoryfer Samples | CC0-1.0 |
| ergo-eub | Ergo EUB | Karoryfer Samples | CC0-1.0 |
| fashionbass | Fashionbass | Karoryfer Samples | CC0-1.0 |
| frankensnare | Frankensnare | Karoryfer Samples | CC0-1.0 |
| freepats-accordion | Button Accordion HN | Jeff Stauffer, michael02022 & FreePats | CC0-1.0 |
| freepats-bagpipe | Bagpipe | Gilles Sadowski & FreePats | CC0-1.0 |
| freepats-bass-lead | Synth Bass & Lead | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-bowed | Synth Pad Bowed | Strix SoundFont Team & FreePats | CC0-1.0 |
| freepats-calliope | Synth Lead Calliope | FreePats | CC0-1.0 |
| freepats-choir | Synth Pad Choir | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-church-organ | Church Organ Emulation | Roberto (FreePats) | CC0-1.0 |
| freepats-clarinet | Clarinet | Kaili Dence, Tyler Dence & FreePats | CC0-1.0 |
| freepats-classical-guitar | Spanish classical guitar | Roberto (FreePats) | CC0-1.0 |
| freepats-concert-harp | Concert Harp | K. Smith, Versilian Studios & FreePats | CC0-1.0 |
| freepats-crystal | Synth Crystal | Strix SoundFont Team & FreePats | CC0-1.0 |
| freepats-drawbar-organ | Drawbar organ emulation | Roberto (FreePats) | CC0-1.0 |
| freepats-fifths | Synth Fifths | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-fm-piano-1 | FM Synthesized Piano #1 | FreePats | CC0-1.0 |
| freepats-fm-piano-2 | FM Synthesized Piano #2 | FreePats | CC0-1.0 |
| freepats-fsbs-clean | FSBS Electric Guitar Clean #1 | FreePats | CC0-1.0 |
| freepats-fsbs-direct | FSBS Electric Guitar Direct | FreePats | CC0-1.0 |
| freepats-fsbs-dist-1 | FSBS Electric Guitar Distorted #1 | FreePats | CC0-1.0 |
| freepats-fsbs-dist-2 | FSBS Electric Guitar Distorted #2 | FreePats | CC0-1.0 |
| freepats-fsbs-jazz | FSBS Electric Guitar Clean #2 (Jazz) | FreePats | CC0-1.0 |
| freepats-goblins | Synth Goblins | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-hang | Hang tuned in D minor | Mar, Gonzalo & Roberto (FreePats) | CC0-1.0 |
| freepats-jaw-harp | Jaw Harp | Michail Chayka, Eugene Vlaskin & FreePats | CC0-1.0 |
| freepats-kalimba | Kalimba | Xavimart, Gonzalo & Roberto (FreePats) | CC0-1.0 |
| freepats-lately-bass | Lately Bass | Yingchun Soul & FreePats | CC0-1.0 |
| freepats-new-age | New Age | FreePats | CC0-1.0 |
| freepats-ocarina | Ocarina | Xavimart, Gonzalo & Roberto (FreePats) | CC0-1.0 |
| freepats-old-piano | Old Piano FB | Piotr Barcz & FreePats | CC0-1.0 |
| freepats-percussive-organ | Percussive organ emulation | Strix SoundFont Team & FreePats | CC0-1.0 |
| freepats-rbx-finger | Bass Guitar YR (Fingerstyle) | Andrea Biasior & FreePats | CC0-1.0 |
| freepats-rbx-picked | Bass Guitar YR (Pick) | Andrea Biasior & FreePats | CC0-1.0 |
| freepats-recorder | Wooden Recorder | Eugene Vlaskin & FreePats | CC0-1.0 |
| freepats-rock-organ | Rock organ emulation | Strix SoundFont Team & FreePats | CC0-1.0 |
| freepats-sci-fi | Synth Sci-Fi | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-soundtrack | Synth Soundtrack | 快乐爱的小精灵 & FreePats | CC0-1.0 |
| freepats-square | Synth Lead Square | FreePats | CC0-1.0 |
| freepats-sweep | Sweep Pad | FreePats | CC0-1.0 |
| freepats-synth-bass-1 | Synth Bass #1 | FreePats | CC0-1.0 |
| freepats-synth-bass-2 | Synth Bass #2 | FreePats | CC0-1.0 |
| freepats-synth-brass-1 | Synth Brass #1 | FreePats | CC0-1.0 |
| freepats-synth-brass-2 | Synth Brass #2 | Strix SoundFont Team & FreePats | CC0-1.0 |
| freepats-synth-percussion | Synthesizer Percussion | FreePats | CC0-1.0 |
| freepats-synth-strings-1 | Synth Strings #1 | FreePats | CC0-1.0 |
| freepats-synth-strings-2 | Synth Strings #2 | FreePats | CC0-1.0 |
| freepats-tenor-sax | Tenor Saxophone | Versilian Studios & FreePats | CC0-1.0 |
| freepats-tenor-ukulele | Ukulele | Mateusz Dąbrowski & FreePats | CC0-1.0 |
| freepats-timpani | Timpani | FreePats and Versilian Studios | CC0-1.0 |
| freepats-tubular-bells | Tubular Bells | Versilian Studios & FreePats | CC0-1.0 |
| freepats-upright-kw | Upright Piano KW | Gonzalo & Roberto (FreePats) | CC0-1.0 |
| freepats-water-glasses | Glasses of water | FreePats | CC0-1.0 |
| freepats-world-percussion | World Percussion | FreePats and Versilian Studios | CC0-1.0 |
| freepats-xylophone | Xylophone | Versilian Studios & FreePats | CC0-1.0 |
| ganjo | Ganjo | itsclipping | CC0-1.0 |
| gogodze-phu-vol-i | Gogodze Phu Vol I | Karoryfer Samples | CC0-1.0 |
| gogodze-phu-vol-ii | Gogodze Phu Vol II | Karoryfer Samples | CC0-1.0 |
| growlybass | Growlybass | Karoryfer Samples | CC0-1.0 |
| horse-pulse | Horse Pulse | Karoryfer Samples | CC0-1.0 |
| jrhodes-gm | Rhodes Mark I · Stage 73 | Jeff Learman | CC0-1.0 |
| jsteel | Trinidad · Tenor Steel Pan | Jeff Learman | CC0-1.0 |
| legato-vocal | Hadzi-Fia · A vowel | Karoryfer Samples | CC0-1.0 |
| libre-sample-pack | The Libre Sample Pack · One-Shots | TeaBoi, Lifeline, Klassic, DJ_PIXEL, unikub and Pixus | CC0-1.0 |
| meatbass | Meatbass | Karoryfer Samples | CC0-1.0 |
| meta-nylon-guitar | Meta Nylon Guitar | Meta Creative Audio | CC0-1.0 |
| meta-piano | Meta Piano | Meta Creative Audio | CC0-1.0 |
| meta-steel-guitar | Meta Steel Guitar | Meta Creative Audio | CC0-1.0 |
| mustel | Mustel Celesta | Neil Bickford, Patrick Gardner, Grant Huang and Samuel Neubuerger | CC0-1.0 |
| osiris-piano | Osiris Piano | Karoryfer Samples and Versilian Studios | CC0-1.0 |
| panflute | Bamboo Pan Flute | SamsterBirdies | CC0-1.0 |
| pastabass | Pastabass | Karoryfer Samples and Space Coyote | CC0-1.0 |
| producer-mouth | Producer Space · Mouth Percussion | Producer Space / Creative Nevada Limited | CC0-1.0 |
| producer-spanish | Producer Space · Spanish Dance Vocals | Producer Space / Creative Nevada Limited | CC0-1.0 |
| producer-voices | Producer Space · Vocal cuts | Producer Space / Creative Nevada Limited | CC0-1.0 |
| sardin-music-box | Sardin Music Box | Joseph Sardin | CC0-1.0 |
| scarypiano | Scarypiano | Karoryfer Samples | CC0-1.0 |
| sh2 | Roland SH-2 · Four colors | Richard Taylor (Modular Samples) | CC0-1.0 |
| shinyguitar | Shinyguitar | Karoryfer Samples | CC0-1.0 |
| sitar-and-strings | Sitar & Chamber Strings | Dr. Narayan Bhagawan Raikar and Sam Gossner (Versilian Studios) | CC0-1.0 |
| slow-tide | Slow Tide |  | CC0-1.0 |
| smolken-double-bass | D. Smolken's first double bass library | D. Smolken | CC0-1.0 |
| sneakybass | Sneakybass | Karoryfer Samples | CC0-1.0 |
| spectmorph-voices | SpectMorph · Three Voices | SpectMorph project · Claudia, Mirko and Sven | CC0-1.0 |
| squidpipes | Squidpipes | Karoryfer Samples | CC0-1.0 |
| stargate-originals | Stargate Originals | Fugue State Audio (Kevin B.), microlag and the Stargate DAW team | CC0-1.0 |
| storm-arwen | Storm Arwen | Tsorthan Grove | CC0-1.0 |
| string-cyborgs | String Cyborgs | Karoryfer Samples | CC0-1.0 |
| swagbass | Swagbass | Karoryfer Samples | CC0-1.0 |
| swirly-drums | Swirly Drums | Karoryfer Samples | CC0-1.0 |
| the-hat-with-the-phat | The Hat With The Phat | Karoryfer Samples | CC0-1.0 |
| the-shop | The Shop · Fridge Drone | LEGIT Audio | CC0-1.0 |
| unruly-drums | Unruly Drums | Karoryfer Samples | CC0-1.0 |
| vcsl | Versilian Community Sample Library · Selected instruments | Versilian Studios and VCSL contributors | CC0-1.0 |
| virtuosity-drums | Virtuosity Drums | Versilian Studios and Karoryfer Samples | CC0-1.0 |
| voice-oohs | Voice Oohs · Three Takes | Simone Piervergili | CC0-1.0 |
| vsco-2-ce | VS Chamber Orchestra 2 · Community Edition | Versilian Studios (Sam Gossner) and Ivy Audio (Simon Dalzell), sample editing by Elan Hickler | CC0-1.0 |
| war-tuba | War Tuba | Karoryfer Samples | CC0-1.0 |
| weresax | Weresax | Karoryfer Samples | CC0-1.0 |
| window-rain | Rain on a Window | alxl | CC0-1.0 |
| xsxb | XSXB · Voice and Guzheng | sparklecatta-lang and Pufermufin | CC0-1.0 |
| zamenhof-error | Zamenhof Stickmusterstuch Error | Ludwik Zamenhof and Karoryfer Samples | CC0-1.0 |

## What the plain names play

Some extra instruments are collections. Their plain name plays one instrument,
and `list NAME` shows the names of the others. `list` and `instruments` say
which one it is, and so does every piece that uses it.

The instruments were compared with sfizz, a free player for SFZ maps. Two play
differently on purpose: on `meta-nylon-guitar` and `meta-steel-guitar` each note
sounds on one string, as their maker wrote it down, where sfizz plays it on
several at once and a chord loses notes.

In version 0.3.2, 39 plain names sound different from before, because they
were played wrong: `272-merry-orks`, `aliexpress-erhu`, `bear-sax`,
`big-little-bass`, `bigcat-cello`, `black-and-green-guitars`, `cowsynth`,
`emilyguitar`, `fashionbass`, `freepats-fsbs-clean`, `freepats-fsbs-direct`,
`freepats-fsbs-dist-1`, `freepats-fsbs-dist-2`, `freepats-fsbs-jazz`,
`freepats-hang`, `freepats-recorder`, `freepats-synth-percussion`,
`freepats-tubular-bells`, `freepats-world-percussion`, `gogodze-phu-vol-i`,
`gogodze-phu-vol-ii`, `growlybass`, `horse-pulse`, `jsteel`, `meatbass`,
`meta-nylon-guitar`, `meta-piano`, `meta-steel-guitar`, `pastabass`,
`scarypiano`, `sh2`, `sneakybass`, `squidpipes`, `string-cyborgs`, `vcsl`,
`virtuosity-drums`, `vsco-2-ce`, `war-tuba` and `weresax`.

Eight made no sound before and play now: `big-rusty-drums`,
`caveman-cosmonaut`, `drumbrute`, `frankensnare`, `osiris-piano`,
`swirly-drums`, `the-hat-with-the-phat` and `unruly-drums`. The other 78 sound
as they did.

| Catalog ID | What to know |
| --- | --- |
| vsco-2-ce | Plays only the short bassoon notes of this collection. Run list vsco-2-ce for its other instruments. |
| osiris-piano | Plays only its natural sound, not the warm one. Run list osiris-piano for its other instruments. |
| big-little-bass | Plays only its plain plucked notes, not the soft ones. Run list big-little-bass for its other instruments. |
| black-and-blue-basses | Plays only one bass of this collection, the warm one plucked with the fingers. Run list black-and-blue-basses for its other instruments. |
| swirly-drums | Plays only the basic kit of this collection, not the hand drums. Run list swirly-drums for its other instruments. |
| black-and-green-guitars | Plays only the green guitar of this collection, not the black one. Run list black-and-green-guitars for its other instruments. |
| virtuosity-drums | Plays only the basic kit of this collection, not its separate microphones. Run list virtuosity-drums for its other instruments. |
| squidpipes | Plays only the bagpipe of this collection, not the synths made from it. Run list squidpipes for its other instruments. |
| gogodze-phu-vol-ii | Plays only the hi-hat of this kit. Run list gogodze-phu-vol-ii for its other instruments. |
| gogodze-phu-vol-i | Plays only the Bobobo drums of this collection, not the cajon. Run list gogodze-phu-vol-i for its other instruments. |
| bear-sax | Plays only the solo sax of this collection, not the duo or the effects made from it. Run list bear-sax for its other instruments. |
| war-tuba | Plays only one tuba, not two or three together or the synth made from them. Run list war-tuba for its other instruments. |
| meatbass | Plays only its bowed notes, not the plucked ones. Run list meatbass for its other instruments. |
| bigcat-cello | Plays only its bowed notes, not the plucked ones. Run list bigcat-cello for its other instruments. |
| string-cyborgs | Plays only the Blackheart synth of this collection, not Ironface or Zinc. Run list string-cyborgs for its other instruments. |
| weresax | Plays only the plain sax of this collection, not the synths made from it. Run list weresax for its other instruments. |
| shinyguitar | Plays only the sound of its pickup, not the microphone in front of it. Run list shinyguitar for its other instruments. |
| pastabass | Plays only the twangy combination of this collection, not its four ways of playing by themselves. Run list pastabass for its other instruments. |
| growlybass | Plays only the "angry" sound of this collection. Run list growlybass for its other instruments. |
| swagbass | Plays only its plain sound, not the clean or shiny ones. Run list swagbass for its other instruments. |
| fashionbass | Plays only its plain sound, not the cleaned-up, shifted or doubled ones. Run list fashionbass for its other instruments. |
| emilyguitar | Plays only its single guitar, not the wide or doubled ones. Run list emilyguitar for its other instruments. |
| ergo-eub | Plays only its bowed notes, not the plucked ones. Run list ergo-eub for its other instruments. |
| cowsynth | Plays only the "asthmatic organ" of this collection. Run list cowsynth for its other instruments. |
| zamenhof-error | Plays only the first of its two sets of noises. Run list zamenhof-error for its other instruments. |
| 272-merry-orks | Plays only the "dialogue" growls of this collection, not the vocals or predrops. Run list 272-merry-orks for its other instruments. |
| smolken-double-bass | Plays only its bowed notes, not the plucked ones. Run list smolken-double-bass for its other instruments. |
| vcsl | Plays only the Baroque alto recorder of this collection. Run list vcsl for its other instruments. |
| legato-vocal | Plays only the plain notes of this collection, without its slides from note to note. Run list legato-vocal for its other instruments. |
| producer-voices | Plays only the House phrases in A flat minor at 124 BPM, not the other phrases and shouts. Run list producer-voices for its other instruments. |
| xsxb | Plays only the guzheng of this collection, not the voice. Run list xsxb for its other instruments. |
| sitar-and-strings | Plays only the trembling strings of this collection, not the plucked ones or the sitar. Run list sitar-and-strings for its other instruments. |
| spectmorph-voices | Plays only the bass singer on "ah", not the tenor, the soprano or other vowels. Run list spectmorph-voices for its other instruments. |
| drumbrute | Plays only the kit with one sound for each drum, not every sound of the machine. Run list drumbrute for its other instruments. |
