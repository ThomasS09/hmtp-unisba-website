import { useState, useEffect, useCallback } from 'react'
import { getContact, updateContact, pesanError } from '../../../services/api'
import TableSkeleton from '../../../components/admin/TableSkeleton'
import TombolSimpan from '../../../components/admin/TombolSimpan'
import type { Contact } from '../../../types'

interface Props {
  showToast: (msg: string, jenis?: 'ok' | 'error') => void
}

const FIELDS: { key: keyof Contact; label: string; placeholder: string; type?: string; rows?: number }[] = [
  { key: 'email', label: 'Email Resmi', placeholder: 'hmtp.adhikarakarsa@gmail.com', type: 'email' },
  { key: 'website', label: 'Website', placeholder: 'https://hmtpunisba.com' },
  { key: 'whatsapp', label: 'Nomor WhatsApp Humas', placeholder: '+62 812-1414-1983' },
  { key: 'google_form', label: 'Tautan Google Form Aspirasi', placeholder: 'https://forms.gle/xxxxxxxx' },
  { key: 'address', label: 'Alamat Sekretariat', placeholder: 'Sekretariat HMTP UNISBA, Gedung Student Center UNISBA, Jl. Tamansari No. 1, Bandung.', rows: 3 },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/hmtpunisba' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@hmtpunisba' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@hmtpunisba' },
]

export default function ContactsTab({ showToast }: Props) {
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    website: '',
    whatsapp: '',
    google_form: '',
    address: '',
    instagram: '',
    tiktok: '',
    youtube: '',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getContact()
      if (data) {
        setFormData({
          email: data.email || '',
          website: data.website || '',
          whatsapp: data.whatsapp || '',
          google_form: data.google_form || '',
          address: data.address || '',
          instagram: data.instagram || '',
          tiktok: data.tiktok || '',
          youtube: data.youtube || '',
        })
      }
    } catch (e) {
      console.error(e)
      showToast(pesanError(e, 'Gagal memuat kontak organisasi'), 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await updateContact(formData)
      showToast('Informasi kontak & medsos berhasil disimpan')
      loadData()
    } catch (e) {
      console.error(e)
      showToast(pesanError(e, 'Gagal menyimpan kontak'), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold font-poppins text-white">Kelola Kontak & Media Sosial</h2>
        <p className="text-xs text-gray-400 mt-1">
          Informasi yang tampil di footer halaman publik serta saluran komunikasi resmi HMTP UNISBA.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={3} />
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl border border-white/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.rows ? 'sm:col-span-2 space-y-1.5' : 'space-y-1.5'}>
                <label className="text-xs font-semibold uppercase text-gray-300" htmlFor={`kontak-${f.key}`}>{f.label}</label>
                {f.rows ? (
                  <textarea
                    id={`kontak-${f.key}`}
                    rows={f.rows}
                    value={formData[f.key as keyof typeof formData]}
                    onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-xs sm:text-sm focus:border-primary/50 focus:outline-none resize-none"
                  />
                ) : (
                  <input
                    id={`kontak-${f.key}`}
                    type={f.type || 'text'}
                    required={f.key === 'email'}
                    value={formData[f.key as keyof typeof formData]}
                    onChange={(e) => setFormData({ ...formData, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-xs sm:text-sm focus:border-primary/50 focus:outline-none"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-3">
            <TombolSimpan submitting={submitting} />
          </div>
        </form>
      )}
    </div>
  )
}
