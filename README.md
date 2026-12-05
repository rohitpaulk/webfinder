# Web Finder

A macOS Finder replica that runs in the browser and works on real folders on your
computer through the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API).

It needs a Chromium browser on desktop (Chrome, Edge, Arc, Brave, Opera). Safari and
Firefox show a message instead.

## Run it

It's a static page with no build step:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome and click **Open Folder…**.

## What it does

- List, icon, column and gallery views; Quick Look; path and status bars
- New Folder, rename, delete, duplicate, cut/copy/paste, drag-to-move
- Tags (stored in the browser, since web pages can't write macOS file tags)
- Get Info with folder sizes
- Light and dark appearance, following the system setting

Permissions are progressive: opening a folder asks only to view it, and Chrome asks
for edit access the first time you change something. Opened folders are remembered
across reloads.
