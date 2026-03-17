import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@siagakita.id' },
    update: {},
    create: {
      email: 'admin@siagakita.id',
      passwordHash: adminPassword,
      fullName: 'Admin BASARNAS',
      phone: '+628112022',
      role: UserRole.ADMIN,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create SAR officer
  const sarPassword = await bcrypt.hash('sar123', 10);
  const sarOfficer = await prisma.user.upsert({
    where: { email: 'sar@siagakita.id' },
    update: {},
    create: {
      email: 'sar@siagakita.id',
      passwordHash: sarPassword,
      fullName: 'Petugas SAR Banda Aceh',
      phone: '+628112023',
      role: UserRole.SAR_OFFICER,
      lastLatitude: 5.5483,
      lastLongitude: 95.3238,
    },
  });
  console.log('✅ SAR officer created:', sarOfficer.email);

  // Create test user
  const userPassword = await bcrypt.hash('user123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'user@siagakita.id' },
    update: {},
    create: {
      email: 'user@siagakita.id',
      passwordHash: userPassword,
      fullName: 'Pengguna Test',
      phone: '+6281234567890',
      role: UserRole.USER,
    },
  });
  console.log('✅ Test user created:', testUser.email);

  // System default emergency contacts
  const defaultContacts = [
    {
      name: 'BASARNAS Banda Aceh',
      phone: '+628112022',
      type: 'BASARNAS',
      isSystemDefault: true,
    },
    {
      name: 'Polisi (Polda Aceh)',
      phone: '110',
      type: 'POLICE',
      isSystemDefault: true,
    },
    {
      name: 'Pemadam Kebakaran Banda Aceh',
      phone: '113',
      type: 'FIRE_DEPARTMENT',
      isSystemDefault: true,
    },
    {
      name: 'Ambulans / Rumah Sakit',
      phone: '118',
      type: 'HOSPITAL',
      isSystemDefault: true,
    },
    {
      name: 'BPBD Aceh',
      phone: '+6265122300',
      type: 'BPBD',
      isSystemDefault: true,
    },
    {
      name: 'SAR Laut Banda Aceh',
      phone: '+6265134699',
      type: 'SAR_LAUT',
      isSystemDefault: true,
    },
  ];

  for (const contact of defaultContacts) {
    await prisma.emergencyContact.upsert({
      where: { id: `system-${contact.type.toLowerCase()}` },
      update: contact,
      create: {
        id: `system-${contact.type.toLowerCase()}`,
        ...contact,
      },
    });
  }
  console.log('✅ Default emergency contacts created');

  // Education content
  const educationItems = [
    {
      title: 'Panduan Dasar SAR',
      content: `# Panduan Dasar Search and Rescue (SAR)

## Apa itu SAR?
Search and Rescue (SAR) adalah operasi pencarian dan pertolongan terhadap orang yang hilang atau dalam keadaan darurat.

## Prinsip Dasar SAR
1. **Keselamatan Tim** - Keselamatan tim SAR adalah prioritas utama
2. **Komunikasi** - Selalu jaga komunikasi dengan tim dan pusat komando
3. **Dokumentasi** - Catat semua temuan dan kegiatan
4. **Sistematik** - Lakukan pencarian secara sistematis

## Langkah Pertama Saat Tersesat
1. **STOP** - Berhenti, jangan panik
2. **THINK** - Pikirkan langkah selanjutnya
3. **OBSERVE** - Amati lingkungan sekitar
4. **PLAN** - Buat rencana tindakan

## Tips Bertahan Hidup
- Cari sumber air bersih
- Buat tempat berlindung dari cuaca
- Buat tanda yang mudah dilihat dari udara
- Hemat energi dan makanan
- Gunakan peluit atau cermin untuk memberi sinyal`,
      summary: 'Pengantar dasar operasi SAR dan tips bertahan hidup',
      category: 'SAR_BASIC',
      orderIndex: 1,
    },
    {
      title: 'Pertolongan Pertama (P3K)',
      content: `# Panduan Pertolongan Pertama

## Prinsip DRSABC
1. **Danger** - Pastikan area aman
2. **Response** - Periksa respon korban
3. **Send for help** - Hubungi bantuan
4. **Airway** - Buka jalan napas
5. **Breathing** - Periksa pernapasan
6. **CPR** - Lakukan CPR jika dibutuhkan

## Penanganan Luka
1. Tekan luka dengan kain bersih
2. Angkat bagian yang terluka
3. Balut dengan perban
4. Segera cari bantuan medis

## Penanganan Patah Tulang
1. Jangan menggerakkan korban
2. Stabilkan area yang patah
3. Buat bidai sederhana
4. Segera cari bantuan medis

## Penanganan Gigitan Ular
1. Tenangkan korban
2. Jangan isap racun
3. Immobilisasi area gigitan
4. Segera ke rumah sakit`,
      summary: 'Panduan P3K untuk situasi darurat di lapangan',
      category: 'FIRST_AID',
      orderIndex: 2,
    },
    {
      title: 'Navigasi dan Orientasi',
      content: `# Panduan Navigasi di Alam Liar

## Menggunakan Kompas
1. Pegang kompas datar di depan dada
2. Putar dial hingga jarum merah sejajar dengan N
3. Ikuti arah yang ditunjukkan

## Navigasi Tanpa Kompas
### Menggunakan Matahari
- Matahari terbit di Timur, terbenam di Barat
- Tongkat bayangan: tancapkan tongkat, tandai ujung bayangan setiap 15 menit

### Menggunakan Bintang
- Temukan rasi Crux (Salib Selatan) untuk menentukan arah Selatan
- Bintang Utara (Polaris) untuk arah Utara

## Membaca Peta
1. Orientasikan peta dengan kompas
2. Identifikasi landmark
3. Tentukan posisi Anda
4. Rencanakan rute

## Tips Navigasi
- Selalu tandai jalur yang sudah dilalui
- Gunakan landmark alami sebagai penanda
- Catat waktu dan jarak tempuh`,
      summary: 'Teknik navigasi dan orientasi di alam liar',
      category: 'NAVIGATION',
      orderIndex: 3,
    },
    {
      title: 'Prosedur SOS dan Komunikasi Darurat',
      content: `# Prosedur SOS dan Komunikasi Darurat

## Menggunakan Aplikasi SIAGAKITA
1. Buka aplikasi SIAGAKITA
2. Tekan tombol SOS selama 3 detik
3. Aplikasi akan otomatis mengirim lokasi Anda
4. Tunggu konfirmasi dari BASARNAS
5. Tetap di tempat jika memungkinkan

## Sinyal Darurat Universal
- **SOS Morse Code**: ··· −−− ··· (3 pendek, 3 panjang, 3 pendek)
- **Peluit**: 3 tiupan panjang berulang
- **Cermin sinyal**: Arahkan pantulan cahaya ke arah pesawat/helikopter
- **Api dan asap**: Buat api dengan asap tebal (daun hijau basah)
- **Tanda X di tanah**: Buat tanda X besar dengan batu atau kayu

## Jika Sinyal Internet Tidak Ada
- Aplikasi SIAGAKITA akan otomatis mengirim SMS darurat
- Format SMS sudah terkirim otomatis ke BASARNAS
- Lokasi terakhir Anda sudah tercatat di server

## Tips Komunikasi
- Hemat baterai handphone
- Aktifkan mode pesawat jika tidak ada sinyal
- Nyalakan HP secara berkala untuk cek sinyal
- Simpan nomor darurat di kontak`,
      summary: 'Cara menggunakan SOS dan komunikasi darurat',
      category: 'EMERGENCY',
      orderIndex: 4,
    },
    {
      title: 'Kesiapsiagaan Bencana Alam',
      content: `# Kesiapsiagaan Bencana Alam

## Gempa Bumi
### Saat Terjadi:
1. **Drop** - Merunduk
2. **Cover** - Lindungi kepala di bawah meja
3. **Hold On** - Bertahan sampai guncangan berhenti

### Setelah Gempa:
- Keluar dari bangunan dengan tenang
- Jauhi bangunan yang rusak
- Waspada gempa susulan

## Tsunami
### Tanda-tanda:
- Air laut surut secara tiba-tiba
- Gempa bumi kuat di pesisir
- Suara gemuruh dari laut

### Tindakan:
1. Segera menuju tempat tinggi
2. Jauhi pantai minimal 2 km
3. Jangan kembali sampai ada pengumuman aman

## Banjir
1. Pindahkan barang berharga ke tempat tinggi
2. Matikan listrik jika air mulai naik
3. Evakuasi ke tempat aman
4. Jangan berjalan di air yang mengalir deras

## Tanah Longsor
### Tanda-tanda:
- Retakan di tanah
- Pohon miring
- Air tanah keruh
- Suara gemuruh dari bukit

### Tindakan:
- Segera menjauhi area longsor
- Evakuasi ke tempat yang lebih tinggi dan stabil`,
      summary: 'Panduan kesiapsiagaan menghadapi bencana alam',
      category: 'DISASTER',
      orderIndex: 5,
    },
  ];

  for (const edu of educationItems) {
    await prisma.educationContent.upsert({
      where: { id: `edu-${edu.category.toLowerCase()}` },
      update: edu,
      create: {
        id: `edu-${edu.category.toLowerCase()}`,
        ...edu,
      },
    });
  }
  console.log('✅ Education content created');

  // Evacuation points (Banda Aceh area)
  const evacuationPoints = [
    {
      name: 'Escape Building Ulee Lheue',
      latitude: 5.5630,
      longitude: 95.2923,
      type: 'ESCAPE_BUILDING',
      address: 'Ulee Lheue, Meuraxa, Banda Aceh',
      capacity: 2000,
      phone: '+6265134699',
    },
    {
      name: 'Bukit Pengungsian Lampuuk',
      latitude: 5.5235,
      longitude: 95.2401,
      type: 'HIGH_GROUND',
      address: 'Lampuuk, Lhoknga, Aceh Besar',
      capacity: 5000,
    },
    {
      name: 'Masjid Raya Baiturrahman',
      latitude: 5.5527,
      longitude: 95.3171,
      type: 'SHELTER',
      address: 'Jl. Moh. Jam, Kampung Baru, Banda Aceh',
      capacity: 3000,
    },
    {
      name: 'RSUD dr. Zainoel Abidin',
      latitude: 5.5564,
      longitude: 95.3254,
      type: 'HOSPITAL',
      address: 'Jl. Tgk. Daud Beureueh, Banda Aceh',
      capacity: 500,
      phone: '+6265134699',
    },
    {
      name: 'Kantor BASARNAS Banda Aceh',
      latitude: 5.5483,
      longitude: 95.3238,
      type: 'SAR_POST',
      address: 'Jl. Bandara Sultan Iskandar Muda, Aceh Besar',
      capacity: 200,
      phone: '+628112022',
    },
    {
      name: 'Escape Building Lambung',
      latitude: 5.5598,
      longitude: 95.2836,
      type: 'ESCAPE_BUILDING',
      address: 'Lambung, Meuraxa, Banda Aceh',
      capacity: 1500,
    },
    {
      name: 'Posko Evakuasi Darussalam',
      latitude: 5.5672,
      longitude: 95.3612,
      type: 'SHELTER',
      address: 'Darussalam, Syiah Kuala, Banda Aceh',
      capacity: 1000,
    },
    {
      name: 'Bukit Pengungsian Lhoknga',
      latitude: 5.4919,
      longitude: 95.2378,
      type: 'HIGH_GROUND',
      address: 'Lhoknga, Aceh Besar',
      capacity: 3000,
    },
  ];

  for (let i = 0; i < evacuationPoints.length; i++) {
    const ep = evacuationPoints[i];
    await prisma.evacuationPoint.upsert({
      where: { id: `evac-${i + 1}` },
      update: ep,
      create: {
        id: `evac-${i + 1}`,
        ...ep,
      },
    });
  }
  console.log('✅ Evacuation points created');

  console.log('🎉 Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
