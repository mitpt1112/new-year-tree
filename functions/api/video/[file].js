export async function onRequestGet({ params, env }) {
  const fileName = params.file;
  const { value, metadata } = await env.ORNAMENTS_KV.getWithMetadata(`video:${fileName}`, {
    type: 'arrayBuffer',
  });

  if (!value) {
    return new Response('Video not found', { status: 404 });
  }

  return new Response(value, {
    status: 200,
    headers: {
      'Content-Type': (metadata && metadata.contentType) || 'video/mp4',
      'Content-Length': String(value.byteLength),
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
