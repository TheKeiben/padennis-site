# Padennis site

Public pages for **Padennis**, a free Garmin Connect IQ watch app that counts padel and tennis points, shows who serves and from which side, records the match as a Garmin activity and makes a match card to share.

Live at https://thekeiben.github.io/padennis-site/ (GitHub Pages).

| Page | What it is |
| --- | --- |
| [`/`](https://thekeiben.github.io/padennis-site/) | What the app does, how to install it and how to use it: settings, buttons, the match flow, the game screen, recording and the match card |
| [`/export/`](https://thekeiben.github.io/padennis-site/export/#demo) | The match card page the watch opens on your phone. [`/export/#demo`](https://thekeiben.github.io/padennis-site/export/#demo) shows an example match |
| [`/privacy/`](https://thekeiben.github.io/padennis-site/privacy/) | Privacy policy |

The pages are plain HTML, CSS and JavaScript with no build step. They store nothing, load nothing from other sites and send nothing anywhere. The match data in an export link sits after the `#`, which browsers do not send to the web host.

## Status

Padennis is not in the Connect IQ Store yet. The store link will be added to the landing page when it is published.

## Help and feedback

Open an [issue](https://github.com/TheKeiben/padennis-site/issues). Issues are public, so do not post personal or health details.

## How this repository is updated

These files are copies. The pages are written and reviewed in the `web/` folder of the app's private repository, and finished versions are copied here through a pull request. Please report problems as issues rather than pull requests.

Padennis is an independent app by TheKeiben and is not affiliated with or endorsed by Garmin.
