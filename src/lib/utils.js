import { getCategoryLabel, getPositionLabel, getStatusLabel } from '../config'

/**
 * ಚಿತ್ರಗಳನ್ನು ಚಿಕ್ಕ ಗಾತ್ರಕ್ಕೆ ಕುಗ್ಗಿಸುವ (compress) ಸಹಾಯಕ ಫಂಕ್ಷನ್.
 */
export function compressImage(file, maxWidth = 800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಚಿತ್ರ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ / Please select a valid image file.'))
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('ಚಿತ್ರವನ್ನು ಸಂಸ್ಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ / Failed to process image.'))
              return
            }
            const dataUrl = canvas.toDataURL('image/jpeg', quality)
            resolve({ blob, dataUrl })
          },
          'image/jpeg',
          quality
        )
      }
      img.onerror = () =>
        reject(new Error('ಚಿತ್ರವನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ / Could not read image.'))
      img.src = e.target.result
    }
    reader.onerror = () =>
      reject(new Error('ಫೈಲ್ ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ / Could not read file.'))
    reader.readAsDataURL(file)
  })
}

export function formatKannadaDateTime(isoString, lang = 'kn') {
  try {
    const d = new Date(isoString)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    let hours = d.getHours()
    const mins = String(d.getMinutes()).padStart(2, '0')
    const period =
      lang === 'en' ? (hours >= 12 ? 'PM' : 'AM') : hours >= 12 ? 'ಸಂಜೆ' : 'ಬೆಳಿಗ್ಗೆ'
    hours = hours % 12 || 12
    return lang === 'en'
      ? `${day}-${month}-${year} • ${hours}:${mins} ${period}`
      : `${day}-${month}-${year} • ${period} ${hours}:${mins}`
  } catch {
    return ''
  }
}

