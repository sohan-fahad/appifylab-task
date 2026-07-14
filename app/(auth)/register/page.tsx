import Link from "next/link";
import Image from "next/image";
import { RegisterForm } from "@/components/auth/register-form";
import logo from "@/public/images/logo.svg";
import googleIcon from "@/public/images/google.svg";
import registrationIllustration from "@/public/images/registration.png";

export default function RegisterPage() {
  return (
    <>
      <div className="hidden w-full max-w-xl lg:block lg:w-2/3">
        <Image src={registrationIllustration} alt="" priority className="h-auto w-full" />
      </div>
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm lg:w-1/3">
        <Image src={logo} alt="Buddy Script" className="mb-7 h-auto w-40" />
        <p className="mb-2 text-sm font-medium text-foreground/70">Get Started Now</p>
        <h1 className="mb-4 text-2xl font-semibold text-foreground">Registration</h1>

        <button
          type="button"
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-md border bg-card py-2 text-sm font-medium"
        >
          <Image src={googleIcon} alt="" className="size-5" />
          Register with google
        </button>

        <div className="relative mb-4 text-center text-sm text-muted-foreground">
          <span className="relative bg-white px-3">Or</span>
          <div className="absolute inset-x-0 top-1/2 -z-10 border-t border-border" />
        </div>

        <RegisterForm />

        <p className="mt-4 text-center text-sm text-foreground/70">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </>
  );
}
