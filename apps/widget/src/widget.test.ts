import { expect, it } from 'vitest';
import { Widget } from './widget';
it('renders the widget shell', () => {
  expect(Widget().props.children).toBe('উত্তর এআই উইজেট');
});
