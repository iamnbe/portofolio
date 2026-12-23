import type { CSSProperties } from "react";

/**
 * Teks yang muncul huruf demi huruf (animasinya di globals.css, kelas .typed).
 * Pembaca layar mendapat kalimat utuh, dan tata letak tidak bergeser saat diketik.
 */
export function Typed({ text }: { text: string }) {
  const words = text.split(" ");
  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="typed">
        {words.map((word, w) => (
          <span key={w} className="inline-block whitespace-pre">
            {[...(w < words.length - 1 ? `${word} ` : word)].map((char, c) => (
              <i key={c} style={{ "--i": index++ } as CSSProperties}>
                {char}
              </i>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
