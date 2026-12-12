const ADMIN_PIN = '2027'; // <-- замени на свой PIN

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Получение списка шаров
    if (url.pathname === '/api/ornaments' && request.method === 'GET') {
      const list = (await env.ORNAMENTS_KV.get('list', { type: 'json' })) || [];
      return Response.json(list, { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } });
    }

    // 2. Потоковая загрузка нового видео-шара (экономит память Worker)
    if (url.pathname === '/api/ornaments' && request.method === 'POST') {
      try {
        const contentLength = Number(request.headers.get('content-length') || 0);
        if (contentLength > 24 * 1024 * 1024) {
          return Response.json({ error: 'Видео больше 24 МБ — запиши покороче (5–10 сек)' }, { status: 400 });
        }

        const rawName = request.headers.get('x-author-name') || '';
        const authorName = decodeURIComponent(rawName).trim().slice(0, 24) || 'Гость';
        const contentType = request.headers.get('content-type') || 'video/mp4';
        const ext = contentType.includes('quicktime') ? 'mov' : contentType.includes('webm') ? 'webm' : 'mp4';
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        if (!request.body) {
          return Response.json({ error: 'Файл не передан' }, { status: 400 });
        }

        await env.ORNAMENTS_KV.put(`video:${fileName}`, request.body, {
          metadata: { contentType },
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

    // 3. Удаление всех шаров ИЛИ одного (?id=...) — только с PIN
    if (url.pathname === '/api/ornaments' && request.method === 'DELETE') {
      const pin = request.headers.get('x-admin-pin') || '';
      const expectedPin = env.ADMIN_PIN || ADMIN_PIN;

      if (pin !== expectedPin) {
        return Response.json({ error: 'Неверный PIN-код' }, { status: 403 });
      }

      const targetId = url.searchParams.get('id');
      const list = (await env.ORNAMENTS_KV.get('list', { type: 'json' })) || [];

      if (targetId) {
        const target = list.find((item) => item.id === targetId);
        if (target && target.file_name) {
          await env.ORNAMENTS_KV.delete(`video:${target.file_name}`);
        }
        const updated = list.filter((item) => item.id !== targetId);
        await env.ORNAMENTS_KV.put('list', JSON.stringify(updated));
        return Response.json({ ok: true, list: updated });
      }

      await Promise.all(list.map((item) => item.file_name && env.ORNAMENTS_KV.delete(`video:${item.file_name}`)));
      await env.ORNAMENTS_KV.put('list', JSON.stringify([]));
      return Response.json({ ok: true });
    }

    // 4. Отдача видео из KV
    if (url.pathname.startsWith('/api/video/') && request.method === 'GET') {
      const fileName = url.pathname.replace('/api/video/', '');
      const { value, metadata } = await env.ORNAMENTS_KV.getWithMetadata(`video:${fileName}`, {
        type: 'arrayBuffer',
      });
      if (!value) return new Response('Video not found', { status: 404 });

      return new Response(value, {
        status: 200,
        headers: {
          'Content-Type': (metadata && metadata.contentType) || 'video/mp4',
          'Content-Length': String(value.byteLength),
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    return new Response('Not found', { status: 404 });
  },
};
