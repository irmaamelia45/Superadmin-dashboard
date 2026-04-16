import AdminAccountForm from '../components/AdminAccountForm.jsx'

export default function AdminMarketingPage() {
  return (
    <AdminAccountForm
      endpoint="/admins/marketing"
      title="Kelola Akun Admin Perumahan"
      description="Akun Admin Perumahan hanya bisa dibuat dan dikelola oleh Superadmin."
      submitLabel="Simpan Akun"
      successMessageFallback="Berhasil membuat admin pemasaran."
      withPhone
      withAddress
      listTitle="Daftar Akun Admin Perumahan"
      addButtonLabel="Tambah Akun Admin"
      createTitle="Tambah Akun Admin Perumahan"
      createDescription="Hanya superadmin yang dapat membuat akun Admin Perumahan."
      formTitle="Form Akun Admin Perumahan"
      entityName="admin perumahan"
      seedRows={[
        {
          id: 'marketing-1',
          name: 'amal',
          email: 'admin@zavira.test1',
          phone: '6281353660442',
          status: 'nonaktif',
          created_at: '2026-04-07',
        },
        {
          id: 'marketing-2',
          name: 'Irma Amelia Novianti',
          email: 'irmaamelia609@gmail.com',
          phone: '6287825729470',
          status: 'aktif',
          created_at: '2026-04-02',
        },
      ]}
      sectionId="admin-pemasaran"
    />
  )
}
