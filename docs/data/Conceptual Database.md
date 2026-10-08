**Kelompok 5 ( 6BYE**) 

* 2802487415 – Arunia Fitriani  
* 2802525205 – Asyifa Zahra Kirani  
* 2802408663 – Meisya Febi Megawan  
* 2802537634 – Marva Athatillah Ahnaf  
* 2802527835 – Jovanka Anabel Tulung  
* 2802519335 – Zakiyatul Hafiza

**Gambaran Umum Bisnis :**   
Tuscany Hills Bandung merupakan bisnis di bidang properti, khususnya pemasaran dan penjualan unit rumah kepada calon pembeli. Dalam proses bisnisnya, tim marketing berperan dalam menerima calon buyer, memberikan informasi mengenai unit yang tersedia, melakukan komunikasi dan follow-up, hingga membantu proses pembelian atau booking unit.

Proses pemasaran saat ini banyak melibatkan komunikasi secara langsung melalui WhatsApp. Calon buyer yang masuk kemudian ditangani oleh marketing tertentu. Pembagian customer kepada marketing dilakukan berdasarkan sistem undian dan urutan giliran yang berlaku, sehingga setiap customer memiliki satu marketing yang bertanggung jawab untuk menanganinya.

**Problem :**   
Dalam proses yang berjalan saat ini, data calon buyer belum dicatat secara terstruktur dalam suatu database khusus. Informasi mengenai calon buyer dan riwayat komunikasi sebagian besar masih mengandalkan history WhatsApp masing-masing marketing.

Kondisi tersebut dapat menimbulkan beberapa kendala, seperti sulitnya melihat riwayat follow-up secara terpusat, mengetahui status perkembangan seorang calon buyer, serta melakukan pencatatan terhadap proses booking dan perubahan status unit.

Selain itu, customer yang sudah mencapai tahap lebih lanjut dalam proses pembelian juga belum seluruhnya tercatat dalam suatu sistem database marketing yang terstruktur. Akibatnya, data mengenai proses pemasaran dan penjualan menjadi kurang terdokumentasi dan lebih sulit digunakan untuk monitoring maupun evaluasi.

**5 Steps Conceptual Database Design:**   
**Step 1: Identify Entity Types** 

| No | Entity Name | Description | Aliases | Occurrence |
| :---: | :---: | :---: | :---: | :---: |
| 1\.  | Marketing | Istilah umum untuk seluruh staf marketing yang bertugas menangani customer, memberikan informasi mengenai unit, melakukan follow-up, dan membantu proses booking.  | Staf Marketing | Setiap customer ditangani oleh satu marketing tertentu. Satu marketing dapat menangani banyak customer.  |
| 2\. | Customer | Istilah umum untuk seluruh calon pembeli yang masuk ke dalam proses pemasaran Tuscany Hills dan dapat melanjutkan proses hingga booking unit.  | Calon Buyer | Setiap customer ditangani oleh satu marketing dan dapat memiliki beberapa riwayat follow-up serta booking.  |
| 3\. | PropertyUnit | Setiap customer ditangani oleh satu marketing dan dapat memiliki beberapa riwayat follow-up serta booking.  | Unit Properti, Unit Rumah  | Setiap unit memiliki status tertentu, seperti Available, Reserved, atau Sold, dan dapat dikaitkan dengan aktivitas follow-up serta booking.  |
| 4\. | FollowUp | Setiap unit memiliki status tertentu, seperti Available, Reserved, atau Sold, dan dapat dikaitkan dengan aktivitas follow-up serta booking.  | Aktivitas Follow-up, Riwayat Komunikasi  | Setiap follow-up dilakukan oleh satu marketing terhadap satu customer dan dapat berkaitan dengan unit tertentu.  |
| 5\. | Booking | Istilah umum untuk proses pemesanan atau reservasi unit yang dilakukan oleh customer dalam proses pembelian.  | Reservasi | Setiap booking dilakukan oleh satu customer untuk satu unit dan memiliki status booking tertentu.  |

**Step 2: Identify relationship types**

| Entity Name | Multiplicity | Relationship | Multiplicity | Entity Name |
| :---- | :---- | :---- | :---- | :---- |
| Marketing | 0..\* | Menangani | 1..1 | Customer |
| Marketing | 0..\* | Melakukan | 1..1 | Folllow up |
| Customer | 0..\* | Memiliki riwayat | 1..1 | Follow up |
| PropertyUnit | 0..\* | Dibahas dalam | 1..1 | Follow up |
| Customer | 0..\* | Melakukan | 1..1 | Booking |
| PropertyUnit | 0..\* | Dicatat dalam | 1..1 | Booking |

**Step 3 : identify and associate attributes with entity or relationship types**

1. **Marketing**  
   

| Entity Name | Atribut | Deskripsi | Tipe Data & Panjang | Null | Multi-Value |
| :---- | :---- | :---- | :---- | :---- | :---- |
| Marketing | marketingID | Identitas unik marketing | 10 karakter | Tidak | Tidak |
|  | namaMarketing | Nama marketing | 100 karakter | Tidak | Tidak |
|  | nomorTelepon | Nomor telepon / Whattshapp marketing | 20 karakter | Tidak | Tidak |
|  | email | Alamat email marketing | 100 karakter | Ya | Tidak |

   

2. **Customer**  
   

