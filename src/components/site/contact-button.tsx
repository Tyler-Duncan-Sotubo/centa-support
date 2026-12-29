import Link from "next/link";

import { MessageIcon } from "@/components/Icons";

const button =
  "inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-[14.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,98,111,0.18)] transition-colors hover:bg-primary-hover";

/** To the contact page, which shows the address for anyone whose browser has no mail app. */
export function ContactButton() {
  return (
    <Link href="/contact" className={button}>
      <MessageIcon size={18} />
      Contact support
    </Link>
  );
}

/** Starts an email to support, with what we need to know already laid out. */
export function EmailButton({ address }: { address: string }) {
  const body = ["Company name: ", "Page I was on: ", "What I was trying to do, and what happened: "].join("\r\n\r\n");
  return (
    <a
      href={`mailto:${address}?subject=${encodeURIComponent("Help with CentaHR")}&body=${encodeURIComponent(body)}`}
      className={button}
    >
      <MessageIcon size={18} />
      Write an email
    </a>
  );
}
