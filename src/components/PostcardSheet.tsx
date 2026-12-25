"use client";

import { Sheet } from "@/components/Sheet";
import { TOTAL } from "@/lib/bits";
import { set, useStore } from "@/lib/store";

/** Kartu pos hasil jepretan: bisa disimpan, atau dibagikan langsung dari HP. */
export function PostcardSheet() {
  const image = useStore((s) => s.postcard);
  const found = useStore((s) => (s.section === "stop:7" ? s.found.length : 0));
  const share = async () => {
    const blob = await (await fetch(image!)).blob();
    const file = new File([blob], "postcard-from-plot.jpg", { type: "image/jpeg" });
    try { await navigator.share({ files: [file], text: "A postcard from Nathan's board" }); } catch {}
  };
  const canShare = typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [new File([], "a.jpg", { type: "image/jpeg" })] });
  return (
    <Sheet open={!!image} onClose={() => set({ postcard: null })} className="postcard" label="Your postcard">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image && <img src={image} alt="Postcard of the board as you see it now" width={1080} height={1350} />}
      <div className="row">
        {image && (
          <a className="button solid" href={image} download="postcard-from-plot.jpg">
            Save the postcard
          </a>
        )}
        {image && canShare && (
          <button type="button" className="button" onClick={share}>
            Share it
          </button>
        )}
      </div>
      {found > 0 && (
        <p className="tally">
          {found} of {TOTAL} secrets found
        </p>
      )}
    </Sheet>
  );
}
