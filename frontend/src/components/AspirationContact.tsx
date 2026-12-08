import { useState, type FormEvent } from 'react'
import { submitAspiration, pesanError } from '../services/api'
import { useSiteData } from '../hooks/useSiteData'
import type { AspirationInput, Contact } from '../types'

// Static data defined outside component — avoids re-declaration on every render
const initialFormData: AspirationInput = {
  name: '',
  nim: '',
  category: 'Saran',
  message: '',
  is_anonymous: false,
}

interface SocialChannel {
  name: string
  handle: string
  url: string
  icon: string
  color: string
}

// Kategori harus sama dengan aturan backend (AspirationController::store),
// kalau tidak pengunjung bisa memilih opsi yang ditolak 422.
const KATEGORI = [
  { value: 'Saran', label: 'Saran Pembangunan' },
  { value: 'Kritik', label: 'Kritik Kinerja' },
  { value: 'Akademik', label: 'Aspirasi Kurikulum & Dosen' },
  { value: 'Kegiatan', label: 'Usulan Program / Event' },
  { value: 'Fasilitas', label: 'Sarana & Prasarana' },
  { value: 'Organisasi', label: 'Organisasi & Kepengurusan' },
  { value: 'Lainnya', label: 'Lainnya' },
]

// Nomor WhatsApp & tautan Google Form sekarang dari tab Kontak; nilai di sini
// hanya cadangan kalau pengurus belum mengisinya.
const WA_CADANGAN = { handle: '+62 812-1414-1983', url: 'https://wa.me/6281214141983' }

// "wa.me" hanya menerima angka: +62 812-1414-1983 → 6281214141983.
const tautanWa = (nomor: string) => `https://wa.me/${nomor.replace(/\D/g, '').replace(/^0/, '62')}`

const akunMedsos = (contact: Contact | null | undefined): SocialChannel[] => {
  const url = (nilai: string, dasar: string) =>
    nilai.startsWith('http') ? nilai : `${dasar}${nilai.replace(/^@/, '')}`
  const nama = (nilai: string) => (nilai.startsWith('@') ? nilai : `@${nilai.replace(/^@/, '')}`)

  const daftar: SocialChannel[] = []

  if (contact?.instagram) {
    daftar.push({
      name: 'Instagram',
      handle: nama(contact.instagram),
      url: url(contact.instagram, 'https://instagram.com/'),
      icon: '📸',
      color: 'hover:border-pink-500/40 hover:shadow-[0_0_30px_rgba(236,72,153,0.15)] hover:text-pink-400',
    })
  }

  if (contact?.tiktok) {
    daftar.push({
      name: 'TikTok',
      handle: nama(contact.tiktok),
      url: url(contact.tiktok, 'https://tiktok.com/@'),
      icon: '🎵',
      color: 'hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] hover:text-cyan-400',
    })
  }

  if (contact?.youtube) {
    daftar.push({
      name: 'YouTube',
      handle: contact.youtube.replace(/^@/, ''),
      url: url(contact.youtube, 'https://youtube.com/@'),
      icon: '▶️',
      color: 'hover:border-red-500/40 hover:shadow-[0_0_30px_rgba(239,68,68,0.15)] hover:text-red-400',
    })
  }

  if (contact?.email) {
    daftar.push({
      name: 'Gmail',
      handle: contact.email,
      url: `mailto:${contact.email}`,
      icon: '✉️',
      color: 'hover:border-red-500/40 hover:shadow-[0_0_30px_rgba(239,68,68,0.15)] hover:text-red-400',
    })
  }

  daftar.push({
    name: 'WhatsApp Humas',
    handle: contact?.whatsapp || WA_CADANGAN.handle,
    url: contact?.whatsapp ? tautanWa(contact.whatsapp) : WA_CADANGAN.url,
    icon: '📞',
    color: 'hover:border-emerald-500/40 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] hover:text-emerald-400',
  })

  return daftar
}

