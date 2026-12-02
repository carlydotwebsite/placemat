import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	DEFAULT_TEMPLATE,
	escapeHtml,
	formatColor,
	formatChatMessage,
	parseMessageCount,
} from './FormatChatMessage.js';

test('escapeHtml escapes markup characters', () => {
	assert.equal(escapeHtml(`<b class="x">'&'</b>`), '&lt;b class=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/b&gt;');
	assert.equal(escapeHtml(undefined), '');
	assert.equal(escapeHtml(null), '');
	assert.equal(escapeHtml(42), '42');
});

test('formatColor keeps red, green and blue in order', () => {
	assert.equal(formatColor({ red: 10, green: 200, blue: 30 }), 'rgb(10, 200, 30)');
	assert.equal(formatColor({ red: 0, green: 255, blue: 0 }), 'rgb(0, 255, 0)');
});

test('formatColor clamps and rounds channels', () => {
	assert.equal(formatColor({ red: -5, green: 300, blue: 12.6 }), 'rgb(0, 255, 13)');
});

test('formatColor falls back when there is no usable chat color', () => {
	assert.equal(formatColor(undefined, '#123456'), '#123456');
	assert.equal(formatColor('#abcdef', '#123456'), '#123456');
	assert.equal(formatColor({ red: 1, green: 2 }, '#123456'), '#123456');
	assert.equal(formatColor({ red: 'x', green: 2, blue: 3 }, '#123456'), '#123456');
	assert.equal(formatColor(undefined), '');
	assert.equal(formatColor(undefined, undefined), '');
});

test('default template renders author, color and message', () => {
	const html = formatChatMessage(
		{ author: 'bird.example', message: 'hello', color: { red: 1, green: 2, blue: 3 } },
		{ template: '', defaultColor: '#000000' }
	);
	assert.equal(html, '<span class="author" style="color: rgb(1, 2, 3)">bird.example</span><div class="message">hello</div>');
});

test('missing template options use the default template', () => {
	const html = formatChatMessage({ author: 'a', message: 'b' });
	assert.equal(html, DEFAULT_TEMPLATE.replace('{color}', '').replace('{author}', 'a').replace('{message}', 'b'));
});

test('chatters without a chat color get the default text color', () => {
	const html = formatChatMessage({ author: 'a', message: 'b' }, { defaultColor: '#ff00aa' });
	assert.match(html, /style="color: #ff00aa"/);
	assert.doesNotMatch(html, /undefined/);
});

test('message and author html is escaped', () => {
	const html = formatChatMessage(
		{ author: 'x"><script>alert(1)</script>', message: '<img src=x onerror="alert(1)">' },
		{ defaultColor: '#000000' }
	);
	assert.doesNotMatch(html, /<img|<script/);
	assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
	assert.match(html, /x&quot;&gt;&lt;script&gt;/);
});

test('custom template html is kept and every placeholder is filled', () => {
	const html = formatChatMessage(
		{ author: 'a', message: 'b', color: { red: 9, green: 8, blue: 7 } },
		{ template: '<b style="color:{color}">{author}</b>: <i>{message}</i> <u style="border-color:{color}">{author}</u>' }
	);
	assert.equal(html, '<b style="color:rgb(9, 8, 7)">a</b>: <i>b</i> <u style="border-color:rgb(9, 8, 7)">a</u>');
});

test('placeholders typed into a message are not expanded', () => {
	const html = formatChatMessage(
		{ author: '{message}', message: 'say {color} and {author}' },
		{ template: '{author}|{message}', defaultColor: '#000' }
	);
	assert.equal(html, '{message}|say {color} and {author}');
});

test('parseMessageCount reads the msgcount setting', () => {
	assert.equal(parseMessageCount('3'), 3);
	assert.equal(parseMessageCount(12), 12);
	assert.equal(parseMessageCount(''), 5);
	assert.equal(parseMessageCount(undefined), 5);
	assert.equal(parseMessageCount('0'), 5);
	assert.equal(parseMessageCount('-2'), 5);
	assert.equal(parseMessageCount('abc', 8), 8);
});
