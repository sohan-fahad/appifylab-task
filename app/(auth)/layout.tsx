import Image from "next/image";
import shape1 from "@/public/images/shape1.svg";
import shape2 from "@/public/images/shape2.svg";
import shape3 from "@/public/images/shape3.svg";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-1 items-center overflow-hidden bg-background py-12 md:py-20">
      <Image
        src={shape1}
        alt=""
        className="pointer-events-none absolute left-0 top-0 -z-10 hidden select-none md:block md:w-32 lg:w-40"
      />
      <Image
        src={shape2}
        alt=""
        className="pointer-events-none absolute right-5 top-0 -z-10 hidden select-none md:block md:w-64 lg:w-105"
      />
      <Image
        src={shape3}
        alt=""
        className="pointer-events-none absolute -bottom-4 right-0 -z-10 hidden select-none md:block md:w-64 lg:right-24 lg:w-105"
      />
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="flex flex-col items-center gap-12 lg:flex-row">{children}</div>
      </div>
    </div>
  );
}
