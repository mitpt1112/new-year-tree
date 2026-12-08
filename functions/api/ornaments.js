export async function onRequestGet({ env }) {
  const list = (await env.ORNAMENTS_KV.get('list', { type: 'json' })) || [];
  return Response.json(list);
}

export async function onRequestPost({ request, env }) {
  try {
    const formData = await request.formData();
    const authorName = String(formData.get('author_name') || 'Гость').trim().slice(0, 24);
    const file = formData.get('video');

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Файл не передан' }, { status: 400 });
    }

    if (file.size > 24 * 1024 * 1024) {
      return Response.json({ error: 'Видео больше 24 МБ — запиши покороче (5–10 сек)' }, { status: 400 });
    }

    const ext = (file.name && file.name.split('.').pop()) || 'mp4';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = await file.arrayBuffer();

    await env.ORNAMENTS_KV.put(`video:${fileName}`, buffer, {
      metadata: { contentType: file.type || 'video/mp4' },
    });

    const list = (await env.ORNAMENTS_KV.get('list', { type: 'json' })) || [];
    const usedSlots = new Set(list.map((o) => o.slot_index));
    const freeSlots = Array.from({ length: 24 }, (_, i) => i).filter((i) => !usedSlots.has(i));
    const chosenSlot =
      freeSlots.length > 0
        ? freeSlots[Math.floor(Math.random() * freeSlots.length)]
        : Math.floor(Math.random() * 24);

    const newItem = {
      id: crypto.randomUUID(),
      author_name: authorName,
      video_url: `/api/video/${fileName}`,
      file_name: fileName,
      slot_index: chosenSlot,
      created_at: new Date().toISOString(),
    };

    list.push(newItem);
    await env.ORNAMENTS_KV.put('list', JSON.stringify(list));

    return Response.json(newItem);
  } catch (err) {
    return Response.json({ error: err.message || 'Ошибка загрузки' }, { status: 500 });
  }
}

export async function onRequestDelete({ env }) {
  const list = (await env.ORNAMENTS_KV.get('list', { type: 'json' })) || [];
  await Promise.all(list.map((item) => item.file_name && env.ORNAMENTS_KV.delete(`video:${item.file_name}`)));
  await env.ORNAMENTS_KV.put('list', JSON.stringify([]));
  return Response.json({ ok: true });
}
