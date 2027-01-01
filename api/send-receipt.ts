import type { VercelRequest, VercelResponse } from '@vercel/node';
import fs from 'node:fs';
import path from 'node:path';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { Resend } from 'resend';

interface ReceiptItem {
  qty: number;
  nama: string;
  harga: string;
  jumlah: string;
}

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { toEmail, notaNo, tanggal, kepada, items, total } = req.body as {
      toEmail?: string;
      notaNo?: string;
      tanggal?: string;
      kepada?: string;
      items?: ReceiptItem[];
      total?: string;
    };

    if (!toEmail || !notaNo || !kepada || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Payload nota tidak lengkap' });
    }

    const templatePath = path.join(process.cwd(), 'templates', 'nota-danus-resmi.docx');
    const content = fs.readFileSync(templatePath, 'binary');
    const zip = new PizZip(content);

    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    });

    doc.render({
      nota_no: notaNo,
      tanggal: tanggal ?? '',
      kepada,
      items,
      total: total ?? '',
    });

    const buffer = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    });

    const fromAddress = process.env.RESEND_FROM ?? 'WAPEALA <onboarding@resend.dev>';

    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      subject: `Nota Danus Resmi WAPEALA - ${notaNo}`,
      text: `Halo ${kepada},\n\nTerlampir Nota Danus Resmi (${notaNo}) untuk pesanan WAPEALA kamu.\nTotal: ${total}\n\nHormat kami,\nDANUS PH 2026 - WAPEALA UNDIP`,
      attachments: [
        {
          filename: `NOTA-DANUS-${notaNo}.docx`,
          content: buffer.toString('base64'),
        },
      ],
    });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    return res.status(200).json({ ok: true, id: data?.id });
  } catch (err) {
    console.error('Gagal generate/kirim docx:', err);
    return res.status(500).json({ error: 'Gagal memproses nota .docx' });
  }
}