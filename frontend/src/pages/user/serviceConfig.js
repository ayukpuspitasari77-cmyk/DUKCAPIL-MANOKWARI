
export const serviceConfigs = {
    1: {
        title: "Pembuatan KTP-el",
        description: "Formulir permohonan pembuatan KTP elektronik.",

        fields: [
            {
                name: "nama",
                label: "Nama Lengkap",
                type: "text",
                required: true
            },
            {
                name: "nik",
                label: "NIK",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "tempat_lahir",
                label: "Tempat Lahir",
                type: "text",
                required: true
            },
            {
                name: "tanggal_lahir",
                label: "Tanggal Lahir",
                type: "date",
                required: true
            },
            {
                name: "jenis_kelamin",
                label: "Jenis Kelamin",
                type: "select",
                options: ["Laki-laki", "Perempuan"],
                required: true
            },
            {
                name: "alamat",
                label: "Alamat Lengkap",
                type: "textarea",
                required: true
            },
            {
                name: "agama",
                label: "Agama",
                type: "select",
                options: [
                    "Islam",
                    "Kristen",
                    "Katolik",
                    "Hindu",
                    "Buddha",
                    "Konghucu",
                    "Lainnya"
                ],
                required: true
            },
            {
                name: "status_perkawinan",
                label: "Status Perkawinan",
                type: "select",
                options: [
                    "Belum Kawin",
                    "Kawin",
                    "Cerai Hidup",
                    "Cerai Mati"
                ],
                required: true
            }
        ],

        documents: [
            "Kartu Keluarga",
            "Surat pengantar atau dokumen pendukung sesuai ketentuan daerah"
        ]
    },

    
2: {
    title: "Kartu Keluarga",
    description: "Formulir permohonan penerbitan atau perubahan KK.",

    fields: [
        {
            name: "nama_kepala_keluarga",
            label: "Nama Kepala Keluarga",
            type: "text",
            required: true
        },
        {
            name: "nik_kepala_keluarga",
            label: "NIK Kepala Keluarga",
            type: "text",
            maxLength: 16,
            required: true
        },
        {
            name: "nomor_kk",
            label: "Nomor KK (jika sudah ada)",
            type: "text",
            required: false
        },
        {
            name: "alamat",
            label: "Alamat",
            type: "textarea",
            required: true
        },
        {
            name: "jenis_permohonan",
            label: "Jenis Permohonan",
            type: "select",
            options: [
                "Pembuatan KK Baru",
                "Perubahan Data KK",
                "Penambahan Anggota Keluarga",
                "Pengurangan Anggota Keluarga"
            ],
            required: true
        }
    ],

    // Kolom tambahan yang muncul sesuai jenis permohonan
    conditionalFields: {
        "Pembuatan KK Baru": [
            {
                name: "nama_anggota",
                label: "Nama Anggota Keluarga",
                type: "text",
                required: true
            },
            {
                name: "nik_anggota",
                label: "NIK Anggota Keluarga",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "hubungan_keluarga",
                label: "Hubungan dalam Keluarga",
                type: "select",
                options: [
                    "Kepala Keluarga",
                    "Istri",
                    "Suami",
                    "Anak",
                    "Orang Tua",
                    "Famili Lain"
                ],
                required: true
            }
        ],

        "Penambahan Anggota Keluarga": [
            {
                name: "nama_anggota",
                label: "Nama Anggota yang Ditambahkan",
                type: "text",
                required: true
            },
            {
                name: "nik_anggota",
                label: "NIK Anggota yang Ditambahkan",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "tempat_lahir_anggota",
                label: "Tempat Lahir",
                type: "text",
                required: true
            },
            {
                name: "tanggal_lahir_anggota",
                label: "Tanggal Lahir",
                type: "date",
                required: true
            },
            {
                name: "jenis_kelamin_anggota",
                label: "Jenis Kelamin",
                type: "select",
                options: ["Laki-laki", "Perempuan"],
                required: true
            },
            {
                name: "hubungan_keluarga",
                label: "Hubungan dalam Keluarga",
                type: "select",
                options: [
                    "Istri",
                    "Suami",
                    "Anak",
                    "Orang Tua",
                    "Famili Lain"
                ],
                required: true
            },
            {
                name: "alasan_penambahan",
                label: "Alasan Penambahan Anggota",
                type: "textarea",
                required: true
            }
        ],

        "Perubahan Data KK": [
            {
                name: "nama_anggota",
                label: "Nama Anggota yang Datanya Diubah",
                type: "text",
                required: true
            },
            {
                name: "nik_anggota",
                label: "NIK Anggota",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "data_diubah",
                label: "Data yang Ingin Diubah",
                type: "select",
                options: [
                    "Nama",
                    "Tempat Lahir",
                    "Tanggal Lahir",
                    "Jenis Kelamin",
                    "Pendidikan",
                    "Pekerjaan",
                    "Status Perkawinan",
                    "Agama",
                    "Alamat",
                    "Lainnya"
                ],
                required: true
            },
            {
                name: "data_lama",
                label: "Data Lama",
                type: "text",
                required: true
            },
            {
                name: "data_baru",
                label: "Data Baru",
                type: "text",
                required: true
            },
            {
                name: "alasan_perubahan",
                label: "Alasan Perubahan",
                type: "textarea",
                required: true
            }
        ],

        "Pengurangan Anggota Keluarga": [
            {
                name: "nama_anggota",
                label: "Nama Anggota yang Dikeluarkan",
                type: "text",
                required: true
            },
            {
                name: "nik_anggota",
                label: "NIK Anggota yang Dikeluarkan",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "hubungan_keluarga",
                label: "Hubungan dalam Keluarga",
                type: "select",
                options: [
                    "Istri",
                    "Suami",
                    "Anak",
                    "Orang Tua",
                    "Famili Lain"
                ],
                required: true
            },
            {
                name: "alasan_pengurangan",
                label: "Alasan Pengurangan Anggota",
                type: "select",
                options: [
                    "Meninggal Dunia",
                    "Pindah Keluar",
                    "Perubahan Susunan Keluarga",
                    "Lainnya"
                ],
                required: true
            },
            {
                name: "keterangan_pengurangan",
                label: "Keterangan Tambahan",
                type: "textarea",
                required: false
            }
        ]
    },

    documents: [
        "Kartu Keluarga lama (jika tersedia)",
        "Dokumen pendukung sesuai jenis perubahan"
    ],

    // Persyaratan tambahan sesuai jenis permohonan
    conditionalDocuments: {
        "Pembuatan KK Baru": [
            "Dokumen identitas anggota keluarga",
            "Dokumen pendukung pembentukan KK sesuai kondisi pemohon"
        ],
        "Penambahan Anggota Keluarga": [
            "Surat keterangan kelahiran atau surat pindah datang sesuai alasan penambahan",
            "Dokumen identitas anggota keluarga"
        ],
        "Perubahan Data KK": [
            "Dokumen resmi yang membuktikan perubahan data"
        ],
        "Pengurangan Anggota Keluarga": [
            "Surat keterangan kematian atau surat pindah sesuai alasan pengurangan"
        ]
    }
},

    3: {
        title: "Akta Kelahiran",
        description: "Formulir permohonan penerbitan akta kelahiran.",

        fields: [
            {
                name: "nama_anak",
                label: "Nama Anak",
                type: "text",
                required: true
            },
            {
                name: "tempat_lahir",
                label: "Tempat Lahir",
                type: "text",
                required: true
            },
            {
                name: "tanggal_lahir",
                label: "Tanggal Lahir",
                type: "date",
                required: true
            },
            {
                name: "jenis_kelamin",
                label: "Jenis Kelamin",
                type: "select",
                options: ["Laki-laki", "Perempuan"],
                required: true
            },
            {
                name: "nama_ayah",
                label: "Nama Ayah",
                type: "text",
                required: true
            },
            {
                name: "nama_ibu",
                label: "Nama Ibu",
                type: "text",
                required: true
            }
        ],

        documents: [
            "Surat keterangan kelahiran",
            "Kartu Keluarga",
            "KTP orang tua",
            "Dokumen pendukung lainnya sesuai ketentuan"
        ]
    },

    4: {
        title: "Akta Kematian",
        description: "Formulir permohonan penerbitan akta kematian.",

        fields: [
            {
                name: "nama_almarhum",
                label: "Nama Orang yang Meninggal",
                type: "text",
                required: true
            },
            {
                name: "nik",
                label: "NIK",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "tanggal_lahir",
                label: "Tanggal Lahir",
                type: "date",
                required: true
            },
            {
                name: "tanggal_kematian",
                label: "Tanggal Kematian",
                type: "date",
                required: true
            },
            {
                name: "tempat_kematian",
                label: "Tempat Kematian",
                type: "text",
                required: true
            },
            {
                name: "nama_pelapor",
                label: "Nama Pelapor",
                type: "text",
                required: true
            },
            {
                name: "hubungan_pelapor",
                label: "Hubungan dengan Almarhum",
                type: "text",
                required: true
            }
        ],

        documents: [
            "Kartu Keluarga",
            "KTP almarhum",
            "Surat keterangan kematian",
            "KTP pelapor"
        ]
    },

    5: {
        title: "Kartu Identitas Anak",
        description: "Formulir permohonan pembuatan KIA.",

        fields: [
            {
                name: "nama_anak",
                label: "Nama Anak",
                type: "text",
                required: true
            },
            {
                name: "nik",
                label: "NIK Anak",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "tempat_lahir",
                label: "Tempat Lahir",
                type: "text",
                required: true
            },
            {
                name: "tanggal_lahir",
                label: "Tanggal Lahir",
                type: "date",
                required: true
            },
            {
                name: "jenis_kelamin",
                label: "Jenis Kelamin",
                type: "select",
                options: ["Laki-laki", "Perempuan"],
                required: true
            },
            {
                name: "nama_ayah",
                label: "Nama Ayah",
                type: "text",
                required: true
            },
            {
                name: "nama_ibu",
                label: "Nama Ibu",
                type: "text",
                required: true
            }
        ],

        documents: [
            "Kartu Keluarga",
            "Akta Kelahiran",
            "Pasfoto anak sesuai ketentuan usia dan daerah"
        ]
    },

    6: {
        title: "Surat Pindah/Datang",
        description: "Formulir permohonan perpindahan atau kedatangan penduduk.",

        fields: [
            {
                name: "nama",
                label: "Nama Lengkap",
                type: "text",
                required: true
            },
            {
                name: "nik",
                label: "NIK",
                type: "text",
                maxLength: 16,
                required: true
            },
            {
                name: "jenis_permohonan",
                label: "Jenis Permohonan",
                type: "select",
                options: ["Pindah", "Datang"],
                required: true
            },
            {
                name: "alamat_asal",
                label: "Alamat Asal",
                type: "textarea",
                required: true
            },
            {
                name: "alamat_tujuan",
                label: "Alamat Tujuan",
                type: "textarea",
                required: true
            },
            {
                name: "alasan_pindah",
                label: "Alasan Perpindahan",
                type: "textarea",
                required: true
            }
        ],

        documents: [
            "Kartu Keluarga",
            "KTP",
            "Dokumen pendukung sesuai jenis perpindahan"
        ]
    }
};
