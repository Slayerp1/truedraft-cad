export type TraceUploadKind = 'pdf' | 'image' | 'dxf' | 'dwg' | 'heic' | 'json' | 'unsupported';

export function extractSafeFileExt(name: string): string {
	const base = name.trim().split(/[\\/]/).pop() ?? '';
	const dot = base.lastIndexOf('.');
	if (dot <= 0 || dot === base.length - 1) return 'none';
	const ext = base
		.slice(dot + 1)
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '')
		.slice(0, 12);
	return ext || 'none';
}

export function classifyTraceUpload(file: { name: string; type: string }): {
	kind: TraceUploadKind;
	ext: string;
} {
	const type = (file.type || '').toLowerCase();
	const ext = extractSafeFileExt(file.name || '');

	if (type === 'application/pdf' || ext === 'pdf') return { kind: 'pdf', ext };
	if (ext === 'dxf' || type.includes('dxf')) return { kind: 'dxf', ext };
	if (ext === 'dwg' || type.includes('dwg')) return { kind: 'dwg', ext };
	if (ext === 'heic' || ext === 'heif' || type === 'image/heic' || type === 'image/heif') {
		return { kind: 'heic', ext };
	}
	if (ext === 'json' || type === 'application/json') return { kind: 'json', ext };
	if (type.startsWith('image/') || /^(png|jpe?g|webp|gif|bmp|avif|svg)$/.test(ext)) {
		return { kind: 'image', ext };
	}
	return { kind: 'unsupported', ext };
}

export function unsupportedTraceMessage(kind: TraceUploadKind): string {
	switch (kind) {
		case 'dxf':
			return 'DXF files import directly with exact coordinates via File → Import .DXF (100% free, no AI trace needed).';
		case 'dwg':
			return 'DWG is Autodesk’s proprietary binary format. Export it to ASCII DXF R12 (via AutoCAD, LibreCAD, or ODA File Converter) and import directly via File → Import .DXF, or save a PDF/PNG to trace here.';
		case 'heic':
			return 'iPhone HEIC/HEIF photos cannot be decoded directly by most desktop browsers. Open the photo and paste a screenshot with Ctrl+V / ⌘V, or save/convert it as JPEG or PNG.';
		case 'json':
			return 'To open a saved TrueDraft JSON project, use File → Open .truedraft.json from the top menu.';
		default:
			return 'Please upload or paste a PNG, JPEG, WebP, or PDF floor plan (or import a .DXF CAD file via File → Import .DXF).';
	}
}
