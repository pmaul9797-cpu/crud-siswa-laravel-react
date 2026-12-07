<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Siswa;
use Illuminate\Http\Request;

class SiswaController extends Controller
{
    public function index()
    {
        return response()->json(Siswa::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => 'required|max:50',
            'kelas' => 'required|max:10',
            'tanggal_lahir' => 'required|date|before_or_equal:today',
        ]);

        $siswa = Siswa::create($data);
        return response()->json($siswa, 201);
    }

    public function show(Siswa $siswa)
    {
        return response()->json($siswa);
    }

    public function update(Request $request, Siswa $siswa)
    {
        $data = $request->validate([
            'nama' => 'required|max:50',
            'kelas' => 'required|max:10',
            'tanggal_lahir' => 'required|date|before_or_equal:today',
        ]);

        $siswa->update($data);
        return response()->json($siswa);
    }

    public function destroy(Siswa $siswa)
    {
        $siswa->delete();
        return response()->noContent();
    }
}