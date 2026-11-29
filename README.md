<p align="center"><img src="media/icon.png" width="128" alt="Hotspot Lens logo"></p>

# Hotspot Lens

See which files in a git repository are risky to change, and which files usually change together with the one you're editing.

<p align="center"><img src="media/screenshot.png" width="363" alt="The Hotspot Lens tab with the Hotspots, Folder Hotspots, Changes Together, Missed Companions and Settings panels"></p>

## Features

- **Hotspots:** the files that change most often and are the longest, where bugs and slow changes tend to hide.
- **Folder Hotspots:** the same ranking for whole folders.
- **Changes Together:** the files that usually change in the same commits as the open file.
- **Missed Companions:** files you probably forgot to edit, based on what you've changed so far.

Every panel has an ⓘ button that explains it. Read more in [Features in detail](docs/features.md).

## Requirements

- `git` on the `PATH`.
- A git repository open as the first workspace folder.

## Development

Run `npm install`, open the folder in VS Code and press F5. `npm test` runs the tests.

## License

[MIT](LICENSE)
