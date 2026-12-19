# Padennis site

Public pages for **Padennis**, a free Garmin Connect IQ watch app that counts padel and tennis points (and, from 0.3.0, beach volleyball and table tennis), shows who serves and from which side, records the match as a Garmin activity and makes a match card to share.

Live at https://thekeiben.github.io/padennis-site/ (GitHub Pages).

| Page | What it is |
| --- | --- |
| [`/`](https://thekeiben.github.io/padennis-site/) | What the app does, how to install it and how to use it: settings, buttons, the match flow, the game screen, recording and the match card |
| [`/export/`](https://thekeiben.github.io/padennis-site/export/#demo) | The match card page the watch opens on your phone. [`/export/#demo`](https://thekeiben.github.io/padennis-site/export/#demo) shows an example match |
| [`/privacy/`](https://thekeiben.github.io/padennis-site/privacy/) | Privacy policy |
| [`/terms/`](https://thekeiben.github.io/padennis-site/terms/) | Terms of use |
| [`/accessibility/`](https://thekeiben.github.io/padennis-site/accessibility/) | Accessibility statement |

The pages are plain HTML, CSS and JavaScript with no build step. They store nothing, load nothing from other sites and send nothing anywhere. The match data in an export link sits after the `#`, which browsers do not send to the web host.

## Status

Padennis is in the [Connect IQ Store](https://apps.garmin.com/en-US/apps/038729be-d8cb-4f2c-8775-149115fda67c).

## Help and feedback

Open an [issue](https://github.com/TheKeiben/padennis-site/issues). Issues are public, so do not post personal or health details. For anything private, email TheKeiben@gmail.com.

## How this repository is updated

These files are copies. The pages are written and reviewed in the `web/` folder of the app's private repository, and finished versions are copied here through a pull request. Please report problems as issues rather than pull requests.

Padennis is an independent app by TheKeiben and is not affiliated with or endorsed by Garmin.

## Version tags

Every page loads its style sheet, scripts and logo with the app version as a query tag (`style.css?v=0.3.0`), so phones fetch fresh files after an update instead of a cached copy. Change the tag in `index.html`, `export/index.html`, `privacy/index.html`, `terms/index.html` and `accessibility/index.html` with each release.
