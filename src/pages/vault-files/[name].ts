import type { APIRoute, GetStaticPaths } from 'astro';
import JSZip from 'jszip';
import { getAllMockPapers } from '@/data/index';
import { getVaultFiles } from '@/utils/markdownExport';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const papers = await getAllMockPapers();
  const files = getVaultFiles(papers);

  const mdRoutes = files.map((file) => ({
    params: { name: file.name },
    props: { kind: 'md' as const, content: file.content, files: [] },
  }));

  return [
    ...mdRoutes,
    {
      params: { name: 'AMVI-MD-Question-Bank.zip' },
      props: {
        kind: 'zip' as const,
        content: '',
        files: files.map((f) => ({ name: f.name, content: f.content })),
      },
    },
  ];
};

export const GET: APIRoute = async ({ props }) => {
  if (props.kind === 'zip') {
    const zip = new JSZip();
    for (const f of props.files) {
      zip.file(f.name, f.content);
    }
    const bytes = await zip.generateAsync({
      type: 'uint8array',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
    return new Response(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' }), {
      headers: {
        'Content-Type': 'application/zip',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return new Response(props.content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
