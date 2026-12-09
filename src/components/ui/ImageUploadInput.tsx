'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Upload, X, Link as LinkIcon, Loader2 } from 'lucide-react'
import { getErrorMessage } from '@/lib/helpers'

interface ImageUploadInputProps {
  label: string
  name: string
  defaultValue?: string
  placeholder?: string
  recommendedSize?: string
  aspectRatio?: 'square' | 'cover'
}

export function ImageUploadInput({
  label,
  name,
  defaultValue = '',
  placeholder = 'https://...',
  recommendedSize,
  aspectRatio = 'cover',
}: ImageUploadInputProps) {
  const [value, setValue] = useState(defaultValue)
  const [isUploading, setIsUploading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Yüklənmə uğursuz oldu')
      }

      setValue(data.url)
    } catch (err) {
      setError(getErrorMessage(err, 'Xəta baş verdi'))
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleClear = () => {
    setValue('')
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
          {label}
        </label>
        {recommendedSize && (
          <span className="text-[10px] text-slate-400 font-medium">{recommendedSize}</span>
        )}
      </div>

      <input type="hidden" name={name} value={value} />

      <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50/70 space-y-3">
        {value ? (
          <div className="relative group rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center p-2">
            <div
              className={`relative w-full ${aspectRatio === 'square' ? 'h-32 max-w-32' : 'h-36'} mx-auto overflow-hidden rounded-lg`}
            >
              <Image
                src={value}
                alt={label}
                fill
                className={aspectRatio === 'square' ? 'object-contain p-2 bg-white' : 'object-cover'}
                unoptimized
              />
            </div>

            <div className="absolute top-2 right-2 flex gap-1.5">
              <button
                type="button"
                onClick={handleClear}
                title="Şəkli sil"
                className="p-1.5 bg-black/60 hover:bg-rose-600 text-white rounded-lg shadow-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] px-2.5 py-1 rounded-md truncate font-mono">
              {value}
            </div>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-red-400 hover:bg-red-50/30 rounded-xl p-5 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-red-100 text-slate-400 group-hover:text-red-600 flex items-center justify-center transition-colors">
              {isUploading ? (
                <Loader2 className="w-5 h-5 animate-spin text-red-600" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700 group-hover:text-red-600 transition-colors">
                {isUploading ? 'Şəkil yüklənir...' : 'Kompüterdən şəkil seç və ya bura at'}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                PNG, JPG, WEBP və ya SVG (maks. 15MB)
              </p>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {error && <p className="text-xs text-rose-600 font-semibold px-1">{error}</p>}

        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="text-red-600 hover:text-red-700 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {value ? 'Şəkli dəyişdir' : 'Fayl seç'}
          </button>

          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="text-slate-500 hover:text-slate-700 font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            {showUrlInput ? 'URL-i gizlə' : 'və ya URL daxil et'}
          </button>
        </div>

        {showUrlInput && (
          <div className="pt-2 animate-in fade-in duration-150">
            <input
              type="text"
              placeholder={placeholder}
              value={value}
              onChange={e => setValue(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-red-500 transition-all font-mono"
            />
          </div>
        )}
      </div>
    </div>
  )
}
