# ANRSH MAGAZINE — Safe Master / Restore Point
Date: 2026-12-08
Repository: irched66/ANRSH-PRESSE

## Frozen source baseline
- Reference snapshot branch (keep unchanged): `safe-master-2026-12-08`
- Baseline commit: `c332ad04158f2ea18b7ad17754d30949863ab2e5`
- The snapshot branch was created from the exact production commit and verified identical to `main` at creation time.
- Production deployment verified at the time of checkpoint: Cloudflare Pages production deployment `06ad9d2d-ab19-4746-b1b3-7a0fd7217587`.

## Development rule
- Do not develop directly on `main` or `safe-master-2026-12-08`.
- Work on `development` or a dedicated feature branch.
- Preview and test before merging into `main`.
- Never change D1 schema/data, storage objects, or published content as part of a UI-only change.
- Never delete or overwrite published articles, image records, video records, or archive assets without explicit owner approval.
- Before every production deployment, export the D1 database and verify article, image, and video counts.
- After deployment, verify public article, image, video, gallery, language, and search views.

## D1 database checkpoint
- Database: `anrsh_presse`
- Database ID: `40fb07b8-7f3f-497b-8c2a-7e3e4760b01d`
- Export: Cloudflare D1 SQL export completed on 2026-12-08.
- Export filename: `40fb07b8-7f3f-497b-8c2a-7e3e4760b01d-00000227-00000000-0000513b-6f5b76429f0a9b362b93de0696b4294b.sql`
- Export bookmark: `00000227-00000000-0000513b-6f5b76429f0a9b362b93de0696b4294b`
- Note: the signed export URL is temporary. Download and store the SQL file in a private backup location.

## Backup scope limitation
The D1 SQL export contains database schema and records, including content metadata and media references. It does NOT contain the binary media objects held in external storage (for example Supabase Storage or R2). Those objects must be separately inventoried and backed up before claiming a complete media restore point.

## Restore procedure
1. Restore source code from `safe-master-2026-12-08` or the baseline commit above.
2. Restore D1 from the private SQL export into a separate/empty recovery database first; never overwrite production as the first test.
3. Restore external media objects from their separate storage backup and verify object URLs.
4. Point a preview Worker/site to the recovered database and storage.
5. Verify articles, image galleries, videos, and links before any production switch.


## External media inventory
- Supabase project: `ANRSH-PRESSE-Storage` (`ylhhswxubzzrcmgmunfu`).
- Bucket: `anrsh-presse-videos`.
- Verified inventory: 11 MP4 objects, total 70,601,577 bytes.
- The D1 database contains 78 embedded WebP article images (base64 data in `article_images.image_url`); these are included in the D1 SQL export.
- Full video object names, sizes, timestamps, and direct download URLs are recorded in `BACKUP-MEDIA-MANIFEST-2026-12-08.md`.
- Important: the video binaries are still in Supabase Storage; the manifest is not a second binary copy. An independent off-provider copy requires downloading the 11 files and verifying their sizes. Do not delete the originals.
