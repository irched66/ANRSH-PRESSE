# ANRSH PRESSE — External Media Backup Manifest
Snapshot date: 2026-12-08
Supabase project: `ANRSH-PRESSE-Storage` (`ylhhswxubzzrcmgmunfu`)
Public bucket: `anrsh-presse-videos`
Bucket inventory: 11 MP4 objects, 70,601,577 bytes total (about 67.3 MiB).

> This is an inventory and direct-download manifest, not a second copy of the video binaries. The original objects remain in Supabase Storage. Download each file to an independent location (computer/external drive) to complete an off-provider media backup.

| # | Display title | Original filename | Size (bytes) | Created (UTC) | Public object |
|---:|---|---|---:|---|---|
| 1 | دعاء يوم الجمعة | 1000011299.mp4 | 6,117,216 | 2026-12-05 13:27 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/69cc51c2-309a-483d-9221-3dd2dbaafe86.mp4) |
| 2 | فيديو ترويجي للمنصة الجديدة للإنخراط | 1000011573.mp4 | 2,914,488 | 2026-12-05 14:09 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/db58ce99-7e71-4eb5-ac62-79d5781ba3c3.mp4) |
| 3 | المنصة الرقمية للإنخراط | 1000011572.mp4 | 2,891,416 | 2026-12-05 14:10 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/42a621e9-b8fb-4702-8a7f-efef2d23d3a2.mp4) |
| 4 | قريبا المنصة الرقمية | 1000011571.mp4 | 2,805,337 | 2026-12-05 14:10 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/d3d594b5-ca5b-477f-873d-6299e69bf11c.mp4) |
| 5 | الجمعية الوطنية لمتقاعدي سوناطراك | 1000011569.mp4 | 4,679,695 | 2026-12-05 14:10 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/d5c7dd7b-e502-4dbd-b28d-4ba29069a8a6.mp4) |
| 6 | تجديد المكتب الوطني | 1000011577.mp4 | 9,525,088 | 2026-12-05 14:11 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/7d76bdd8-d24f-4fca-b9ce-c5a180ee4b33.mp4) |
| 7 | تجديد المكتب | 1000011578.mp4 | 8,503,580 | 2026-12-05 14:11 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/bd651feb-940d-4064-ba6d-ea3a93dd064f.mp4) |
| 8 | المكتب الوطني | 1000011576.mp4 | 23,186,302 | 2026-12-05 14:12 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/74f9b704-48f2-4688-bdd5-bee13f7541c2.mp4) |
| 9 | زرالدة تجديد المكتب الوطني | 1000011579.mp4 | 5,537,169 | 2026-12-05 14:12 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/3c6c9150-4fc3-45c1-9ca7-8200844ce385.mp4) |
| 10 | المنصه الرقمية قريبا | 1000011570.mp4 | 2,812,625 | 2026-12-05 14:54 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/2307a78e-2170-42cb-9ed8-f735391ae249.mp4) |
| 11 | اتفاقية بين سوناطراك وعيادة دار الحكيم بولاية بشار | 1000011754.mp4 | 1,628,661 | 2026-12-07 12:45 | [Download](https://ylhhswxubzzrcmgmunfu.supabase.co/storage/v1/object/public/anrsh-presse-videos/uploads/19735479-bb31-4b84-ab96-eb8d7ab56e34.mp4) |

## Image archive
The D1 database contains 78 article-image rows. All 78 `image_url` values are embedded `data:image/webp;base64,...` records (4,641,698 characters total), so the D1 SQL export includes the image data itself, not merely remote image URLs.

## Verification and restore
- The 11 object keys were cross-checked against `uploaded_videos` in D1 and `storage.objects` in the Supabase bucket.
- Keep this manifest with the D1 SQL export and source snapshot.
- For a complete independent video backup, download all 11 files and store them in a separate location. Verify file sizes against this manifest.
- Do not delete or replace the Supabase originals after downloading.
