import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="container mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Privacy Policy</CardTitle>
          <CardDescription>Tuscany Hills Dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            Informasi nasabah dan data properti yang tersimpan di sistem ini
            bersifat rahasia dan dilindungi sesuai ketentuan privasi internal
            Tuscany Hills.
          </p>
          <p>
            Akses ke data pelanggan dibatasi berdasarkan peran (Role-Based Access
            Control) dan diawasi untuk keperluan operasional pemasaran serta
            pelaporan manajemen.
          </p>
          <div className="pt-4">
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Kembali ke Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
