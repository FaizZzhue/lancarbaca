-- Fungsi trigger profil guru hanya dijalankan oleh trigger on_auth_user_created,
-- tidak boleh dipanggil lewat API (/rest/v1/rpc). Saran Supabase Advisor 0028/0029.
revoke execute on function public.buat_profil_guru() from public, anon, authenticated;
