import { writeFile } from 'node:fs/promises';

const folderId = '19Z3V09YLHzY21VK9JhiJ8oGm2qN4kNrz';
const apiKey = process.env.DRIVE_GALLERY_KEY;
if (!apiKey) throw new Error('Set the DRIVE_GALLERY_KEY GitHub Actions secret before syncing.');

const photos = [];
let pageToken;
do {
  const params = new URLSearchParams({
    q: `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`,
    fields: 'nextPageToken,files(id,name,mimeType)',
    pageSize: '100',
    orderBy: 'name',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true'
  });
  if (pageToken) params.set('pageToken', pageToken);
  const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`, {
    headers: { 'X-Goog-Api-Key': apiKey }
  });
  if (!response.ok) throw new Error(`Drive API returned ${response.status}: ${await response.text()}`);
  const result = await response.json();
  photos.push(...(result.files || []).map(({ id, name, mimeType }) => ({ id, name, mimeType })));
  pageToken = result.nextPageToken;
} while (pageToken);

await writeFile('gallery.json', `${JSON.stringify({ photos }, null, 2)}\n`);
console.log(`Saved ${photos.length} photo entries to gallery.json.`);
