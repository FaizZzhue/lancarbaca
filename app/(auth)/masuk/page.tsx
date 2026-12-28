import type { Metadata } from "next";
import { FormMasuk } from "@/components/auth/form-masuk";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Masuk" };

const PESAN: Record<string, string> = {
  konfirmasi:
    "Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Silakan masuk atau daftar ulang.",
};

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ lanjut?: string; galat?: string }>;
}) {
  const { lanjut, galat } = await searchParams;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Masuk</CardTitle>
        <CardDescription>Masuk dengan akun guru untuk mengelola kelas dan asesmen.</CardDescription>
      </CardHeader>
      <CardContent>
        <FormMasuk lanjut={lanjut} pesanAwal={galat ? PESAN[galat] : undefined} />
      </CardContent>
    </Card>
  );
}
