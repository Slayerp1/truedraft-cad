import { describe, expect, it } from 'vitest';
import {
	classifyTraceUpload,
	extractSafeFileExt,
	unsupportedTraceMessage
} from './traceUpload.js';

describe('traceUpload classification', () => {
	it('extracts sanitized lowercase extensions without leaking file names', () => {
		expect(extractSafeFileExt('C:\\Users\\Alice\\floor-plan.DXF')).toBe('dxf');
		expect(extractSafeFileExt('IMG_4021.HEIC')).toBe('heic');
		expect(extractSafeFileExt('no_extension')).toBe('none');
		expect(extractSafeFileExt('.hidden')).toBe('none');
		expect(extractSafeFileExt('weird.f!@#ile_ext_longname')).toBe('fileextlongn');
	});

	it('classifies PDF, images, DXF, DWG, HEIC, JSON, and unknown uploads accurately', () => {
		expect(classifyTraceUpload({ name: 'plan.pdf', type: 'application/pdf' })).toEqual({
			kind: 'pdf',
			ext: 'pdf'
		});
		expect(classifyTraceUpload({ name: 'plan.dxf', type: '' })).toEqual({
			kind: 'dxf',
			ext: 'dxf'
		});
		expect(classifyTraceUpload({ name: 'house.dwg', type: '' })).toEqual({
			kind: 'dwg',
			ext: 'dwg'
		});
		expect(classifyTraceUpload({ name: 'photo.heic', type: '' })).toEqual({
			kind: 'heic',
			ext: 'heic'
		});
		expect(classifyTraceUpload({ name: 'photo.heic', type: 'image/heic' })).toEqual({
			kind: 'heic',
			ext: 'heic'
		});
		expect(classifyTraceUpload({ name: 'draft.truedraft.json', type: '' })).toEqual({
			kind: 'json',
			ext: 'json'
		});
		expect(classifyTraceUpload({ name: 'sketch.png', type: '' })).toEqual({
			kind: 'image',
			ext: 'png'
		});
		expect(classifyTraceUpload({ name: 'pasted', type: 'image/webp' })).toEqual({
			kind: 'image',
			ext: 'none'
		});
		expect(classifyTraceUpload({ name: 'archive.zip', type: 'application/zip' })).toEqual({
			kind: 'unsupported',
			ext: 'zip'
		});
	});

	it('returns actionable guidance for DXF, DWG, HEIC, JSON, and fallback files', () => {
		expect(unsupportedTraceMessage('dxf')).toContain('File → Import .DXF');
		expect(unsupportedTraceMessage('dwg')).toContain('ASCII DXF R12');
		expect(unsupportedTraceMessage('heic')).toContain('Ctrl+V');
		expect(unsupportedTraceMessage('json')).toContain('.truedraft.json');
		expect(unsupportedTraceMessage('unsupported')).toContain('PNG, JPEG, WebP, or PDF');
	});
});
