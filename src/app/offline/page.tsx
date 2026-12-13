import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Offline · VocabTracker",
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Image src="/pwa/icon-192.png" alt="VocabTracker" width={72} height={72} className="rounded-2xl" unoptimized />
      <h1 className="text-2xl font-bold">You are offline</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        VocabTracker needs a connection for this page. Your saved words and scores are still on this device.
      </p>
      <Link href="/dashboard" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white">
        Try again
      </Link>
    </div>
  );
}
