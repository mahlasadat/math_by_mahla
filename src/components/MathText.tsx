import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
  block?: boolean;
}

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  content: string;
}

function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  // Matches $$...$$ or $...$
  const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: input.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        type: 'block-math',
        content: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        type: 'inline-math',
        content: token.slice(1, -1).trim(),
      });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      content: input.slice(lastIndex),
    });
  }

  return segments;
}

function renderLatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return latex;
  }
}

export const MathFormula: React.FC<{
  latex: string;
  displayMode?: boolean;
  className?: string;
}> = ({ latex, displayMode = false, className = '' }) => {
  const html = useMemo(() => renderLatexHtml(latex, displayMode), [latex, displayMode]);

  if (displayMode) {
    return (
      <div
        dir="ltr"
        className={`katex-block ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      dir="ltr"
      className={`katex-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export const MathText: React.FC<MathTextProps> = ({ text, className = '', block = false }) => {
  const segments = useMemo(() => parseMathSegments(text || ''), [text]);

  const Wrapper = block ? 'div' : 'span';

  return (
    <Wrapper className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'block-math') {
          return <MathFormula key={idx} latex={seg.content} displayMode />;
        }
        if (seg.type === 'inline-math') {
          return <MathFormula key={idx} latex={seg.content} displayMode={false} />;
        }
        // Preserve line breaks cleanly in text segments
        const lines = seg.content.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, lIdx) => (
              <React.Fragment key={lIdx}>
                {line}
                {lIdx < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}
    </Wrapper>
  );
};
