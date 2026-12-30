import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import EmbedWidget from './EmbedWidget';
import EmbedPage, { EMBED_SNIPPET } from './EmbedPage';
import { MemoryRouter } from 'react-router-dom';

describe('EmbedWidget', () => {
  it('taps tempo with a visible backlink and no ads', () => {
    render(<EmbedWidget />);

    const tap = screen.getByRole('button', { name: /tap the beat/i });
    fireEvent.click(tap);
    fireEvent.click(tap);

    const backlink = screen.getByRole('link', {
      name: /free bpm counter by bpm techno/i,
    });
    expect(backlink).toHaveAttribute('href', 'https://bpmtech.no');
    expect(document.querySelector('.affiliate-card')).toBeNull();
    expect(document.querySelector('ins.adsbygoogle')).toBeNull();
  });
});

describe('EmbedPage', () => {
  it('offers the iframe snippet with the required backlink', () => {
    render(
      <MemoryRouter>
        <EmbedPage />
      </MemoryRouter>
    );

    expect(EMBED_SNIPPET).toContain('https://bpmtech.no/embed/tap-tempo');
    expect(EMBED_SNIPPET).toContain(
      '<a href="https://bpmtech.no">Free BPM counter by BPM Techno</a>'
    );
    expect(
      screen.getByTitle(/tap tempo bpm widget preview/i)
    ).toBeInTheDocument();
  });
});
