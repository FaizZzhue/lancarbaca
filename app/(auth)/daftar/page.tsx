import type { Metadata } from "next";
import { FormDaftar } from "@/components/auth/form-daftar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Daftar" };

export default function DaftarPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Daftar sebagai guru</CardTitle>
        <CardDescription>
          Siswa tidak perlu akun. Cukup guru yang mendaftar, lalu menambahkan kelas dan siswa.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormDaftar />
      </CardContent>
    </Card>
  );
}