| Nama Entitas | Atribut | Deskripsi | Tipe Data & Panjang | Null | Multi-valued |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Customer | customerID | Identitas unik customer | 10 karakter | Tidak | Tidak |
|  | namaCustomer | Nama lengkap calon buyer | 100 karakter | Tidak | Tidak |
|  | nomorTelepon | Nomor telepon/WhatsApp customer | 20 karakter | Tidak | Tidak |
|  | email | Alamat email customer | 100 karakter | Ya | Tidak |
|  | alamat | Alamat customer | 255 karakter | Ya | Tidak |
|  | sumberLead | Sumber customer masuk | 50 karakter | Ya | Tidak |
|  | tanggalLeadMasuk | Tanggal customer masuk | Date | Tidak | Tidak |
|  | statusCustomer | Tahapan customer dalam proses marketing | 20 karakter | Tidak | Tidak |

   

3. **Property Unit**  
   

| Nama Entitas | Atribut | Deskripsi | Tipe Data & Panjang | Null | Multi-valued |
| ----- | ----- | ----- | ----- | ----- | ----- |
| PropertyUnit | unitID | Identitas unik unit | 10 karakter | Tidak | Tidak |
|  | nomorUnit | Nomor atau kode unit | 20 karakter | Tidak | Tidak |
|  | tipeUnit | Tipe unit rumah | 50 karakter | Tidak | Tidak |
|  | alamatUnit | Lokasi unit | 255 karakter | Ya | Tidak |
|  | luasTanah | Luas tanah unit | Decimal | Tidak | Tidak |
|  | luasBangunan | Luas bangunan unit | Decimal | Tidak | Tidak |
|  | hargaUnit | Harga jual unit | Decimal | Tidak | Tidak |
|  | statusUnit | Status unit saat ini | 20 karakter | Tidak | Tidak |

   

4. **Follow Up**  
   

| Nama Entitas | Atribut | Deskripsi | Tipe Data & Panjang | Null | Multi-valued |
| ----- | ----- | ----- | ----- | ----- | ----- |
| FollowUp | followUpID | Identitas unik aktivitas follow-up | 10 karakter | Tidak | Tidak |
|  | tanggalFollowUp | Tanggal dilakukan follow-up | Date | Tidak | Tidak |
|  | metodeFollowUp | Metode komunikasi | 20 karakter | Tidak | Tidak |
|  | catatanFollowUp | Catatan hasil komunikasi | Text | Ya | Tidak |
|  | statusMinat | Status minat customer | 20 karakter | Ya | Tidak |

   

5. **Booking**  
   

| Nama Entitas | Atribut | Deskripsi | Tipe Data & Panjang | Null | Multi-valued |
| ----- | ----- | ----- | ----- | ----- | ----- |
| Booking | bookingID | Identitas unik booking | 10 karakter | Tidak | Tidak |
|  | tanggalBooking | Tanggal booking dilakukan | Date | Tidak | Tidak |
|  | statusBooking | Status booking | 20 karakter | Tidak | Tidak |
|  | tanggalPembatalan | Tanggal booking dibatalkan | Date | Ya | Tidak |
|  | alasanPembatalan | Alasan pembatalan booking | Text | Ya | Tidak |

   

**Step 4 : Determine attribute domains**

| Nama Entitas | Atribut | Domain Atribut |
| ----- | ----- | ----- |
| **Marketing** | **marketingID** | Format MKT \+ 4 angka, contoh MKT0001 |
|  | **namaMarketing** | Huruf dan spasi, maksimal 100 karakter |
|  | **nomorTelepon** | Angka dan simbol nomor telepon, maksimal 20 karakter |
|  | **email** | Format email yang valid, maksimal 100 karakter |
| **Customer** | **customerID** | Format CUS \+ 4 angka, contoh CUS0001 |
|  | **namaCustomer** | Huruf dan spasi, maksimal 100 karakter |
|  | **nomorTelepon** | Angka dan simbol nomor telepon, maksimal 20 karakter |
|  | **email** | Format email yang valid, maksimal 100 karakter |
|  | **alamat** | Teks, maksimal 255 karakter |
|  | **sumberLead** | WhatsApp, Instagram, Referral, Other |
|  | **tanggalLeadMasuk** | Tanggal kalender yang valid |
|  | **statusCustomer** | New, Follow Up, Interested, Booking, Closed/Lost |
| **PropertyUnit** | **unitID** | Format UNT \+ 4 angka, contoh UNT0001 |
|  | **nomorUnit** | Karakter huruf dan angka, maksimal 20 karakter |
|  | **tipeUnit** | Teks, maksimal 50 karakter |
|  | **alamatUnit** | Teks, maksimal 255 karakter |
|  | **luasTanah** | Angka desimal positif |
|  | **luasBangunan** | Angka desimal positif |
|  | **hargaUnit** | Angka desimal positif |
|  | **statusUnit** | Available, Reserved, Sold |
| **FollowUp** | **followUpID** | Format FUP \+ 4 angka, contoh FUP0001 |
|  | **tanggalFollowUp** | Tanggal kalender yang valid |
|  | **metodeFollowUp** | WhatsApp, Phone, Meeting |
|  | **catatanFollowUp** | Teks |
|  | **statusMinat** | Interested, Considering, Not Interested |
| **Booking** | **bookingID** | Format BKG \+ 4 angka, contoh BKG0001 |
|  | **tanggalBooking** | Tanggal kalender yang valid |
|  | **statusBooking** | Active, Cancelled, Completed |
|  | **tanggalPembatalan** | Tanggal valid atau NULL |
|  | **alasanPembatalan** | Teks atau NULL |

**Step 5 : Determine candidate, primary,and alternate key attributes** 

| Nama Entitas  | Candidate Keys  | Primary Keys  | Alternate Keys  |
| :---- | :---- | :---- | :---- |
| Marketing  | marketingID  | marketingID  | \- |
| Customer  | customerID  | customerID  | \- |
| PropertyUnit  | unitID, nomorUnit\*  | unitID  | nomorUnit\*  |
| FollowUp  | followUpID  | followUpID  | \- |
| Booking  | bookingID  | bookingID  | \- |

