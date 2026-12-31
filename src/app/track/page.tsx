import type { Metadata } from "next";
import { TrackForm } from "@/components/account/forms";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = { title: "Track an order", description: "Check the progress of your order with its reference and your email address." };

export default function Track() {
  return (
    <>
      <PageHead title="Track an order"><p>Enter your reference and email address to see how far it has got.</p></PageHead>
      <div className="wrap max-w-2xl pb-24"><TrackForm /></div>
    </>
  );
}
