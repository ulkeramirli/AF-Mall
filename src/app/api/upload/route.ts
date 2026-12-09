import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { getErrorMessage } from '@/lib/helpers'

export const dynamic = 'force-dynamic'

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Fayl tapılmadı' }, { status: 400 })
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Faylın ölçüsü 15MB-dan çox olmamalıdır' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    await fs.mkdir(uploadsDir, { recursive: true })

    const ext = path.extname(file.name) || '.jpg'
    const baseName = path
      .basename(file.name, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40)
    const fileName = `${Date.now()}-${baseName || 'image'}${ext}`

    await fs.writeFile(path.join(uploadsDir, fileName), buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/${fileName}`,
      fileName,
    })
  } catch (err) {
    console.error('File upload error:', err)
    return NextResponse.json(
      { error: getErrorMessage(err, 'Fayl yüklənərkən xəta baş verdi') },
      { status: 500 }
    )
  }
}
