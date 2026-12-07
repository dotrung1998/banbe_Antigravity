/* V2 · một bộ dữ liệu dùng chung cho cả 5 cụm (batch 2).
   Mọi cụm đọc người, chủ nhà, nơi chốn, mốc thời gian và đồng hồ từ đây,
   để cùng một câu chuyện không đổi tên/ngày khi đi từ cụm này sang cụm khác.

   Sự kiện, giá, sức chứa: bản ghi production `bunchay` (đọc 27.11.2026).
   Đồng hồ cố định: 12:00 thứ Bảy 28.11.2026, giờ Sài Gòn (Discover đã dùng sẵn).
   Người mua và mốc đặt/huỷ: kịch bản của prototype, đặt sao cho không mốc nào
   trái thứ tự (xác nhận trước huỷ, chuyển hoàn sau huỷ). */
(() => {
  const TZ = 'Asia/Ho_Chi_Minh';
  const at = (iso) => Date.parse(iso);

  const FIXTURE = {
    tz: TZ,
    /** "Bây giờ" của mọi cụm. */
    now: at('2026-11-28T12:00:00+07:00'),
    nowText: '12:00 · T7 28.11',

    /** Người dùng đang đăng nhập (Event, Me, Discover thành viên). */
    user: { name: 'Minh Anh', email: 'minhanh@example.com', initials: 'MA' },

    /** Chủ nhà của mọi sự kiện thật trong bộ dữ liệu. */
    host: { name: 'Nhà Chung', initials: 'NC', liveEvents: 7 },

    /** Sự kiện xuyên suốt. */
    event: {
      id: 'bunchay',
      name: 'Bữa Chay Sân Gạch',
      type: 'Supper club',
      area: 'Quận 10',
      place: 'Quận 10 · Khu phố 4', // dòng địa điểm đầy đủ; dùng cùng một chuỗi ở trang và vé
      start: at('2026-11-28T18:30:00+07:00'),
      end: at('2026-11-28T21:00:00+07:00'),
      whenText: 'Thứ Bảy, 28.11 · 18:30 – 21:00',
      price: 380000,
      priceText: '380.000₫',
      capacity: 10,
      holdMinutes: 30,
      maxPerPerson: 6,
    },

    /** Mốc thời gian theo đúng thứ tự. */
    timeline: {
      booked: at('2026-11-25T20:30:00+07:00'),
      confirmed: at('2026-11-25T20:41:00+07:00'), // chủ nhà xác nhận vé
      confirmedText: '25.11 · 20:41',
      cancelled: at('2026-11-27T10:20:00+07:00'), // host huỷ (Event #b6/#b12, Host #b4)
      cancelledText: '27.11 · 10:20',
      refundSent: at('2026-11-27T18:05:00+07:00'), // host đã chuyển hoàn cho một khách
      refundSentText: '27.11 · 18:05',
      removed: at('2026-11-27T15:40:00+07:00'), // Banbe gỡ (Host #b5)
      removedText: '27.11 · 15:40',
    },
  };

  /** Hold bắt đầu lúc `now`, hết hạn sau holdMinutes. */
  FIXTURE.holdUntil = FIXTURE.now + FIXTURE.event.holdMinutes * 60 * 1000;
  FIXTURE.holdUntilText = '12:30';

  window.BB_FIXTURE = Object.freeze(FIXTURE);
})();
