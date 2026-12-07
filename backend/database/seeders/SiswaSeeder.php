<?php

namespace Database\Seeders;

use App\Models\Siswa;
use Illuminate\Database\Seeder;

class SiswaSeeder extends Seeder
{
    public function run(): void
    {
        Siswa::insert([
            ['nama' => 'Rina', 'kelas' => 'XI RPL', 'tanggal_lahir' => '2009-05-14', 'created_at' => now(), 'updated_at' => now()],
            ['nama' => 'Dimas', 'kelas' => 'XI TKJ', 'tanggal_lahir' => '2008-11-20', 'created_at' => now(), 'updated_at' => now()],
            ['nama' => 'Sari', 'kelas' => 'X RPL', 'tanggal_lahir' => '2010-02-08', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}