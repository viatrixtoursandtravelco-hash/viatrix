window.viatrixUploader = (section, view, F, db, reload) => {
  const video = section === 'videos';
  if (!video && section !== 'gallery') return;
  const kind = video ? 'video' : 'image';

  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;border:2px dashed #276e30;border-radius:10px;padding:16px;margin:12px 0';
  box.innerHTML = `
    <label>Choose ${video ? 'videos' : 'photos'}
      <input type="file" accept="${kind}/*" multiple></label>
    <label>${video ? 'Title' : 'Caption'} (optional)<input type="text"></label>
    <button type="button" class="btn">Upload</button>
    <p role="status"></p>`;
  view.append(box);

  const [files, text] = box.querySelectorAll('input');
  const button = box.querySelector('button');
  const status = box.querySelector('p');

  // Large photos are resized in the browser so they fit Cloudinary's image limit.
  const shrink = async file => {
    if (video || file.size <= 10 * 1048576) return file;
    const img = await createImageBitmap(file);
    const k = Math.min(1, 4000 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(done => c.toBlob(done, 'image/jpeg', 0.88));
  };

  // Files are sent in 20 MB pieces so large videos do not fail part way.
  const send = async (file, progress) => {
    const size = 20 * 1048576, id = crypto.randomUUID();
    let result;
    for (let start = 0; start < file.size; start += size) {
      const end = Math.min(start + size, file.size);
      const data = new FormData();
      data.append('file', file.slice(start, end), 'upload');
      data.append('upload_preset', VIATRIX.uploadPreset);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${VIATRIX.cloudName}/${kind}/upload`, {
        method: 'POST', body: data,
        headers: { 'X-Unique-Upload-Id': id, 'Content-Range': `bytes ${start}-${end - 1}/${file.size}` }
      });
      result = await r.json();
      if (!r.ok) throw new Error(result.error?.message || 'Upload failed');
      progress(Math.round(end / file.size * 100));
    }
    return result.secure_url;
  };

  button.onclick = async () => {
    const list = [...files.files];
    if (!list.length) { status.textContent = 'Choose a file first.'; return; }
    button.disabled = true;
    const failed = [];
    for (const [n, file] of list.entries()) {
      try {
        const url = await send(await shrink(file), p => status.textContent = `Uploading ${n + 1} of ${list.length}: ${p}%. Keep this page open.`);
        const name = text.value.trim();
        await F.addDoc(F.collection(db, section), {
          url,
          ...(video ? { title: name || file.name } : { caption: name }),
          createdAt: Date.now()
        });
      } catch (e) {
        failed.push(`${file.name}: ${e.message}`);
      }
    }
    if (!failed.length) return reload();
    button.disabled = false;
    files.value = '';
    status.textContent = 'These did not upload. ' + failed.join('; ');
  };
};
