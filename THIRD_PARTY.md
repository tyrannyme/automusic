# Other people's work in Automusic

Automusic itself is under the [MIT licence](LICENSE), and the five songs are [CC0](songs/LICENSE). [The recordings](docs/sources.md) have a page of their own.

## In this repository

| What | Where | Licence |
| --- | --- | --- |
| [NumPy](https://numpy.org) 2.5.5: its random numbers and the rounding of its maths, which follows Intel's SVML | `engine/studio`, in the files that name it | [BSD-3-Clause and others](engine/NUMPY-LICENSE.txt) |
| [SciPy](https://scipy.org) 1.18.1: filters and block sizes | `engine/studio`, in the files that name it | [BSD-3-Clause](engine/SCIPY-LICENSE.txt) |
| [DUCC](https://gitlab.mpcdf.mpg.de/mtr/ducc)'s FFT | `engine/studio/vendor/ducc0` | [BSD-3-Clause](engine/studio/vendor/ducc0/LICENSE.md), the one chosen of its two |
| [PocketFFT](https://gitlab.mpcdf.mpg.de/mtr/pocketfft) | `engine/studio/vendor/pocketfft_hdronly.h` | BSD-3-Clause, at the top of the file |

## Added when it is built

| What | Licence |
| --- | --- |
| [Blood](https://blood-lang.org) and its packages | MIT |
| [Auto Blood](https://github.com/tyrannyme/auto-blood), with the fonts, readers and shaders its own notices name | MIT, and OFL for the fonts |
| [wgpu-native](https://github.com/gfx-rs/wgpu-native) | [MIT or Apache-2.0](engine/WGPU-LICENSE.txt) |
| [mpg123](https://www.mpg123.de) 1.32.3, a library of its own beside the program | LGPL-2.1 |
| [libogg](https://xiph.org/ogg/) 1.3.5 and [libvorbis](https://xiph.org/vorbis/) 1.3.7 | BSD-3-Clause |
| [XZ Utils](https://tukaani.org/xz/) 5.8.2, only liblzma | 0BSD |
| The TypeScript runner, with [QuickJS-ng](https://github.com/quickjs-ng/quickjs), [Sucrase](https://github.com/alangpierce/sucrase) and libseccomp | MIT, and LGPL-2.1 for libseccomp |
| [FFmpeg](https://ffmpeg.org) 8.1.2 with [x264](https://www.videolan.org/developers/x264.html) and [LAME](https://lame.sourceforge.io), a program of its own beside Automusic | GPL |

Every installer has the full texts in its `licenses` folder. The sources of FFmpeg and mpg123 are beside the installers in each release.