export default function AspirationContact() {
  const { data } = useSiteData()
  const socialChannels = akunMedsos(data?.contact)
  const [formData, setFormData] = useState<AspirationInput>(initialFormData)
  // Honeypot: kolom tersembunyi; hanya bot yang mengisinya (ditolak backend).
  const [jebakan, setJebakan] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMessage('')
    
    try {
      await submitAspiration({ ...formData, website_url: jebakan })
      setSubmitted(true)
      setFormData(initialFormData)
      setJebakan('')
      setTimeout(() => {
        setSubmitted(false)
      }, 5000)
    } catch (err: unknown) {
      setErrorMessage(pesanError(err, 'Gagal mengirim aspirasi ke server. Silakan coba lagi.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="aspirasi" className="py-24 bg-black text-white relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-4">
            <span className="font-inter text-xs text-primary font-bold tracking-wider uppercase">Layanan & Kontak</span>
          </div>
          <h2 className="font-poppins font-black text-4xl md:text-5xl text-white">
            Suara Aspirasi <span className="text-primary text-glow">Mahasiswa</span>
          </h2>
          <p className="font-inter text-sm text-gray-400 mt-4 leading-relaxed">
            Sampaikan kritik, saran, masukan, dan aspirasi Anda demi peningkatan kualitas kinerja organisasi, fasilitas mahasiswa, serta kegiatan akademik.
          </p>
        </div>

        {/* Form and Social Channels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">

          {/* Left Column: Aspiration Form */}
          <div className="lg:col-span-7 glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="font-poppins font-bold text-xl text-white mb-2">Formulir Kotak Aspirasi</h3>
              <p className="font-inter text-xs text-gray-500 mb-8">Setiap aspirasi akan diproses secara rahasia dan profesional oleh humas kabinet.</p>

              {submitted ? (
                <div className="bg-primary/10 border border-primary/20 text-primary p-6 rounded-2xl text-center font-inter text-sm mb-6 animate-fade-in">
                  <span className="text-2xl block mb-2">🎉</span>
                  <span className="font-semibold block mb-1">Aspirasi Berhasil Terkirim!</span>
                  Terima kasih atas kontribusi aktif Anda dalam membangun HMTP yang lebih baik.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Jebakan bot: disembunyikan dari pembaca layar & keyboard. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                    <label htmlFor="aspirasi-website">Website</label>
                    <input
                      type="text"
                      id="aspirasi-website"
                      name="website_url"
                      tabIndex={-1}
                      autoComplete="off"
                      value={jebakan}
                      onChange={(e) => setJebakan(e.target.value)}
                    />
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/10">
                    <input
                      type="checkbox"
                      id="anonim"
                      checked={!!formData.is_anonymous}
                      onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-primary cursor-pointer"
                    />
                    <label htmlFor="anonim" className="font-inter text-xs text-gray-400 leading-relaxed cursor-pointer">
                      <span className="font-semibold text-gray-300 block mb-0.5">Kirim sebagai anonim</span>
                      Identitas Anda tidak akan ditampilkan dan tidak diminta oleh pengurus.
                    </label>
                  </div>

                  {!formData.is_anonymous && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label htmlFor="aspirasi-nama" className="font-inter text-xs text-gray-400 font-semibold uppercase tracking-wider pl-1">Nama Lengkap</label>
                        <input
                          type="text"
                          id="aspirasi-nama"
                          required
                          placeholder="Nama Anda"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 rounded-xl font-inter text-xs sm:text-sm text-white outline-none transition-all duration-300"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor="aspirasi-nim" className="font-inter text-xs text-gray-400 font-semibold uppercase tracking-wider pl-1">NIM Mahasiswa</label>
                        <input
                          type="text"
                          id="aspirasi-nim"
                          required
                          placeholder="100703..."
                          value={formData.nim || ''}
                          onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
                          className="w-full px-4 py-3 bg-white/5 border border-white/10 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 rounded-xl font-inter text-xs sm:text-sm text-white outline-none transition-all duration-300"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="aspirasi-kategori" className="font-inter text-xs text-gray-400 font-semibold uppercase tracking-wider pl-1">Kategori Aspirasi</label>
                    <select
                      id="aspirasi-kategori"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 rounded-xl font-inter text-xs sm:text-sm text-gray-300 outline-none transition-all duration-300 [&>option]:bg-black [&>option]:text-white cursor-pointer"
                    >
                      {KATEGORI.map((k) => (
                        <option key={k.value} value={k.value}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="aspirasi-isi" className="font-inter text-xs text-gray-400 font-semibold uppercase tracking-wider pl-1">Isi Aspirasi & Kritik</label>
                    <textarea
                      id="aspirasi-isi"
                      required
                      rows={5}
                      placeholder="Tuliskan aspirasi Anda di sini secara rinci..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 focus:border-primary/40 focus:ring-1 focus:ring-primary/25 rounded-xl font-inter text-xs sm:text-sm text-white outline-none transition-all duration-300 resize-none"
                    ></textarea>
                  </div>

                  {errorMessage && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl font-inter text-xs text-center">
                      ⚠️ {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 bg-primary hover:bg-dark-gold text-black font-poppins font-bold rounded-xl shadow-lg shadow-primary/10 hover:shadow-primary/25 transition-all duration-300 text-center text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                        Mengirim Aspirasi...
                      </>
                    ) : (
                      'Kirim Aspirasi'
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Google Form Section */}
            <div className="mt-10 pt-8 border-t border-white/10 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 bg-primary/5 p-6 rounded-2xl border border-primary/10">
              <div>
                <h4 className="font-poppins font-bold text-sm text-primary">Google Form Resmi</h4>
                <p className="font-inter text-xs text-gray-400 mt-1 max-w-sm">Anda juga dapat mengirimkan aspirasi melalui form Google Docs terstruktur kami.</p>
              </div>
              <a
                href={data?.contact?.google_form || 'https://docs.google.com/forms'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-white/5 border border-white/10 hover:border-primary hover:bg-primary/10 text-white hover:text-primary font-inter text-xs font-bold rounded-lg transition-all duration-300 text-center whitespace-nowrap cursor-pointer"
              >
                Isi Google Form ↗
              </a>
            </div>
          </div>

          {/* Right Column: Social Channels */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="glass-panel p-8 rounded-3xl border border-white/10 h-full flex flex-col justify-center">
              <h3 className="font-poppins font-bold text-xl text-white mb-2">Saluran Komunikasi Resmi</h3>
              <p className="font-inter text-xs text-gray-500 mb-8 leading-relaxed">Berikut adalah akun media sosial resmi dan saluran informasi cepat untuk berkoordinasi secara responsif dengan Humas HMTP UNISBA.</p>

              <div className="flex flex-col gap-4">
                {socialChannels.map((chan, idx) => (
                  <a
                    key={idx}
                    href={chan.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-between p-4.5 rounded-2xl bg-white/[0.02] border border-white/5 transition-all duration-300 group ${chan.color}`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-2xl filter drop-shadow group-hover:scale-110 transition-transform">{chan.icon}</span>
                      <div>
                        <h4 className="font-poppins font-bold text-sm text-white group-hover:text-inherit">{chan.name}</h4>
                        <span className="font-inter text-xs text-gray-500 group-hover:text-inherit/80">{chan.handle}</span>
                      </div>
                    </div>
                    <span className="text-sm font-semibold tracking-wider transition-transform duration-300 translate-x-0 group-hover:translate-x-1.5">
                      Hubungi ➔
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
