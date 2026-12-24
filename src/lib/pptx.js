import { getCategoryLabel, getPositionLabel } from '../config'

/**
 * HTML5 Canvas ಮೂಲಕ 1920x1080 (16:9) PowerPoint ಶೀರ್ಷಿಕೆ ಸ್ಲೈಡ್ ರಚಿಸುತ್ತದೆ.
 * ಇದರಿಂದ ಕನ್ನಡ ಅಕ್ಷರಗಳು/ಒತ್ತಕ್ಷರಗಳು ಯಾವುದೇ ಕಂಪ್ಯೂಟರ್ ಅಥವಾ ಪ್ರೊಜೆಕ್ಟರ್‌ನಲ್ಲಿ
 * ಶೇ.100 ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣುತ್ತವೆ!
 */
async function renderTitleSlideDataUrl(tournament, totalApproved, lang) {
  const isEn = lang === 'en'
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1080
  const ctx = canvas.getContext('2d')

  // Stadium floodlight radial gradient background
  const bg = ctx.createRadialGradient(960, 260, 120, 960, 540, 1300)
  bg.addColorStop(0, '#1e429f')
  bg.addColorStop(0.45, '#0a1f58')
  bg.addColorStop(1, '#03081a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1920, 1080)

  // Left & right angled floodlight glows
  ctx.save()
  ctx.fillStyle = 'rgba(147, 197, 253, 0.08)'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(520, 0)
  ctx.lineTo(960, 1080)
  ctx.lineTo(240, 1080)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(1920, 0)
  ctx.lineTo(1400, 0)
  ctx.lineTo(960, 1080)
  ctx.lineTo(1680, 1080)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Gold metallic borders
  const gold = ctx.createLinearGradient(0, 0, 1920, 0)
  gold.addColorStop(0, '#b45309')
  gold.addColorStop(0.5, '#fef08a')
  gold.addColorStop(1, '#b45309')
  ctx.fillStyle = gold
  ctx.fillRect(0, 0, 1920, 20)
  ctx.fillRect(0, 1060, 1920, 20)
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)'
  ctx.lineWidth = 4
  ctx.strokeRect(48, 52, 1824, 976)

  await document.fonts.ready

  ctx.textAlign = 'center'

  // Blessing
  ctx.fillStyle = '#fde68a'
  ctx.font = '600 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.blessingEn : tournament.blessing, 960, 155)

  // Organizer pill
  ctx.fillStyle = 'rgba(250, 204, 21, 0.16)'
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(620, 196, 680, 68, 34)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fef08a'
  ctx.font = '800 34px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.organizerEn : tournament.organizer, 960, 242)

  // Main title
  ctx.fillStyle = '#facc15'
  ctx.font = '800 108px "Baloo Tamma 2", "Noto Sans Kannada", sans-serif'
  ctx.fillText(`${isEn ? tournament.titleEn : tournament.title} ${tournament.year}`, 960, 440)

  // Subtitle
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 42px "Noto Sans Kannada", sans-serif'
  ctx.fillText(isEn ? tournament.subtitleEn : tournament.subtitle, 960, 526)

  // Big Auction Badge
  const badgeGrad = ctx.createLinearGradient(540, 600, 1380, 600)
  badgeGrad.addColorStop(0, '#f59e0b')
  badgeGrad.addColorStop(0.5, '#fde047')
  badgeGrad.addColorStop(1, '#f59e0b')
  ctx.fillStyle = badgeGrad
  ctx.beginPath()
  ctx.roundRect(540, 590, 840, 108, 28)
  ctx.fill()
  ctx.fillStyle = '#04102b'
  ctx.font = '900 48px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn ? 'PLAYER AUCTION DECK' : 'ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ (ಹರಾಜು)',
    960,
    660
  )

  // Key metadata row
  ctx.fillStyle = '#bfdbfe'
  ctx.font = '700 34px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn
      ? `Bidding: ${tournament.biddingDateText} (${tournament.biddingTimeTextEn})   •   Total Approved Players: ${totalApproved}`
      : `ಬಿಡ್ಡಿಂಗ್: ${tournament.biddingDateText} (${tournament.biddingTimeText})   •   ಒಟ್ಟು ದೃಢೀಕೃತ ಆಟಗಾರರು: ${totalApproved}`,
    960,
    804
  )

  ctx.fillStyle = '#cbd5e1'
  ctx.font = '600 30px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn
      ? `Match Day: ${tournament.matchDateText} (${tournament.matchTimeTextEn})   •   ${tournament.venueFullEn}`
      : `ಪಂದ್ಯಾಟ: ${tournament.matchDateText} (${tournament.matchTimeText})   •   ${tournament.venueFull}`,
    960,
    872
  )

  ctx.fillStyle = '#fde047'
  ctx.font = '700 26px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn
      ? `Contact: Vilas 9743321614 • Anush 8971815994 • Nithin 9611176587`
      : `ಮಾಹಿತಿಗಾಗಿ: ವಿಲಾಸ್ 9743321614 • ಅನುಷ್ 8971815994 • ನಿತಿನ್ 9611176587`,
    960,
    972
  )

  return canvas.toDataURL('image/png')
}

