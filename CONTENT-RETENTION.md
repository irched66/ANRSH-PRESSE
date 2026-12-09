# ANRSH MAGAZINE — Content retention and recovery

This repository is the durable source for the magazine's static media. Do not remove or rename media files that are referenced by the website.

## Retention rules
- Articles remain in the magazine D1 database. Public rendering reads only rows whose publication status is `published`; draft and pending submissions must remain untouched.
- Before any schema, worker, or editorial-data change, export the D1 database and verify the export can be read. Never use a schema-only staging database as a production backup.
- Keep every approved image and video in this repository (or in a separately backed-up object store) and use stable, root-relative URLs from the Pages site.
- Do not overwrite an existing media filename with a different asset. Add a new versioned filename instead.
- Keep weekly PDF issues as separate archived files once produced.
- Verify the Pages deployment and test article, gallery, and video playback after every content-related release.

## Media already present in the repository
- `/847952785_1792243281471619.mp4`
- `/assets/847537731_1796730807372817.mp4`
- `/Gemini_Generated_Image_msg5kemsg5kemsg5.jpeg`
- `/file_00000000bb708243a00e6f92f0bcf5ba.png`
- `/assets/FB_IMG_1796731508918.jpg`
- `/assets/Gemini_Generated_Image_u5wea4u5wea4u5we.jpeg`

## Important limitation
Git history preserves committed files, but it is not an independent backup of the D1 article database or the external video object store. Configure scheduled D1 exports and object-store backups to a second account/location before describing the whole magazine as fully backed up.
