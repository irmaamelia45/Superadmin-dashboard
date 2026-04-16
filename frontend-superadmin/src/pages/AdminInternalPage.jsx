import AdminAccountForm from '../components/AdminAccountForm.jsx'

export default function AdminInternalPage() {
  return (
    <AdminAccountForm
      endpoint="/admins/internal"
      title="Kelola Akun Admin Internal"
      description="Akun Admin Internal hanya bisa dibuat dan dikelola oleh Superadmin."
      submitLabel="Simpan Akun"
      successMessageFallback="Berhasil membuat admin internal."
      listTitle="Daftar Akun Admin Internal"
      addButtonLabel="Tambah Akun Admin"
      createTitle="Tambah Akun Admin Internal"
      createDescription="Hanya superadmin yang dapat membuat akun Admin Internal."
      formTitle="Form Akun Admin Internal"
      entityName="admin internal"
      seedRows={[
        {
          id: 'internal-1',
          name: 'Dimas Saputra',
          email: 'dimas.internal@zavira.test',
          phone: '-',
          status: 'aktif',
          created_at: '2026-04-05',
        },
        {
          id: 'internal-2',
          name: 'Nadia Putri',
          email: 'nadia.internal@zavira.test',
          phone: '-',
          status: 'nonaktif',
          created_at: '2026-04-01',
        },
      ]}
      sectionId="admin-internal"
    />
  )
}