/**
 * 1920x1080 (16:9) ಒಬ್ಬ ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ ಸ್ಲೈಡ್ (ಫೋನ್ & UTR ರಹಿತ)
 */
async function renderPlayerSlideDataUrl(player, index, total, tournament, lang) {
  const isEn = lang === 'en'
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1080
  const ctx = canvas.getContext('2d')

  // Stadium broadcast background
  const bg = ctx.createRadialGradient(480, 500, 120, 960, 540, 1300)
  bg.addColorStop(0, '#183e99')
  bg.addColorStop(0.5, '#071946')
  bg.addColorStop(1, '#03081a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1920, 1080)

  // Gold top & bottom bars
  const gold = ctx.createLinearGradient(0, 0, 1920, 0)
  gold.addColorStop(0, '#b45309')
  gold.addColorStop(0.5, '#fef08a')
  gold.addColorStop(1, '#b45309')
  ctx.fillStyle = gold
  ctx.fillRect(0, 0, 1920, 18)
  ctx.fillRect(0, 1062, 1920, 18)

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'
  ctx.lineWidth = 3
  ctx.strokeRect(42, 44, 1836, 992)

  await document.fonts.ready

  // Top header row
  ctx.textAlign = 'left'
  ctx.fillStyle = '#fde68a'
  ctx.font = '700 32px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    `${isEn ? tournament.organizerEn : tournament.organizer}  •  ${
      isEn ? tournament.titleEn : tournament.title
    } ${tournament.year}`,
    96,
    118
  )

  // Slide counter pill (top right)
  ctx.fillStyle = 'rgba(250, 204, 21, 0.18)'
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(1560, 74, 260, 62, 31)
  ctx.fill()
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fef08a'
  ctx.font = '800 30px system-ui, sans-serif'
  ctx.fillText(`${index + 1} / ${total}`, 1690, 116)

  // Subtle horizontal divider under header
  ctx.fillStyle = 'rgba(250, 204, 21, 0.25)'
  ctx.fillRect(96, 152, 1728, 2)

  // Left: Large player portrait card
  const px = 110
  const py = 215
  const pw = 620
  const ph = 700

  ctx.save()
  ctx.fillStyle = gold
  ctx.beginPath()
  ctx.roundRect(px - 10, py - 10, pw + 20, ph + 20, 44)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(px, py, pw, ph, 36)
  ctx.clip()
  ctx.fillStyle = '#0e245c'
  ctx.fillRect(px, py, pw, ph)

  if (player.photo_url) {
    try {
      const img = await new Promise((res, rej) => {
        const im = new Image()
        im.crossOrigin = 'anonymous'
        im.onload = () => res(im)
        im.onerror = rej
        im.src = player.photo_url
      })
      const targetAspect = pw / ph
      const imgAspect = img.width / img.height
      let dw = pw
      let dh = ph
      if (imgAspect > targetAspect) dw = dh * imgAspect
      else dh = dw / imgAspect
      ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh)
    } catch {
      ctx.textAlign = 'center'
      ctx.fillStyle = '#facc15'
      ctx.font = '800 220px "Noto Sans Kannada", sans-serif'
      ctx.fillText((player.full_name || 'P').charAt(0), px + pw / 2, py + ph / 2 + 75)
    }
  } else {
    ctx.textAlign = 'center'
    ctx.fillStyle = '#facc15'
    ctx.font = '800 220px "Noto Sans Kannada", sans-serif'
    ctx.fillText((player.full_name || 'P').charAt(0), px + pw / 2, py + ph / 2 + 75)
  }
  ctx.restore()

  // Right side: Player details for live auction
  const rx = 815
  ctx.textAlign = 'left'

  // Reg code badge
  ctx.fillStyle = '#facc15'
  ctx.beginPath()
  ctx.roundRect(rx, 224, 340, 78, 22)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#04102b'
  ctx.font = '900 44px system-ui, sans-serif'
  ctx.fillText(player.reg_code, rx + 170, 279)

  // Playing Position pill right beside reg code
  ctx.fillStyle = '#1d4ed8'
  ctx.strokeStyle = '#60a5fa'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(rx + 368, 224, 590, 78, 22)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 36px "Noto Sans Kannada", sans-serif'
  ctx.fillText(getPositionLabel(player.position, lang), rx + 368 + 295, 276)

  // Huge player name
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  const nameFontSize = String(player.full_name || '').length > 18 ? 74 : 92
  ctx.font = `800 ${nameFontSize}px "Baloo Tamma 2", "Noto Sans Kannada", sans-serif`
  ctx.fillText(player.full_name, rx, 442)

  // Info cards grid
  const drawInfoCard = (label, value, x, y, width) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, y, width, 128, 24)
    ctx.fill()
    ctx.stroke()

    ctx.textAlign = 'left'
    ctx.fillStyle = '#93c5fd'
    ctx.font = '600 26px "Noto Sans Kannada", sans-serif'
    ctx.fillText(label, x + 32, y + 48)

    ctx.fillStyle = '#fef08a'
    ctx.font = '800 40px "Noto Sans Kannada", sans-serif'
    ctx.fillText(String(value || '-'), x + 32, y + 100)
  }

  drawInfoCard(isEn ? 'Village / Ward' : 'ಊರು / ವಾರ್ಡ್', player.village, rx, 504, 620)
  drawInfoCard(
    isEn ? 'Age' : 'ವಯಸ್ಸು',
    isEn ? `${player.age} Years` : `${player.age} ವರ್ಷ`,
    rx + 648,
    504,
    310
  )
  drawInfoCard(
    isEn ? 'Category' : 'ವಿಭಾಗ',
    getCategoryLabel(player.category, lang),
    rx,
    658,
    958
  )

  // Bidding Day footer callout box
  ctx.fillStyle = 'rgba(250, 204, 21, 0.12)'
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(rx, 814, 958, 100, 24)
  ctx.fill()
  ctx.stroke()
  ctx.textAlign = 'left'
  ctx.fillStyle = '#e2e8f0'
  ctx.font = '700 30px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn
      ? 'TEAM / BID AMOUNT:  ____________________________________'
      : 'ತಂಡ / ಬಿಡ್ ಮೊತ್ತ:  ____________________________________',
    rx + 36,
    876
  )

  // Bottom venue strip
  ctx.textAlign = 'center'
  ctx.fillStyle = '#94a3b8'
  ctx.font = '600 24px "Noto Sans Kannada", sans-serif'
  ctx.fillText(
    isEn
      ? `Auction Date: ${tournament.biddingDateText} (${tournament.biddingTimeTextEn})   •   ${tournament.venueFullEn}`
      : `ಬಿಡ್ಡಿಂಗ್ ದಿನಾಂಕ: ${tournament.biddingDateText} (${tournament.biddingTimeText})   •   ${tournament.venueFull}`,
    960,
    1014
  )

  return canvas.toDataURL('image/png')
}

/**
 * ಎಲ್ಲಾ ದೃಢೀಕೃತ (Approved) ಆಟಗಾರರ ಬಿಡ್ಡಿಂಗ್ ಕಾರ್ಡ್‌ಗಳನ್ನು
 * ಒಂದರ ಕೆಳಗೊಂದು PowerPoint (.pptx) ಸ್ಲೈಡ್‌ಗಳಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡುತ್ತದೆ!
 */
export async function downloadApprovedAuctionPPTX(
  approvedPlayers,
  tournament,
  lang = 'kn',
  onProgress
) {
  if (!approvedPlayers || approvedPlayers.length === 0) {
    throw new Error(
      lang === 'en'
        ? 'No approved players yet. Approve at least one player first.'
        : 'ಇನ್ನೂ ಯಾವುದೇ ದೃಢೀಕೃತ ಆಟಗಾರರು ಇಲ್ಲ. ಮೊದಲು ಆಟಗಾರರನ್ನು ದೃಢೀಕರಿಸಿ.'
    )
  }

  const { default: PptxGenJS } = await import('pptxgenjs')
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_16x9'
  pptx.author = tournament.organizerEn
  pptx.company = tournament.organizerEn
  pptx.title = `${tournament.titleEn} ${tournament.year} - Player Auction Deck`

  const totalSteps = approvedPlayers.length + 1
  onProgress?.(0, totalSteps)

  // Slide 1: Title Slide
  const titleImg = await renderTitleSlideDataUrl(tournament, approvedPlayers.length, lang)
  const titleSlide = pptx.addSlide()
  titleSlide.addImage({ data: titleImg, x: 0, y: 0, w: '100%', h: '100%' })
  onProgress?.(1, totalSteps)

  // Slides 2..N: Each approved player in order
  for (let i = 0; i < approvedPlayers.length; i++) {
    const player = approvedPlayers[i]
    const slideImg = await renderPlayerSlideDataUrl(
      player,
      i,
      approvedPlayers.length,
      tournament,
      lang
    )
    const slide = pptx.addSlide()
    slide.addImage({ data: slideImg, x: 0, y: 0, w: '100%', h: '100%' })
    onProgress?.(i + 2, totalSteps)
  }

  const fileName = `khecharahuta-trophy-2027-auction-deck-${approvedPlayers.length}-players.pptx`
  await pptx.writeFile({ fileName })
}