export function exportPlayersToCSV(players, lang = 'kn') {
  const headers =
    lang === 'en'
      ? [
          'Reg Code',
          'Full Name',
          'Mobile',
          'Age',
          'Village',
          'Category',
          'Position',
          'UTR Number',
          'Status',
          'Registered At',
        ]
      : [
          'ನೋಂದಣಿ ಸಂಖ್ಯೆ',
          'ಹೆಸರು',
          'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
          'ವಯಸ್ಸು',
          'ಊರು',
          'ವಿಭಾಗ',
          'ಆಟದ ಸ್ಥಾನ',
          'UTR ಸಂಖ್ಯೆ',
          'ಸ್ಥಿತಿ',
          'ನೋಂದಣಿ ದಿನಾಂಕ',
        ]

  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""')
    return `"${str}"`
  }

  const rows = players.map((p) =>
    [
      p.reg_code,
      p.full_name,
      p.phone,
      p.age,
      p.village,
      getCategoryLabel(p.category, lang),
      getPositionLabel(p.position, lang),
      p.utr_number,
      getStatusLabel(p.status, lang),
      formatKannadaDateTime(p.created_at, lang),
    ]
      .map(escapeCell)
      .join(',')
  )

  const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `khecharahuta-trophy-2027-players.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function downloadPlayerPassPNG(player, tournament, lang = 'kn') {
  const isEn = lang === 'en'
  const canvas = document.createElement('canvas')
  canvas.width = 900
  canvas.height = 1180
  const ctx = canvas.getContext('2d')

  const bg = ctx.createLinearGradient(0, 0, 900, 1180)
  bg.addColorStop(0, '#07153a')
  bg.addColorStop(0.5, '#0c235c')
  bg.addColorStop(1, '#040a1d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 900, 1180)

  const goldGrad = ctx.createLinearGradient(0, 0, 900, 0)
  goldGrad.addColorStop(0, '#b45309')
  goldGrad.addColorStop(0.5, '#fde047')
  goldGrad.addColorStop(1, '#b45309')
  ctx.fillStyle = goldGrad
  ctx.fillRect(0, 0, 900, 14)

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)'
  ctx.lineWidth = 4
  ctx.strokeRect(28, 36, 844, 1108)

  await document.fonts.ready

  ctx.textAlign = 'center'
  ctx.fillStyle = '#fde047'
  ctx.font = '700 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.organizerEn : tournament.organizer, 450, 108)

  ctx.fillStyle = '#cbd5e1'
  ctx.font = '500 22px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.subtitleEn : tournament.subtitle, 450, 148)

  ctx.fillStyle = '#facc15'
  ctx.font = '800 54px "Baloo Tamma 2", "Noto Sans Kannada", sans-serif'
  ctx.fillText(`${isEn ? tournament.titleEn : tournament.title} ${tournament.year}`, 450, 224)

  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)'
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(245, 252, 410, 54, 27)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef08a'
  ctx.font = '700 25px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn ? 'Official Player Registration Pass' : 'ಅಧಿಕೃತ ಆಟಗಾರರ ನೋಂದಣಿ ಪಾಸ್',
    450,
    288
  )

  const cx = 450
  const cy = 445
  const r = 108
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2)
  ctx.fillStyle = goldGrad
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = '#1e3a8a'
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2)

  if (player.photo_url) {
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image()
        im.crossOrigin = 'anonymous'
        im.onload = () => res(im)
        im.onerror = rej
        im.src = player.photo_url
      })
      const aspect = img.width / img.height
      let dw = r * 2
      let dh = r * 2
      if (aspect > 1) dw = dh * aspect
      else dh = dw / aspect
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh)
    } catch {
      ctx.fillStyle = '#facc15'
      ctx.font = '700 72px "Noto Sans Kannada", sans-serif'
      ctx.fillText((player.full_name || 'P').charAt(0), cx, cy + 26)
    }
  } else {
    ctx.fillStyle = '#facc15'
    ctx.font = '700 78px "Noto Sans Kannada", sans-serif'
    ctx.fillText((player.full_name || 'P').charAt(0), cx, cy + 28)
  }
  ctx.restore()

  ctx.fillStyle = '#facc15'
  ctx.beginPath()
  ctx.roundRect(330, 578, 240, 50, 14)
  ctx.fill()
  ctx.fillStyle = '#04102b'
  ctx.font = '800 30px system-ui, sans-serif'
  ctx.fillText(player.reg_code, 450, 614)

  ctx.fillStyle = '#ffffff'
  ctx.font = '800 44px "Noto Sans Kannada", sans-serif'
  ctx.fillText(player.full_name, 450, 688)

  ctx.fillStyle = '#93c5fd'
  ctx.font = '600 28px "Noto Sans Kannada", sans-serif'
  ctx.fillText(`${getPositionLabel(player.position, lang)}  •  ${player.village}`, 450, 734)

  const drawDetailRow = (label, value, y) => {
    ctx.fillStyle = 'rgba(15, 34, 82, 0.78)'
    ctx.beginPath()
    ctx.roundRect(80, y, 740, 62, 12)
    ctx.fill()
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.textAlign = 'left'
    ctx.fillStyle = '#94a3b8'
    ctx.font = '600 22px "Noto Sans Kannada", sans-serif'
    ctx.fillText(label, 110, y + 39)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#fef9c3'
    ctx.font = '700 24px "Noto Sans Kannada", sans-serif'
    ctx.fillText(String(value || '-'), 790, y + 39)
  }

  drawDetailRow(
    isEn ? 'Category' : 'ವಿಭಾಗ',
    getCategoryLabel(player.category, lang),
    772
  )
  drawDetailRow(
    isEn ? 'Age' : 'ವಯಸ್ಸು',
    isEn ? `${player.age} Years` : `${player.age} ವರ್ಷ`,
    848
  )
  drawDetailRow(
    isEn ? 'Bidding Date' : 'ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ',
    `${tournament.biddingDateText} (${isEn ? tournament.biddingTimeTextEn : tournament.biddingTimeText})`,
    924
  )
  drawDetailRow(
    isEn ? 'Match Date' : 'ಪಂದ್ಯಾಟದ ದಿನ',
    `${tournament.matchDateText} (${isEn ? tournament.matchTimeTextEn : tournament.matchTimeText})`,
    1000
  )

  ctx.textAlign = 'center'
  ctx.fillStyle = '#cbd5e1'
  ctx.font = '600 22px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    `${isEn ? 'Venue' : 'ಸ್ಥಳ'}: ${isEn ? tournament.venueFullEn : tournament.venueFull}`,
    450,
    1104
  )

  ctx.fillStyle = '#facc15'
  ctx.font = '700 22px "Noto Sans Kannada", sans-serif'
  ctx.fillText(`${isEn ? 'Contact' : 'ಸಂಪರ್ಕ'}: ${tournament.contactPhone}`, 450, 1134)

  const link = document.createElement('a')
  link.download = `${player.reg_code}-pass.png`
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * ಬಿಡ್ಡಿಂಗ್ ದಿನ (11-01-2027) ಪ್ರೊಜೆಕ್ಟರ್/ವಾಟ್ಸಾಪ್‌ಗಾಗಿ
 * ಆಟಗಾರರ ಆಕರ್ಷಕ Auction Card PNG ಡೌನ್‌ಲೋಡ್ (ಫೋನ್ & UTR ರಹಿತ).
 */
export async function downloadAuctionCardPNG(player, tournament, lang = 'kn') {
  const isEn = lang === 'en'
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')

  // Stadium night background
  const bg = ctx.createRadialGradient(540, 320, 80, 540, 675, 980)
  bg.addColorStop(0, '#173d94')
  bg.addColorStop(0.5, '#081a4a')
  bg.addColorStop(1, '#03081a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1080, 1350)

  // Gold metallic gradient
  const goldGrad = ctx.createLinearGradient(0, 0, 1080, 0)
  goldGrad.addColorStop(0, '#b45309')
  goldGrad.addColorStop(0.5, '#fef08a')
  goldGrad.addColorStop(1, '#b45309')

  // Outer broadcast border
  ctx.fillStyle = goldGrad
  ctx.fillRect(0, 0, 1080, 18)
  ctx.fillRect(0, 1332, 1080, 18)
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)'
  ctx.lineWidth = 4
  ctx.strokeRect(36, 44, 1008, 1262)

  await document.fonts.ready

  ctx.textAlign = 'center'
  ctx.fillStyle = '#fde68a'
  ctx.font = '700 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.organizerEn : tournament.organizer, 540, 114)

  ctx.fillStyle = '#facc15'
  ctx.font = '800 62px "Baloo Tamma 2", "Noto Sans Kannada", sans-serif'
  ctx.fillText(`${isEn ? tournament.titleEn : tournament.title} ${tournament.year}`, 540, 198)

  // Auction badge
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)'
  ctx.strokeStyle = '#facc15'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(310, 228, 460, 56, 28)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef08a'
  ctx.font = '800 26px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn ? 'PLAYER AUCTION CARD • 11-01-2027' : 'ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್ • 11-01-2027',
    540,
    265
  )

  // Large square-rounded portrait photo
  const px = 310
  const py = 330
  const ps = 460
  ctx.save()
  ctx.fillStyle = goldGrad
  ctx.beginPath()
  ctx.roundRect(px - 8, py - 8, ps + 16, ps + 16, 42)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(px, py, ps, ps, 36)
  ctx.clip()
  ctx.fillStyle = '#0f255e'
  ctx.fillRect(px, py, ps, ps)

  if (player.photo_url) {
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image()
        im.crossOrigin = 'anonymous'
        im.onload = () => res(im)
        im.onerror = rej
        im.src = player.photo_url
      })
      const aspect = img.width / img.height
      let dw = ps
      let dh = ps
      if (aspect > 1) dw = dh * aspect
      else dh = dw / aspect
      ctx.drawImage(img, px + (ps - dw) / 2, py + (ps - dh) / 2, dw, dh)
    } catch {
      ctx.fillStyle = '#facc15'
      ctx.font = '800 180px "Noto Sans Kannada", sans-serif'
      ctx.fillText((player.full_name || 'P').charAt(0), 540, py + 290)
    }
  } else {
    ctx.fillStyle = '#facc15'
    ctx.font = '800 180px "Noto Sans Kannada", sans-serif'
    ctx.fillText((player.full_name || 'P').charAt(0), 540, py + 290)
  }
  ctx.restore()

  // Reg code pill overlapping bottom edge of photo
  ctx.fillStyle = '#facc15'
  ctx.beginPath()
  ctx.roundRect(380, py + ps - 32, 320, 68, 20)
  ctx.fill()
  ctx.fillStyle = '#04102b'
  ctx.font = '900 38px system-ui, sans-serif'
  ctx.fillText(player.reg_code, 540, py + ps + 16)

  // Playing position pill
  const posText = getPositionLabel(player.position, lang)
  ctx.fillStyle = '#1d4ed8'
  ctx.beginPath()
  ctx.roundRect(310, 868, 460, 64, 32)
  ctx.fill()
  ctx.strokeStyle = '#60a5fa'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(posText, 540, 911)

  // Big bold Player Name
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 72px "Baloo Tamma 2", "Noto Sans Kannada", sans-serif'
  ctx.fillText(player.full_name, 540, 1022)

  // Village & Age
  ctx.fillStyle = '#93c5fd'
  ctx.font = '700 36px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    `${player.village}   •   ${isEn ? `Age: ${player.age}` : `ವಯಸ್ಸು: ${player.age}`}`,
    540,
    1088
  )

  // Category box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(140, 1132, 800, 74, 20)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef08a'
  ctx.font = '700 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(getCategoryLabel(player.category, lang), 540, 1180)

  // Footer venue
  ctx.fillStyle = '#cbd5e1'
  ctx.font = '600 24px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    `${isEn ? tournament.venueFullEn : tournament.venueFull}  •  ${tournament.matchDateText}`,
    540,
    1264
  )

  const link = document.createElement('a')
  link.download = `${player.reg_code}-auction-card.png`
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
