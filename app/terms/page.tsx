import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="container mx-auto flex min-h-svh max-w-2xl flex-col justify-center px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Terms of Service</CardTitle>
          <CardDescription>Tuscany Hills Dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <p>
            Sistem dashboard internal Tuscany Hills digunakan khusus oleh staf
            dan manajemen resmi (Admin, Marketing, Executive).
          </p>
          <p>
            Setiap pengguna bertanggung jawab menjaga kerahasiaan kredensial akun
            masing-masing. Dilarang menyalahgunakan data prospek, unit, atau
            booking untuk keperluan di luar operasional resmi Tuscany Hills.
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
