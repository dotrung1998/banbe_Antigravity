/* Cụm "Của tôi" · Ngày 5/8 — chín trạng thái V3, tám danh tính, năm nhóm quyền.
 *
 * Ngày 4 giữ nguyên chín state và thêm nhịp; ngày 5 giữ nguyên cả hai và thêm
 * lớp vai: khách, thành viên, host, bốn vai đội dự án, admin. Không state mới,
 * không URL mới, không đổi bố cục bốn khung. Mỗi khác biệt quyền phải đọc được
 * bằng chữ; chỗ nào chỉ ẩn UI thì ghi rõ trong bảng quyền.
 *
 * Ngày 2 dựng vỏ (rail nhóm + dock + header cùng chiều cao). Ngày 3 không đổi
 * vỏ: nó hỏi vỏ có đứng được khi dữ liệu xấu không. Mỗi bước là MỘT trạng thái,
 * không phải một màn mới, và mọi trạng thái đều mang theo nguồn của nó:
 *
 *   b1  Lịch · tài khoản mới: 0 đã lưu, 0 vé          (chuỗi thật, Schedule.jsx)
 *   b2  Lịch · dữ liệu thật + sổ trạng thái 0          (favorites thật, luật thật)
 *   b3  Hộp thư · chưa có cuộc trò chuyện              (chuỗi thật, Inbox.jsx)
 *   b4  Hộp thư · danh sách thật 2 thread              (2 thread thật)
 *   b5  Một thread đang mở                             (chat_greeting thật)
 *   b6  Thread đã xoá với bạn                          (hộp xác nhận thật)
 *   b7  Tài khoản thiếu ảnh / handle / tên tổ chức     (rơi về thật, Account.jsx)
 *   b8  Khách: lời chào + hộp xin đăng nhập            (Welcome.jsx + guestAccess.js)
 *   b9  Host: chế độ tổ chức đã bật, chưa có gì        (Account.jsx tab Tổ chức)
 *
 * Thứ chưa từng có trong app được ghi "chưa có" ngay trên màn, không vẽ ra:
 * màn "đã xoá" để mở lại, hoàn tác xoá, số badge khi chưa có mục, và bất kỳ
 * trạng thái hết vé / huỷ / giữ chỗ hết hạn nào mà bộ dữ liệu thật không có.
 *
 * Contract: window.bbScreen = { steps: 9, render, reset }.
 */
(() => {
  'use strict';

  const KEY = 'bb:me:state';
  const TODAY = '2026-11-28';
  const FX = window.BB_FIXTURE || {};
  const NOW_TEXT = `Bây giờ ${FX.nowText || '12:00 · T7 28.11'}`;
  const USER = FX.user || { name: 'Minh Anh', email: 'minhanh@example.com', initials: 'MA' };
  /* Shared outline icons; 20 nav/header, 16 inline, 12 meta. Always aria-hidden here. */
  const ic = (name, size = 16) => (window.BBIcon ? window.BBIcon(name, size) : '');
  const EXT = () => `<span class="me-ic" aria-hidden="true">${ic('forward', 16)}</span>`; /* link nội bộ = mũi tên →, ↗ chỉ cho link ra ngoài app */
  const FWD = () => `<span class="me-ic" aria-hidden="true">${ic('forward', 16)}</span>`;
  /* Only bunchay has a real Event page in this prototype; every other event
     points at Discover instead of a page that does not exist. */
  const ROLE_CARRY = ['guest', 'member', 'host', 'admin'];
  const discoverHref = () => `../discover/index.html${ROLE_CARRY.includes(roleKey()) ? `?role=${roleKey()}` : ''}#b1`;
  const eventHref = (ev) => (ev.id === 'bunchay' ? '../event/index.html#b1' : discoverHref());
  const eventLinkLabel = (ev, label) => (ev.id === 'bunchay' ? label : 'Xem trên Khám phá');

  /* ── dữ liệu thật (nhánh test v2.3, đối chiếu production 2026-11-27) ── */
  const EV = {
    bunchay: {
      id: 'bunchay', title: 'Bữa Chay Sân Gạch', type: 'supper', cat: 'Supper club',
      day: '2026-11-28', time: '18:30', area: 'Quận 10',
      price: '380.000₫', seats: 10,
      photo: 'photos/DSCF6107.jpg', host: 'Nhà Chung',
      note: 'Không món giả thịt. Đậu hũ tự làm, rau chợ sáng.',
      greeting: 'Chào bạn! Bữa này thuần chay. Có câu hỏi gì cứ nhắn mình.',
      url: 'https://www.banbe.app/event/bunchay',
    },
    phimcu: {
      id: 'phimcu', title: 'Phim Cũ, Ảnh Mới', type: 'gallery', cat: 'Phòng tranh',
      day: '2026-12-02', time: '17:00', area: 'Quận 5',
      price: '90.000₫', seats: 30,
      photo: 'photos/DSCF2023.jpg', host: 'Nhà Chung',
      note: 'Hai mươi cuộn phim tráng sau ba mươi năm, treo cạnh ảnh chụp lại.',
      greeting: 'Chào bạn! Kha có mặt cả buổi để kể chuyện từng cuộn phim.',
      url: 'https://www.banbe.app/event/phimcu',
    },
    chophien: {
      id: 'chophien', title: 'Chợ Phiên Sân Thượng', type: 'popup', cat: 'Pop-up',
      day: '2026-11-28', time: '16:00', area: 'Quận 1',
      price: 'Miễn phí', seats: 120,
      photo: 'photos/DSCF7597.jpg', host: 'Nhà Chung',
      note: 'Bốn quầy thủ công. Vào cửa tự do, ghé lúc nào cũng được.',
      greeting: 'Chào bạn! Ghé lúc nào cũng được trong buổi chiều.',
      url: 'https://www.banbe.app/event/chophien',
    },
    maydo: {
      id: 'maydo', title: 'Một Buổi May Đo', type: 'fashion', cat: 'Thời trang',
      day: '2026-12-03', time: '15:00', area: 'Bình Thạnh',
      price: '650.000₫', seats: 6,
      photo: 'photos/DSCF4254.jpg', host: 'Nhà Chung',
      note: 'Thợ chính đo từng số, chọn vải, may xong trong hai tuần.',
      greeting: 'Chào bạn! Mặc một chiếc áo bạn thích nhất để thợ tham khảo dáng nhé.',
      url: 'https://www.banbe.app/event/maydo',
    },
  };
  const EVENTS = Object.values(EV);
  const BASE_SAVED = ['bunchay', 'phimcu'];

  /* ── Ngày 5 · lớp vai ────────────────────────────────────────────────
     Cùng chín state V3, cùng URL, cùng dữ liệu. Tám danh tính, năm nhóm
     quyền: khách · thành viên · host · đội dự án (Manager/Finance/Lane
     lead/Helper) · admin. Mỗi vai nói bằng một câu việc được làm, không
     bằng màu; chỗ nào chỉ ẩn UI thì ghi rõ. */
  const ROLES = {
    guest: { label: 'Khách', group: 'Cá nhân', short: 'chỉ đọc Home, Map, Sự kiện', fact: '', line: 'chỉ xem; giữ chỗ cần tài khoản' },
    member: { label: 'Thành viên', group: 'Cá nhân', short: 'lưu, giữ chỗ, nhắn host', fact: '', line: 'lịch, vé và hộp thư của riêng bạn' },
    host: { label: 'Host', group: 'Cá nhân', short: 'tổ chức 4 buổi · 2 hôm nay', fact: 'Bạn tổ chức · 4 buổi sắp tới', line: 'tổ chức buổi của mình; giữ quyền cuối' },
    manager: { label: 'Manager', group: 'Đội dự án', short: 'việc đội, lời mời, lane', fact: 'Bữa Chay Sân Gạch', line: 'sửa việc đội; không sửa giá hay nội dung' },
    finance: { label: 'Finance', group: 'Đội dự án', short: 'tiền & cửa vào', fact: 'Bữa Chay Sân Gạch', line: 'xác nhận tiền vào, cửa vào; hoàn tiền cần Host duyệt' },
    lane: { label: 'Lane lead', group: 'Đội dự án', short: 'quét cổng khu của mình', fact: 'Bữa Chay Sân Gạch · Bếp', line: 'quét cổng khu của mình; không xem tiền' },
    helper: { label: 'Helper', group: 'Đội dự án', short: 'làm việc được giao', fact: 'Bữa Chay Sân Gạch', line: 'làm việc được giao; quét cổng khi được cấp' },
    admin: { label: 'Admin', group: 'banbe', short: 'toàn hệ thống · gỡ có điều kiện', fact: 'Toàn hệ thống', line: 'xem toàn hệ thống; gỡ sự kiện có điều kiện' },
  };
  const ROLE_ORDER = ['guest', 'member', 'host', 'manager', 'finance', 'lane', 'helper', 'admin'];
  const TEAM_ROLES = ['manager', 'finance', 'lane', 'helper'];
  /* Chín state V3 giữ đúng vai mặc định của chúng; dải Vai chỉ đổi người xem. */
  const STEP_ROLE = { 1: 'member', 2: 'member', 3: 'member', 4: 'member', 5: 'member', 6: 'member', 7: 'member', 8: 'guest', 9: 'host' };
  const PERM_ROWS = [
    { key: 'guest', yes: 'Đọc sự kiện công khai trên Home, Map, Sự kiện', no: 'Lịch, vé, hộp thư, Hosting, đội dự án, quản trị' },
    { key: 'member', yes: 'Lịch và vé của bạn, lưu, giữ chỗ, nhắn host, hồ sơ cá nhân', no: 'Hộp thư khách của host, kênh đội, Hosting, quản trị' },
    { key: 'host', yes: 'Bốn buổi của Nhà Chung, hộp thư khách, Hosting, đội dự án, báo cáo', no: 'Quản trị banbe; gỡ sự kiện' },
    { key: 'manager', yes: 'Việc đội, lời mời Lane lead/Helper, lane, kênh đội, đọc dự án', no: 'Sửa giá hay nội dung buổi, tiền, gỡ sự kiện' },
    { key: 'finance', yes: 'Xác nhận tiền vào, hoàn tiền, cửa vào, kênh đội', no: 'Sửa nội dung hay giá, quản lý đội, gỡ sự kiện' },
    { key: 'lane', yes: 'Quét cổng khu được giao trong ngày diễn ra, kênh đội', no: 'Khu khác, sửa giá hay nội dung, tiền, gỡ sự kiện' },
    { key: 'helper', yes: 'Đọc dự án, kênh đội, check-in khi được Lane lead giao', no: 'Tự nhận việc, sửa nội dung, tiền, mời người' },
    { key: 'admin', yes: 'Toàn hệ thống, quản lý sự kiện, gỡ có điều kiện, công tắc tính năng', no: 'Dữ liệu riêng tư ngoài phạm vi RPC; gỡ khi còn vé, hoàn tiền hay tranh chấp' },
  ];
  const UI_ONLY = [
    { where: 'Dải vai và hàng quản trị', how: 'Tab Quản trị chỉ hiện khi accountType = admin (Account.jsx). Việc bên trong gọi RPC admin; ẩn tab không phải là quyền.' },
    { where: 'Kênh đội (Zalo/Meet)', how: 'Chỉ là link ngoài do Host đặt trong bàn làm việc của buổi. Ai có URL đều vào được; banbe không kiểm tra vai khi mở link.' },
    { where: 'Team thấy tiền và cửa vào', how: 'cap_money / cap_checkin và cờ delegate quyết định nút nào hiện. RPC tiền và cửa vào vẫn kiểm owner_id hoặc user_id, không kiểm vai dự án (note 76).' },
    { where: 'Khách chỉ đọc', how: 'GUEST_BROWSE_SCREENS chặn ở client. Dữ liệu công khai đọc bằng anon key; riêng organizers_select_public đang USING (true) cho anon nên cột ngân hàng của organizer đọc được (note 48). Ẩn UI không đủ.' },
    { where: 'Thread đã xoá với bạn', how: 'deleted_at chỉ ẩn phía người dùng; host vẫn giữ và thread hiện lại khi họ nhắn. Đây không phải thu hồi.' },
  ];

  /* Six glyphs the app already uses (HomeDiscoveryParts.jsx), same as day 2. */
  const TYPE_ICON_PATHS = {
    all: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
    supper: ['M7 3v7a2 2 0 0 0 4 0V3', 'M9 10v11', 'M16 3c-1.7 1.2-2.5 3.3-2.5 6.2V13H17V3', 'M17 13v8'],
    music: ['M9 18V5.5l11-2v12', 'M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18z', 'M20 15.5a2.5 2.5 0 1 1-2.5-2.5 2.5 2.5 0 0 1 2.5 2.5z'],
    gallery: ['M4 5h16v14H4z', 'M4 15.5l4.5-4.5 4 4 2.5-2.5L20 17.5', 'M15.5 9.5h.01'],
    fashion: ['M12 6.5a1.8 1.8 0 1 1 1.8-1.8c0 1.2-1.8 1.6-1.8 3', 'M12 7.7 3.6 14.2c-.8.6-.4 1.8.6 1.8h15.6c1 0 1.4-1.2.6-1.8L12 7.7'],
    popup: ['M3 10l2-5h14l2 5', 'M3 10c0 1.4 1.3 2.5 3 2.5S9 11.4 9 10c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5c0 1.4 1.3 2.5 3 2.5s3-1.1 3-2.5', 'M5 12.5V20h14v-7.5', 'M10 20v-4.5h4V20'],
  };
  const catGlyph = (key, size = 11) => {
    const paths = TYPE_ICON_PATHS[key] || TYPE_ICON_PATHS.all;
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  };

  const THREADS = [
    {
      id: 'bunchay', ev: 'bunchay', unread: false,
      at: 'Hôm qua', ts: '2026-11-27T20:38',
      last: 'Không có sữa trong thực đơn. Chè tráng miệng nấu bằng nước cốt dừa.',
    },
    {
      id: 'maydo', ev: 'maydo', unread: true,
      at: '09:41', ts: '2026-11-28T09:41',
      last: 'Được nhé. Bạn mang theo một chiếc áo đang mặc vừa để thợ lấy dáng.',
    },
  ];

  /* Host greeting = events.chat_greeting (real). The guest lines and the second
     host reply are marked as sample copy on the thread itself. */
  const MSGS = {
    bunchay: [
      { who: 'host', day: 'Hôm qua', at: '20:14', text: EV.bunchay.greeting },
      { who: 'me', day: 'Hôm qua', at: '20:31', text: 'Mình không ăn được sữa nhưng ăn trứng được. Bữa này có món nào dùng sữa không?' },
      { who: 'host', day: 'Hôm qua', at: '20:38', text: 'Không có sữa trong thực đơn. Chè tráng miệng nấu bằng nước cốt dừa.' },
    ],
    maydo: [
      { who: 'host', day: 'Hôm qua', at: '18:02', text: EV.maydo.greeting },
      { who: 'me', day: 'Hôm qua', at: '18:20', text: 'Mình cao 1m72, áo thường mặc size M. Buổi này đo luôn được không?' },
      { who: 'host', day: 'Hôm nay', at: '09:41', text: 'Được nhé. Bạn mang theo một chiếc áo đang mặc vừa để thợ lấy dáng.' },
    ],
  };

  const PREFS = [
    { key: 'push', label: 'Thông báo đẩy', sub: 'Tin nhắn mới và nhắc trước giờ bắt đầu', on: false },
    { key: 'digest', label: 'Email thứ Năm hằng tuần', sub: 'Ba buổi gần bạn nhất, mặc định tắt', on: false },
    { key: 'reminder', label: 'Nhắc trước 24 giờ', sub: 'Một lần cho mỗi vé đã xác nhận', on: true },
    { key: 'hosting', label: 'Chế độ Host', sub: 'Bật để tạo và quản lý sự kiện', on: false },
  ];

  /* The signed-in user of the shared fixture: email set, no avatar, no phone, no handle. */
  const ACCOUNT = { name: USER.name, handle: '', email: USER.email, phone: '', avatar: '' };
  const HOST_FALLBACK = 'Nhà Chung'; /* tên Host trong fixture; không còn "Chưa đặt tên" để khỏi mâu thuẫn với 4 buổi */
  /* Một nguồn cho mọi chỗ nói về host: 4 buổi của Nhà Chung, đội của Bữa Chay Sân Gạch. */
  const HOST_EVENTS = EVENTS.length;
  const HOST_TEAM = 4;
  const hostToday = () => EVENTS.filter((ev) => ev.day === TODAY).sort((a, b) => a.time.localeCompare(b.time));

  /* Nine states. `info` is the prototype margin note: what it is, where the
     string/rule comes from, and what is deliberately absent. */
  const STEPS = {
    1: {
      screen: 'schedule', day: TODAY, mode: 'mine', saved: [],
      info: {
        kind: 'empty', kindLabel: 'Trống',
        title: 'Tài khoản mới: chưa lưu gì, chưa có vé',
        source: 'Chuỗi thật của màn trống — src/screens/Schedule.jsx, EmptyState scene="freeDay". Số 0 là của một tài khoản mới.',
        body: 'Ngày 28.11 vẫn có 2 buổi công khai thật (chợ phiên 16:00, bữa chay 18:30). Lối ra nằm ngay trong khối trống, không phải một câu an ủi.',
      },
    },
    2: {
      screen: 'schedule', day: TODAY, mode: 'mine', saved: BASE_SAVED,
      info: {
        kind: 'real', kindLabel: 'Dữ liệu thật',
        title: 'Hai buổi đã lưu, 0 vé, 0 giữ chỗ',
        source: 'Danh sách Đã lưu đọc từ favorites (note 99); nhãn nguồn "Đã lưu" là sourceLabel() của src/lib/schedulePresentation.js.',
        body: 'Sổ bên phải đếm 0 cho vé, giữ chỗ, giữ chỗ hết hạn, huỷ, hết chỗ — vì bộ dữ liệu này thật sự không có. Luật của app được ghi cạnh số 0, không vẽ trạng thái không tồn tại.',
      },
    },
    3: {
      screen: 'inbox', emptyInbox: true,
      info: {
        kind: 'empty', kindLabel: 'Trống',
        title: 'Hộp thư của người chưa nhắn ai',
        source: 'Chuỗi thật — src/screens/Inbox.jsx: EmptyState "Chưa có cuộc trò chuyện nào" + "Nhắn cho người tổ chức từ trang sự kiện…"; tab Thông báo: "Chưa có thông báo nào."',
        body: '0 cuộc trò chuyện, 0 chưa đọc. Không badge vì không có gì để đếm. Hành động "Tìm sự kiện" là hành động thật (goHome).',
      },
    },
    4: {
      screen: 'inbox',
      info: {
        kind: 'real', kindLabel: 'Danh sách thật',
        title: 'Hai cuộc trò chuyện, một chưa đọc',
        source: 'bunchay (đã đọc) + maydo (chưa đọc), cùng host Nhà Chung; lời chào là events.chat_greeting thật.',
        body: 'Ở 390 danh sách này là màn đứng. Bấm một dòng thì đẩy thread (b5), Back trả về đúng dòng đó, và dòng mang aria-pressed="true".',
      },
    },
    5: {
      screen: 'inbox', thread: 'maydo', inboxSelected: true,
      info: {
        kind: 'real', kindLabel: 'Một thread',
        title: 'Thread đang mở: Một Buổi May Đo',
        source: 'Câu đầu là chat_greeting thật của sự kiện maydo; các tin sau là tin minh hoạ, ghi rõ ngay dưới thread.',
        body: 'Mở thread đánh dấu đã đọc, nên số chưa đọc về 0 — không phải badge bị mất. Ở 390 đây là màn đẩy, Back "Hộp thư" về b4.',
      },
    },
    6: {
      screen: 'inbox', deleted: true,
      info: {
        kind: 'deleted', kindLabel: 'Đã xoá',
        title: 'Đã xoá với bạn, host vẫn giữ',
        source: 'Hộp xác nhận thật của src/screens/Inbox.jsx (deleteThreadForMe): "Chỉ xoá với bạn. Người kia vẫn giữ cuộc trò chuyện…"',
        body: 'Sau khi xoá, app chỉ làm dòng biến mất; màn "đã xoá" và nút hoàn tác chưa có. Đã lưu trữ là việc khác, có thật, và trống thì nói trống.',
      },
    },
    7: {
      screen: 'account', accountTab: 'personal',
      info: {
        kind: 'missing', kindLabel: 'Thiếu dữ liệu',
        title: 'Tài khoản thiếu ảnh, handle, tên tổ chức',
        source: 'Rơi về thật của src/screens/Account.jsx: chữ lồng từ tên, organizer chưa đặt tên hiện "Chưa đặt tên", profileName rơi về email rồi "Bạn".',
        body: 'Minh Anh có email, chưa có ảnh, số điện thoại hay handle. Mỗi chỗ thiếu được ghi "chưa có" thay vì một ô xám hay một ảnh mẫu.',
      },
    },
    8: {
      screen: 'account', guest: true,
      info: {
        kind: 'guest', kindLabel: 'Khách',
        title: 'Chưa đăng nhập thì chưa có "Của tôi"',
        source: 'src/lib/guestAccess.js (promptCopy "account") + src/screens/Welcome.jsx (lời chào). Khách chỉ mở Home, Map, Event, Search, Browse.',
        body: 'Hai màn thật đặt cạnh nhau cho bước này: lời chào và hộp xin đăng nhập. "Để sau" quay lại xem tiếp — không có ngõ cụt, không màn mới.',
      },
    },
    9: {
      screen: 'account', accountTab: 'host', host: true,
      info: {
        kind: 'host', kindLabel: 'Host',
        title: 'Chế độ Host đã bật: 4 sự kiện, đội 4 người',
        source: 'src/screens/Account.jsx tab Tổ chức: "Chế độ tổ chức", bốn ô hostTiles, organizer "Chưa đặt tên", ActionCenter không hiện khi không có việc.',
        body: 'Badge chỉ hiện khi có mục thật (aria-label "N mục mới"), ở đây 0 nên không badge. Ô "Sự kiện" để trống giá trị thay vì bịa số.',
      },
    },
  };

  const SCREEN_LABEL = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };

  const DEFAULT_STATE = {
    mode: 'mine',
    day: TODAY,
    thread: 'maydo',
    inboxSelected: false,
    emptyInbox: false,
    deleted: false,
    eventId: null,
    tab: 'messages',
    filter: 'all',
    accountDetail: false,
    accountTab: 'personal',
    guest: false,
    host: false,
    saved: BASE_SAVED.slice(),
    prefs: { push: false, digest: false, reminder: true, hosting: false },
    read: {},
    sent: {},
    /* null = theo vai mặc định của bước; một khoá = người xem đã chọn vai đó. */
    role: null,
    permsOpen: false,
  };

  /* ── state, storage ──────────────────────────────────────────────── */
  const clone = (value) => JSON.parse(JSON.stringify(value));
  function load() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const saved = JSON.parse(raw);
      return {
        ...clone(DEFAULT_STATE),
        ...saved,
        prefs: { ...DEFAULT_STATE.prefs, ...(saved.prefs || {}) },
        read: { ...(saved.read || {}) },
        sent: { ...(saved.sent || {}) },
        saved: Array.isArray(saved.saved) ? saved.saved.filter((id) => EV[id]) : BASE_SAVED.slice(),
      };
    } catch {
      return clone(DEFAULT_STATE);
    }
  }
  function persist() {
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  }

  let state = load();
  let screen = 'schedule';
  let trail = [];
  let lastStep = 1;
  let flashText = '';
  let flashTimer = 0;
  let pendingFocus = null;
  /* After Back from a thread, b4 is still the list that was left, so the row
     that had been open keeps aria-pressed="true" instead of losing its place. */
  let returnedThread = false;
  /* The row that was clicked: b5 opens THAT thread, not always the default. */
  let pendingThread = null;
  /* Một tab tài khoản cần mở sau render (đường “Mở Quản trị” từ Hộp thư). */
  let pendingAcctTab = null;
  /* A phone reader's choice to open the saved list survives repaints. */
  let savedOpen = null;
  const root = document.getElementById('bb-screen');

  /* ?role= là công cụ duyệt bài cho ảnh 4 khung; #bN vẫn là deep link công khai. */
  const ROLE_PARAM = new URLSearchParams(location.search).get('role');
  if (ROLE_PARAM && ROLES[ROLE_PARAM]) state.role = ROLE_PARAM;

  /* ── nhịp (ngày 4) ─────────────────────────────────────────────────
     Every paint remembers the scroll of the step+view it leaves, so Back
     returns to the row you left and a tab/week change never snaps to the
     top. `nextMotion` is the name of the movement the click asked for; the
     keyframes and their numbers live in screen.css. */
  let mounted = false;
  let nextMotion = null;
  let paintedKey = null;
  const scrollMemo = new Map();

  /* ── dates, text ─────────────────────────────────────────────────── */
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const WDFULL = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const MONTHS = ['tháng 1', 'tháng 2', 'tháng 3', 'tháng 4', 'tháng 5', 'tháng 6', 'tháng 7', 'tháng 8', 'tháng 9', 'tháng 10', 'tháng 11', 'tháng 12'];
  const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');

  function parts(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d };
  }
  function dow(iso) {
    const { y, m, d } = parts(iso);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }
  function addDays(iso, n) {
    const { y, m, d } = parts(iso);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  function mondayOf(iso) {
    return addDays(iso, -((dow(iso) + 6) % 7));
  }
  function shortDate(iso) {
    const { m, d } = parts(iso);
    return `${WD[dow(iso)]} ${pad2(d)}.${pad2(m)}`;
  }
  function longDate(iso) {
    const { m, d } = parts(iso);
    return `${WDFULL[dow(iso)]}, ${d} ${MONTHS[m - 1]}`;
  }
  function monthLabel(iso) {
    const { y, m } = parts(iso);
    return `Tháng ${m} · ${y}`;
  }
  function weekRange(iso) {
    const start = mondayOf(iso);
    const end = addDays(start, 6);
    const a = parts(start);
    const b = parts(end);
    return a.m === b.m ? `${a.d} – ${b.d}.${pad2(b.m)}` : `${a.d}.${pad2(a.m)} – ${b.d}.${pad2(b.m)}`;
  }
  function weekDays(iso) {
    const start = mondayOf(iso);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  const savedIds = () => state.saved.filter((id) => EV[id]);
  const savedEvents = () => savedIds().map((id) => EV[id]).sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
  const isSaved = (id) => state.saved.includes(id);
  /* Newest first: the unread 09:41 today sits above yesterday's thread. */
  const threads = () => (state.emptyInbox ? [] : state.deleted ? THREADS.filter((t) => t.id !== 'bunchay') : THREADS)
    .slice().sort((a, b) => b.ts.localeCompare(a.ts));
  const isUnread = (t) => !!t.unread && !state.read[t.id];
  const unreadCount = () => threads().filter(isUnread).length;

  /* ── vai ───────────────────────────────────────────────────────────── */
  const roleKey = () => (ROLES[state.role] ? state.role : (STEP_ROLE[lastStep] || 'member'));
  const roleMeta = () => ROLES[roleKey()];
  const isGuestRole = () => roleKey() === 'guest';
  const isHostRole = () => roleKey() === 'host';
  const isTeamRole = () => TEAM_ROLES.includes(roleKey());
  const isAdminRole = () => roleKey() === 'admin';
  /* Admin có tab riêng; team không bao giờ thấy tab Tổ chức của host. */
  function acctTab() {
    if (isAdminRole()) return state.accountTab === 'personal' ? 'personal' : 'admin';
    if (isHostRole()) return state.accountTab === 'host' ? 'host' : 'personal';
    return 'personal';
  }

  function eventsOn(iso) {
    return EVENTS.filter((e) => e.day === iso).sort((a, b) => a.time.localeCompare(b.time));
  }
  function savedOn(iso) {
    return savedEvents().filter((e) => e.day === iso);
  }
  function nextSavedDay(from) {
    for (let i = 1; i <= 60; i += 1) {
      const iso = addDays(from, i);
      if (savedOn(iso).length) return iso;
    }
    return null;
  }
  function nextDiscoverDay(from) {
    for (let i = 1; i <= 60; i += 1) {
      const iso = addDays(from, i);
      if (eventsOn(iso).length) return iso;
    }
    return null;
  }

  /* Navigation is the shared dock (shared/dock.js): a 5-slot pill below 1100px,
     an 84px left rail from 1100px. Me renders no second nav of its own. */
  const DOCK_SLOT = { schedule: 'schedule', inbox: 'inbox', account: 'account' };
  function syncDock() {
    const slot = DOCK_SLOT[screen] || 'none';
    const layer = document.querySelector('[data-bb-dock]');
    if (layer) layer.setAttribute('data-dock-active', slot);
    window.BBDock?.setActive(slot);
  }

  function backTarget() {
    /* Cổng khách không phải màn đã đẩy: không có lịch sử trong màn để lùi. */
    if (isGuestRole()) return null;
    if (state.eventId) return { kind: 'event', step: lastStep, label: 'Lịch' };
    if (state.accountDetail) return { kind: 'detail', step: lastStep, label: 'Tài khoản' };
    /* A thread is a push at 390; from 834 the list never left, so CSS hides it. */
    if (lastStep === 5) return { kind: 'detail', step: 4, label: 'Hộp thư' };
    const top = trail[trail.length - 1];
    return top ? { kind: 'trail', step: top.step, label: top.label } : null;
  }

  /* Cùng một người đối thoại cho thanh app bar (390) và tiêu đề cột (834+). */
  function threadWho() {
    const th = THREADS.find((row) => row.id === state.thread) || THREADS[0];
    return isHostRole() ? ACCOUNT.name : EV[th.ev].host;
  }

  function bar() {
    const back = backTarget();
    const titles = { schedule: 'Lịch', inbox: 'Hộp thư', account: 'Tài khoản' };
    const thread = screen === 'inbox' && lastStep === 5 && !isGuestRole() ? threadWho() : '';
    const controls = {
      schedule: state.day === TODAY
        ? `<button type="button" class="me-pill is-here" data-act="today" aria-current="date"><i aria-hidden="true"></i>Hôm nay</button>`
        : `<button type="button" class="me-pill" data-act="today">Về hôm nay</button>`,
      inbox: unreadCount() > 0
        ? `<button type="button" class="me-pill" data-act="filter" data-filter="${state.filter === 'unread' ? 'all' : 'unread'}" aria-pressed="${state.filter === 'unread'}">${unreadCount()} chưa đọc</button>`
        : '',
      account: '',
    };
    return `<header class="me-bar sh-bar"${thread ? ' data-thread="1"' : ''}>
      <div class="me-bar-lead">
        ${back ? `<button type="button" class="me-back" data-act="back" data-back-kind="${back.kind}" aria-label="Quay lại ${esc(back.label)}">${ic('back', 20)}<span class="me-back-label">${esc(back.label)}</span></button>` : ''}
        <div>
          <p class="me-eyebrow"><span class="me-eyebrow-screen">Của tôi</span><span class="me-eyebrow-thread">Hộp thư</span></p>
          <h1 class="me-title">${thread ? `<span class="me-title-screen">${titles[screen]}</span><span class="me-title-thread">${esc(thread)}</span>` : titles[screen]}</h1>
        </div>
      </div>
      <div class="me-bar-end">${controls[screen]}</div>
    </header>`;
  }

  /* ── lớp vai · dải vai, cổng khách, bảng quyền ──────────────────── */
  function roleBand() {
    const meta = roleMeta();
    const fact = isHostRole() ? `Bạn tổ chức · ${EVENTS.length} buổi sắp tới`
      : isAdminRole() ? 'Toàn hệ thống'
        : meta.fact;
    return `<div class="me-roleband rb-band" data-roleband data-role="${roleKey()}">
      <span class="rb-band-id">
        <span class="rb-band-k">Vai ·</span>
        <b class="rb-band-name">${esc(meta.label)}</b>
        ${fact ? `<span class="rb-band-fact">${esc(fact)}</span>` : ''}
      </span>
      <p class="rb-band-line">${esc(meta.line)}</p>
      <button type="button" class="me-roleband-btn rb-band-perms" data-act="perms" aria-haspopup="dialog">Bảng quyền</button>
    </div>`;
  }

  /* Cổng khách: đúng chuỗi guestAccess.js, ba lối ra thật.
     Ở 390 chỉ cột mục lục hiện nên nó mang cả lời mời; từ 834 tờ đọc mới là chỗ đầy đủ. */
  function guestGateIndex(kind) {
    const copy = kind === 'schedule'
      ? { k: 'Chưa đăng nhập', title: 'Lịch của bạn', body: 'Đăng nhập để lưu kế hoạch vào lịch và xem trên mọi thiết bị.' }
      : { k: 'Chưa đăng nhập', title: 'Hộp thư của bạn', body: 'Đăng nhập để nhắn tin. Bạn sẽ quay lại đúng cuộc trò chuyện này.' };
    return `<section class="me-index" aria-label="Cần đăng nhập">
      <div class="me-month"><p class="me-kicker">Của tôi · Khách</p></div>
      <div class="me-inline-state" data-only="narrow" data-kind="guest">
        <p class="me-kicker">Chưa đăng nhập</p>
        <h3>${copy.title}</h3>
        <p>${copy.body}</p>
        <div class="me-guest-acts">
          <a class="me-btn me-btn-block" href="../onboarding/index.html#b8">Đăng nhập hoặc tạo tài khoản</a>
          <a class="me-btn me-btn-quiet me-btn-block" href="${discoverHref()}">Xem tiếp Khám phá ${FWD()}</a>
        </div>
      </div>
      <p class="me-guest-quiet">Mục lục này không có dữ liệu vì khách chưa có tài khoản. Không vẽ lịch hay hộp thư rỗng giả.</p>
    </section>`;
  }

  function guestGatePane(kind) {
    const copy = kind === 'schedule'
      ? { k: 'Chưa đăng nhập', title: 'Lịch của bạn', body: 'Đăng nhập để lưu kế hoạch vào lịch và xem trên mọi thiết bị.' }
      : { k: 'Chưa đăng nhập', title: 'Hộp thư của bạn', body: 'Đăng nhập để nhắn tin. Bạn sẽ quay lại đúng cuộc trò chuyện này.' };
    return `<section class="me-pane me-pane-full" aria-label="Khách cần đăng nhập">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Của tôi · Khách</p>
            <h2 class="me-pane-title">Chưa<br>đăng nhập</h2>
            <p class="me-pane-sub">${copy.body}</p>
          </div>
          <div class="me-prompt me-egate">
            <p class="me-dialog-k">${copy.k}</p>
            <h3>${copy.title}</h3>
            <p>${copy.body}</p>
            <ul class="me-benefits">
              <li><span aria-hidden="true">${ic('heart', 16)}</span>Lưu sự kiện, xem lại trên mọi thiết bị</li>
              <li><span aria-hidden="true">${ic('tag', 16)}</span>Giữ chỗ trong vài giây, nhận vé QR</li>
              <li><span aria-hidden="true">${ic('inbox', 16)}</span>Nhắn trực tiếp cho host</li>
            </ul>
            <div class="me-prompt-acts">
              <a class="me-btn" href="../onboarding/index.html#b8">Tiếp tục</a>
              <a class="me-btn me-btn-quiet" href="../onboarding/index.html#b8">Đăng nhập</a>
            </div>
            <a class="me-btn me-btn-quiet" href="${discoverHref()}">Xem tiếp Khám phá ${FWD()}</a>
          </div>
          <p class="me-note">Khách vẫn đọc Khám phá, Bản đồ, trang sự kiện, Tìm kiếm và Duyệt theo loại. Ba màn Của tôi cần tài khoản — đây là giới hạn thật, không phải lỗi.</p>
          <p class="me-foot">Của tôi · ${kind === 'schedule' ? 'Lịch' : 'Hộp thư'} · khách chưa đăng nhập</p>
        </div>
        <aside class="me-aside" aria-label="Khách vẫn xem được gì">
          <p class="me-kicker">Khách vẫn xem được</p>
          <ul class="me-aside-list">
            <li><span>Khám phá</span><b>Có</b></li>
            <li><span>Bản đồ</span><b>Có</b></li>
            <li><span>Trang sự kiện</span><b>Có</b></li>
            <li><span>Tìm kiếm</span><b>Có</b></li>
            <li><span>Duyệt theo loại</span><b>Có</b></li>
            <li><span>Lịch, vé, hộp thư</span><b>Không</b></li>
          </ul>
          <p class="me-note">Khách xem được các màn công khai. Lịch, vé và hộp thư cần tài khoản.</p>
          <hr class="me-aside-rule">
          <a class="me-link" href="${discoverHref()}">Xem Khám phá như khách ${EXT()}</a>
        </aside>
      </div>
    </section>`;
  }

  function permissionSheet() {
    if (!state.permsOpen) return '';
    return `<div class="me-sheet-layer" data-sheet-backdrop>
      <article class="me-sheet" role="dialog" aria-modal="true" aria-labelledby="me-perm-title" tabindex="-1">
        <header class="me-sheet-head">
          <div>
            <p class="me-kicker">Cùng chín state, tám danh tính</p>
            <h2 id="me-perm-title">Bảng quyền</h2>
          </div>
          <button type="button" class="me-sheet-x" data-act="permsclose" aria-label="Đóng bảng quyền">${ic('close', 20)}</button>
        </header>
        <p class="me-sheet-lede">Quyền đọc theo việc làm được, không theo badge. Dòng của bạn được đánh dấu “bạn đang xem”.</p>
        <table class="me-perm">
          <thead><tr><th scope="col">Vai</th><th scope="col">Được làm</th><th scope="col">Không được làm</th></tr></thead>
          <tbody>
            ${PERM_ROWS.map((row) => `<tr${row.key === roleKey() ? ' data-current="true"' : ''}>
              <th scope="row">${esc(ROLES[row.key].label)}${row.key === roleKey() ? ' <span class="me-perm-you">· bạn đang xem</span>' : ''}</th>
              <td>${esc(row.yes)}</td>
              <td>${esc(row.no)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <h3 class="me-sheet-h3">Chỗ nào chỉ là ẩn UI</h3>
        <p class="me-sheet-lede">Năm chỗ dưới đây trông như quyền nhưng không phải. Ghi rõ để lần áp dụng sau không tin vào việc ẩn nút.</p>
        <ul class="me-uionly">
          ${UI_ONLY.map((row) => `<li><b>${esc(row.where)}</b><span>${esc(row.how)}</span></li>`).join('')}
        </ul>
        <p class="me-sheet-note">Chặn thật đang có: RLS hộp thư và dữ liệu cá nhân; RPC admin; gỡ sự kiện kiểm vé, hoàn tiền và tranh chấp ở server (migration 188); RLS organizer chỉ mở cột công khai — trừ lỗ hổng cột ngân hàng ghi ở trên.</p>
        <div class="me-sheet-foot">
          <button type="button" class="me-btn" data-act="permsclose">Đóng</button>
          <span class="me-quiet">Vai hiện tại: ${esc(roleMeta().label)} · bước ${lastStep}/9</span>
        </div>
      </article>
    </div>`;
  }

  /* ── schedule ────────────────────────────────────────────────────── */
  function scheduleIndex() {
    const days = weekDays(state.day);
    const dotSource = state.mode === 'mine' ? savedEvents() : EVENTS;
    const dotsOn = new Set(dotSource.map((e) => e.day));
    const saved = savedEvents();
    return `<section class="me-index" aria-label="Tuần và sự kiện đã lưu">
      <div class="me-month">
        <p class="me-kicker">${monthLabel(state.day)}</p>
        <div class="me-monthnav">
          <button type="button" data-act="shiftweek" data-n="-7" aria-label="Tuần trước">${ic('back', 16)}</button>
          <span>${weekRange(state.day)}</span>
          <button type="button" data-act="shiftweek" data-n="7" aria-label="Tuần sau">${ic('chevron', 16)}</button>
        </div>
      </div>

      <div class="me-week" role="group" aria-label="Chọn ngày">
        ${days.map((iso) => {
          const { d } = parts(iso);
          const on = iso === state.day;
          const has = dotsOn.has(iso);
          return `<button type="button" class="me-wd" data-act="day" data-day="${iso}"
            aria-pressed="${on}" ${iso === TODAY ? 'data-today="1"' : ''}
            aria-label="${longDate(iso)}${has ? ', có sự kiện' : ''}">
            <span class="me-wd-l">${WD[dow(iso)]}</span>
            <span class="me-wd-d">${d}</span>
            <span class="me-wd-dot" ${has ? '' : 'hidden'}></span>
          </button>`;
        }).join('')}
      </div>

      ${saved.length ? `<details class="me-saved">
        <summary class="me-sec-head"><h2>Đã lưu</h2><span>${saved.length} sự kiện</span><i class="me-chev" aria-hidden="true">${ic('chevron', 16)}</i></summary>
        <div class="me-rows">
          ${saved.slice(0, 3).map((ev) => `
            <button type="button" class="me-row" data-act="saved" data-id="${ev.id}" data-day="${ev.day}"
              aria-pressed="${ev.day === state.day}" aria-label="Mở ngày ${esc(ev.title)}">
              <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
              <span class="me-row-text">
                <span class="me-row-title">${esc(ev.title)}</span>
                <span class="me-row-meta">${shortDate(ev.day)} · ${ev.time} · ${esc(ev.area)} · ${esc(ev.price)}</span>
              </span>
            </button>`).join('')}
        </div>
        ${saved.length > 3 ? `<p class="me-note">+${saved.length - 3} buổi nữa. Chọn ngày có chấm để xem.</p>` : ''}
        <p class="me-note">Lưu trên mọi thiết bị. Lưu không phải vé.</p>
      </details>` : ''}
    </section>`;
  }

  function nowBar() {
    return `<div class="me-nowbar" aria-label="${NOW_TEXT}"><span>${NOW_TEXT}</span><span aria-hidden="true"></span></div>`;
  }

  /* Một kế hoạch là một dòng thời gian, không phải một tấm thẻ. Card cũ cao
     ~200 px cho mỗi sự kiện; hàng này 56–72 px, nên một ngày 6 buổi vẫn đọc
     được trong một khung. Chi tiết, .ics và trang sự kiện nằm sau nút ⋯. */
  function scheduleCard(ev, mode) {
    const saved = isSaved(ev.id);
    const discover = mode === 'discover';
    const open = state.eventId === ev.id;
    const meta = discover ? `${esc(ev.cat)} · ${esc(ev.area)} · ${esc(ev.price)}` : `${esc(ev.cat)} · ${esc(ev.area)}`;
    return `<div class="me-slot" data-saved="${saved ? '1' : '0'}">
      <span class="me-slot-time">${ev.time}</span>
      <span class="me-slot-rail" aria-hidden="true"><i></i></span>
      <article class="me-ev ${discover ? 'is-disc' : ''}">
        <button type="button" class="me-ev-main" data-act="event" data-id="${ev.id}" aria-expanded="${open}">
          <span class="me-ev-title">${esc(ev.title)}</span>
          <span class="me-ev-meta" title="${meta}">${catGlyph(ev.type)}${meta}</span>
        </button>
        ${discover ? '' : `<span class="me-ev-price">${esc(ev.price)}</span>`}
        <span class="me-ev-side">
          ${discover ? `<button type="button" class="me-ev-icon ${saved ? 'is-on' : ''}" data-act="${saved ? 'unsave' : 'save'}" data-id="${ev.id}" aria-pressed="${saved}" aria-label="${saved ? 'Bỏ lưu' : 'Lưu vào lịch'}: ${esc(ev.title)}" title="${saved ? 'Bỏ lưu' : 'Lưu vào lịch'}"><span class="me-ic" aria-hidden="true">${ic('heart', 18)}</span></button>` : ''}
          <details class="me-ev-more">
            <summary aria-label="Tuỳ chọn cho ${esc(ev.title)}" title="Tuỳ chọn">⋯</summary>
            <div class="me-ev-menu">
              <button type="button" data-act="event" data-id="${ev.id}">${open ? 'Đóng chi tiết' : 'Chi tiết trong lịch'}</button>
              ${discover
                ? `<button type="button" data-act="${saved ? 'unsave' : 'save'}" data-id="${ev.id}">${saved ? 'Bỏ lưu' : 'Lưu vào lịch banbe'}</button>`
                : `<button type="button" data-act="cal" data-id="${ev.id}">Thêm vào lịch (.ics)</button>`}
              <a href="${eventHref(ev)}" data-app="${ev.url}">${eventLinkLabel(ev, 'Trang sự kiện')} ${EXT()}</a>
            </div>
          </details>
        </span>
      </article>
    </div>`;
  }

  function scheduleLedger() {
    const zeros = lastStep === 1;
    const n = savedEvents().length;
    return `<details class="me-ledger me-fold">
      <summary><span class="me-kicker">Sổ trạng thái</span><span class="me-fold-n">Đã lưu ${n} · vé 0</span></summary>
      <ul>
        <li><span>Đã lưu</span><b>${n}</b></li>
        <li><span>Vé / đặt chỗ</span><b>0</b></li>
        <li><span>Đang giữ chỗ</span><b>0</b></li>
        <li><span>Chờ host xác nhận</span><b>0</b></li>
        <li><span>Giữ chỗ đã hết hạn</span><b>0</b><em>không lên lịch</em></li>
        <li><span>Sự kiện đã huỷ</span><b>0</b><em>rời lịch</em></li>
        <li><span>Đã hết chỗ</span><b>0</b><em>vẫn hiện, không phải vé</em></li>
      </ul>
      <p class="me-note">${zeros
        ? 'Tài khoản mới: mọi số bằng 0, đúng dữ liệu.'
        : 'Số 0 là thật: không có đặt chỗ, buổi huỷ hay buổi hết chỗ.'}</p>
    </details>`;
  }

  function scheduleAside() {
    const saved = savedEvents();
    return `<aside class="me-aside" aria-label="Tóm tắt tuần">
      <div class="ui-sec">
        <h2>Tuần này</h2>
        <span class="me-sec-meta">${saved.length} đã lưu</span>
      </div>
      <p class="me-aside-num">${saved.length}<span>sự kiện đã lưu</span></p>
      <ul class="me-aside-list">
        ${saved.map((ev) => `<li><span>${shortDate(ev.day)}</span><b>${esc(ev.title)}</b></li>`).join('')}
        <li><span>Vé sắp tới</span><b>0</b></li>
      </ul>
      ${scheduleLedger()}
      <hr class="me-aside-rule">
      <a class="me-link" href="${discoverHref()}" data-app="https://www.banbe.app/">Tìm thêm buổi khác ${EXT()}</a>
      <p class="me-note">Giờ, giá: production 27.11.2026.</p>
    </aside>`;
  }

  function scheduleRoleBlock() {
    if (isHostRole()) {
      const own = eventsOn(state.day);
      const next = own.length ? null : nextDiscoverDay(state.day);
      return `<div class="me-context" data-rol="host" aria-label="Việc host trong ngày">
        <p class="me-context-k">Host · hôm nay</p>
        <p class="me-context-t">${own.length ? `${own.length} buổi · ${own.map((ev) => ev.time).join(' & ')}` : `Không có buổi ${ownDayLabel()}`}</p>
        <p class="me-context-s">${own.length ? own.map((ev) => esc(ev.title)).join(' · ') : (next ? `Buổi gần nhất: ${shortDate(next)}.` : 'Chưa có buổi công khai sắp tới.')}</p>
        <div class="me-context-acts">
          <a href="../host/index.html?event=bunchay#b8">Mở khu vực Host</a>
          <a href="../event/index.html#b1">Xem ở cụm Sự kiện ${EXT()}</a>
        </div>
      </div>`;
    }
    if (isTeamRole()) {
      const can = {
        manager: 'Sửa việc đội, mời Lane lead và Helper',
        finance: 'Xác nhận tiền, hoàn tiền, mở cổng',
        lane: 'Quét cổng khu Bếp',
        helper: 'Quét cổng khi được giao',
      }[roleKey()];
      const cannot = {
        manager: 'Giá, nội dung, thời gian',
        finance: 'Nội dung buổi, đội',
        lane: 'Khu khác, giá, nội dung',
        helper: 'Tự nhận việc, nội dung, lời mời',
      }[roleKey()];
      return `<div class="me-context" data-rol="${roleKey()}" aria-label="Việc của đội trong ngày">
        <p class="me-context-k">Đội dự án · hôm nay</p>
        <p class="me-context-t">Việc đội</p>
        <p class="me-context-s">Được: ${esc(can)}. Không: ${esc(cannot)}.</p>
        <div class="me-context-acts">
          <a href="../host/index.html?event=bunchay#b6">Mở bàn làm việc của buổi</a>
          <a href="../event/index.html#b1">Xem buổi ${EXT()}</a>
        </div>
      </div>`;
    }
    if (isAdminRole()) {
      return `<div class="me-context" data-rol="admin" aria-label="Việc quản trị trong ngày">
        <p class="me-context-k">Quản trị · hôm nay</p>
        <p class="me-context-t">${EVENTS.length} sự kiện · 0 tranh chấp · 0 khoản chờ</p>
        <p class="me-context-s">${eventsOn(state.day).length} buổi ${ownDayLabel()}. Lịch bên dưới là lịch cá nhân của bạn.</p>
        <div class="me-context-acts">
          <a href="../host/index.html?event=bunchay#b8">Quản lý sự kiện</a>
          <button type="button" data-act="perms">Xem bảng quyền</button>
        </div>
      </div>`;
    }
    return '';
  }

  function ownDayLabel() {
    return state.day === TODAY ? 'hôm nay' : `ngày ${shortDate(state.day).split(' ').pop()}`;
  }

  /* Lịch trống của tài khoản mới: một nhân vật, hai buổi thật trong ngày, một nút đặc. */
  function emptyCalendar() {
    const picks = EVENTS.filter((ev) => ev.day === TODAY).sort((a, b) => a.time.localeCompare(b.time));
    return `<div class="me-empty me-empty-hero">
      <div data-nonla-moment="cozy" data-size="lg" data-say="Lịch còn trống. Mình tìm gì đó nhé?"></div>
      <h3>Lịch của bạn còn trống</h3>
      <p>Lưu một sự kiện, nó sẽ hiện ở đây.</p>
      <a class="me-btn me-btn-block" href="${discoverHref()}" data-app="https://www.banbe.app/">Tìm sự kiện ${FWD()}</a>
      <p class="me-picks-k">Hôm nay đang có</p>
      <div class="me-rows me-picks">
        ${picks.map((ev) => `<button type="button" class="me-row" data-act="event" data-id="${ev.id}" aria-label="Xem ${esc(ev.title)}">
          <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
          <span class="me-row-text">
            <span class="me-row-title">${esc(ev.title)}</span>
            <span class="me-row-meta">${ev.time} · ${esc(ev.area)} · ${esc(ev.price)}</span>
          </span>
          <span class="me-row-end" aria-hidden="true">${ic('chevron', 16)}</span>
        </button>`).join('')}
      </div>
    </div>`;
  }

  function schedulePane() {
    const items = state.mode === 'mine' ? savedOn(state.day) : eventsOn(state.day);
    const next = state.mode === 'mine' ? nextSavedDay(state.day) : nextDiscoverDay(state.day);
    const empty = items.length === 0;
    const mineEmpty = empty && state.mode === 'mine';
    /* A brand-new account (nothing saved at all) says empty once, with one exit. */
    const noPlans = state.mode === 'mine' && savedEvents().length === 0;
    return `<section class="me-pane" aria-label="Ngày đang xem">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">${state.day === TODAY ? 'Hôm nay' : 'Đang xem'}</p>
            <h2 class="me-pane-title">${longDate(state.day)}</h2>
            ${mineEmpty ? '' : `<p class="me-pane-sub">${empty
              ? 'Không có sự kiện công khai nào trong ngày này.'
              : `${items.length} buổi · bắt đầu ${items[0].time} · ${esc(items[0].area)}`}</p>`}
            <div class="me-seg" role="tablist" aria-label="Lịch của tôi hoặc Khám phá">
              <button type="button" class="me-seg-btn" role="tab" data-act="mode" data-mode="mine" aria-selected="${state.mode === 'mine'}">Lịch của tôi</button>
              <button type="button" class="me-seg-btn" role="tab" data-act="mode" data-mode="discover" aria-selected="${state.mode === 'discover'}">Khám phá</button>
            </div>
          </div>
          ${scheduleRoleBlock()}

          ${state.day === TODAY ? nowBar() : ''}

          ${state.eventId ? eventSheet(EV[state.eventId]) : ''}

          ${empty && noPlans ? emptyCalendar() : ''}
          ${empty && !noPlans ? `<div class="me-empty">
            <h3>${state.mode === 'mine' ? 'Ngày này còn trống' : 'Hôm nay chưa có buổi nào'}</h3>
            ${state.mode === 'mine'
              ? `<p>Lưu một sự kiện, nó sẽ hiện ở đây.</p>
                <a class="me-btn me-btn-quiet me-btn-inline" href="${discoverHref()}" data-app="https://www.banbe.app/">Tìm sự kiện ${FWD()}</a>`
              : `<p>${next ? 'Ngày có chấm là ngày có sự kiện.' : 'Chưa có sự kiện công khai sắp tới nào. Xem bản đồ hoặc quay lại sau nhé.'}</p>
                ${next
                  ? `<button type="button" class="me-link" data-act="day" data-day="${next}">Tới ${shortDate(next)} ${FWD()}</button>`
                  : `<a class="me-link" href="${discoverHref()}" data-app="https://www.banbe.app/">Mở bản đồ ${EXT()}</a>`}`}
          </div>` : ''}
          ${empty ? '' : `<div class="me-agenda">${items.map((ev) => scheduleCard(ev, state.mode)).join('')}</div>`}

          <p class="me-note">${state.mode === 'mine'
            ? 'Sự kiện đã lưu hiện trên lịch ở mọi thiết bị. Thêm vào lịch chỉ tạo file .ics trên máy bạn.'
            : 'Gợi ý khám phá là sự kiện công khai, không phải vé. Nét đứt để không lẫn với kế hoạch đã lưu.'}</p>
          <p class="me-foot">Của tôi · Lịch · dữ liệu 27.11.2026 · giá VND</p>
        </div>
        ${noPlans ? '' : scheduleAside()}
      </div>
    </section>`;
  }

  function eventSheet(ev) {
    const saved = isSaved(ev.id);
    return `<article class="sh-event" tabindex="-1" aria-label="Chi tiết ${esc(ev.title)} trong lịch">
      <div class="sh-event-head">
        <img class="sh-event-photo" src="${ev.photo}" alt="" width="84" height="84">
        <div>
          <p class="me-kicker"><span class="me-kicker-type">${catGlyph(ev.type)}${esc(ev.cat)}</span> · ${saved ? 'đã lưu' : 'gợi ý khám phá'}</p>
          <h3 class="sh-event-title">${esc(ev.title)}</h3>
          <p class="sh-event-meta">${longDate(ev.day)} · ${ev.time} · ${esc(ev.area)}</p>
        </div>
      </div>
      <dl class="sh-event-facts">
        <div><dt>Giá</dt><dd>${esc(ev.price)}</dd></div>
        <div><dt>Chỗ</dt><dd>${ev.seats}</dd></div>
        <div><dt>Giờ</dt><dd>${ev.time} GMT+7</dd></div>
        <div><dt>Host</dt><dd>${esc(ev.host)}</dd></div>
      </dl>
      <p class="sh-event-note">${esc(ev.note)}</p>
      <div class="sh-event-acts">
        ${saved
          ? `<button type="button" class="me-link" data-act="unsave" data-id="${ev.id}">Bỏ lưu</button>`
          : `<button type="button" class="me-link" data-act="save" data-id="${ev.id}"><span class="me-ic" aria-hidden="true">${ic('heart', 16)}</span> Lưu vào lịch banbe</button>`}
        <button type="button" class="me-link" data-act="cal" data-id="${ev.id}">Thêm vào lịch (.ics)</button>
        <a class="me-link" href="${eventHref(ev)}" data-app="${ev.url}">${eventLinkLabel(ev, 'Trang sự kiện')} ${EXT()}</a>
        <button type="button" class="me-link" data-act="event" data-id="${ev.id}">Đóng</button>
      </div>
      <p class="me-note">Đóng để về đúng ngày và đúng dòng. Giữ chỗ vẫn ở trang sự kiện.</p>
    </article>`;
  }

  /* ── inbox ───────────────────────────────────────────────────────── */
  function threadSnippet(th) {
    const sent = state.sent[th.id] || [];
    return sent.length ? sent[sent.length - 1].text : th.last;
  }

  function teamChannelsRow() {
    if (!(isHostRole() || isTeamRole())) return '';
    return `<div class="me-teamrow" data-rol="${roleKey()}" aria-label="Kênh đội dự án">
      <span class="me-teamrow-k">Kênh đội</span>
      <span>Zalo · Google Meet</span>
      <a class="me-teamrow-go" href="../host/index.html?event=bunchay#b6">Mở bàn làm việc của buổi ${EXT()}</a>
    </div>`;
  }

  /* The inbox used to open with a card explaining who can read it. The card
     repeated what the role band already said and pushed the first thread
     below the fold. The explanation now lives one tap/hover away, in the
     section header where the question is actually asked. */
  function inboxHead() {
    const list = threads();
    /* Ở 1194 cột chỉ còn 272 px: “2 cuộc trò chuyện · 1 chưa đọc” đẩy dấu ?
       sang tận cột giữa. Số chưa đọc đã có pill ở thanh trên và chấm ở dòng,
       nên tiêu đề chỉ giữ đếm — “2 cuộc” đọc được mà vẫn đủ chỗ. */
    const meta = state.tab === 'notifications' ? '0 thông báo' : `${list.length} cuộc trò chuyện`;
    const copy = isTeamRole()
      ? { title: 'Hộp thư cá nhân', body: 'Đội dự án không đọc hộp thư khách của host. Đây là hộp thư cá nhân của bạn; việc của đội nằm ở kênh đội và bàn làm việc của buổi.' }
      : isHostRole()
        ? { title: 'Hộp thư khách', body: 'Chỉ bạn và người nhắn đọc được hộp thư này. Trả lời trong thread với vai host; đội dự án không đọc hộp thư khách.' }
        : isAdminRole()
          ? { title: 'Hộp thư cá nhân', body: 'Việc quản trị nằm ở Tài khoản › Quản trị, không ở hộp thư khách.' }
          : { title: 'Hộp thư của bạn', body: 'Cuộc trò chuyện chỉ có khi bạn nhắn host hoặc host nhắn bạn. Không có badge tự sinh.' };
    return `<div class="ui-help-block">
      <div class="me-sec-head">
        <h2>Hộp thư</h2>
        <span class="me-sec-meta">${meta}</span>
        <button type="button" class="ui-help" data-help aria-expanded="false" aria-controls="me-inbox-help" aria-label="Giải thích hộp thư này"><span aria-hidden="true">?</span></button>
      </div>
      <div class="ui-help-panel" id="me-inbox-help" role="region" aria-label="${copy.title}" hidden>
        <div class="ui-help-head">
          <strong>${copy.title}</strong>
          <button type="button" class="ui-help-x" data-help-close aria-label="Đóng giải thích">${ic('close', 16)}</button>
        </div>
        <p>${copy.body}</p>
        ${(isHostRole() || isTeamRole()) ? `<a href="../host/index.html?event=bunchay#b6">Mở kênh đội trong bàn làm việc của buổi ${EXT()}</a>` : ''}
      </div>
    </div>`;
  }

  function inboxIndex() {
    const list = threads();
    return `<section class="me-index" aria-label="Cuộc trò chuyện">
      ${lastStep === 6 ? inlineDeleted() : ''}
      ${inboxHead()}
      <div class="me-seg" role="tablist" aria-label="Tin nhắn hoặc Thông báo">
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="messages" aria-selected="${state.tab === 'messages'}">Tin nhắn</button>
        <button type="button" class="me-seg-btn" role="tab" data-act="tab" data-tab="notifications" aria-selected="${state.tab === 'notifications'}">Thông báo</button>
      </div>
      ${state.tab === 'notifications' ? `<p class="me-empty-row">Chưa có thông báo nào. Tài khoản này không có vé, thanh toán hay hoàn tiền nào để báo.</p>` : `
      ${list.length ? `<div class="me-chips" role="group" aria-label="Lọc cuộc trò chuyện">
        <button type="button" class="me-chip" data-act="filter" data-filter="all" aria-pressed="${state.filter === 'all'}">Tất cả</button>
        <button type="button" class="me-chip" data-act="filter" data-filter="unread" aria-pressed="${state.filter === 'unread'}">Chưa đọc</button>
      </div>` : ''}
      ${lastStep === 3 ? inlineEmptyInbox() : ''}
      <div class="me-rows">
        ${list.length ? list
          .filter((th) => state.filter !== 'unread' || isUnread(th))
          .map((th) => {
            const ev = EV[th.ev];
            const unreadRow = isUnread(th);
            const active = (lastStep === 5 || returnedThread) && state.thread === th.id;
            return `<button type="button" class="me-row" data-act="thread" data-id="${th.id}"
              data-unread="${unreadRow ? '1' : '0'}" aria-pressed="${active}" aria-label="Mở cuộc trò chuyện ${esc(ev.title)}">
              <img class="me-thumb" src="${ev.photo}" alt="" width="42" height="42">
              <span class="me-row-text">
                <span class="me-row-title">${unreadRow ? '<span class="me-dot" aria-label="Chưa đọc"></span>' : ''}${esc(ev.title)}</span>
                <span class="me-row-meta">${isHostRole() ? `Khách · ${esc(ACCOUNT.name)}` : esc(ev.host)} · ${shortDate(ev.day)}</span>
                <span class="me-row-snippet">${esc(threadSnippet(th))}</span>
              </span>
              <span class="me-row-end">${th.at}</span>
            </button>`;
          }).join('')
          : (list.length ? '<p class="me-empty-row">Không có cuộc trò chuyện chưa đọc.</p>' : '')}
      </div>
      ${teamChannelsRow()}`}
    </section>`;
  }

  /* The 390 frame shows only the index column, so these two states carry their
     whole message inside it; from 834 the pane says the same thing in full. */
  function inlineEmptyInbox() {
    return `<div class="me-inline-state me-state-hero" data-only="narrow" data-kind="empty">
      <div data-nonla-moment="listening" data-size="md" data-say="Mình đang nghe. Nhắn host nhé?"></div>
      <h3>Chưa có cuộc trò chuyện nào</h3>
      <p>Nhắn host từ trang sự kiện, cuộc trò chuyện sẽ hiện ở đây.</p>
      <a class="me-btn me-btn-block" href="${discoverHref()}" data-app="https://www.banbe.app/">Xem sự kiện để nhắn host ${FWD()}</a>
    </div>`;
  }

  /* Thông báo, không phải tiêu đề: danh sách còn lại mới là nội dung chính. */
  function inlineDeleted() {
    return `<div class="me-notice" role="status" data-kind="deleted">
      <span class="me-ic" aria-hidden="true">${ic('check', 16)}</span>
      <p><b>Đã xoá 1 cuộc trò chuyện.</b> Chỉ xoá với bạn, host vẫn giữ. Họ nhắn lại thì cuộc trò chuyện hiện lại.</p>
    </div>`;
  }

  function inboxEmptyPane() {
    return `<section class="me-pane" aria-label="Hộp thư trống">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <div class="ui-sec"><h2>Cuộc trò chuyện</h2></div>
            <p class="me-pane-sub">Chưa có cuộc trò chuyện nào. Nhắn host từ trang sự kiện.</p>
          </div>
          <div class="me-empty me-empty-hero">
            <div data-nonla-moment="listening" data-size="md" data-say="Mình đang nghe. Nhắn host nhé?"></div>
            <h3>Hộp thư đang yên tĩnh</h3>
            <p>Cuộc trò chuyện chỉ có khi bạn nhắn host hoặc host nhắn bạn.</p>
            <a class="me-btn me-btn-block" href="${discoverHref()}" data-app="https://www.banbe.app/">Xem sự kiện để nhắn host ${FWD()}</a>
          </div>
        </div>
      </div>
    </section>`;
  }

  function inboxBoardPane() {
    return `<section class="me-pane" aria-label="Chưa chọn cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <div class="ui-sec"><h2>Cuộc trò chuyện</h2></div>
            <p class="me-pane-sub">Chọn một cuộc trò chuyện ở danh sách bên trái. Dùng ↑ ↓ rồi Enter.</p>
          </div>
        </div>
        ${inboxAside()}
      </div>
    </section>`;
  }

  function inboxDeletedPane() {
    return `<section class="me-pane" aria-label="Sau khi xoá một cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <div class="ui-sec"><h2>Hộp thư</h2></div>
          </div>
          ${inlineDeleted().replace('class="me-notice"', 'class="me-notice me-notice-pane"')}
          <p class="me-pane-sub">Chọn một cuộc trò chuyện ở danh sách bên trái. Dùng ↑ ↓ rồi Enter.</p>
          <ul class="me-facts">
            <li><span>Trong hộp thư của bạn</span><b>đã biến mất</b></li>
            <li><span>Với host</span><b>vẫn còn</b></li>
            <li><span>Khi host nhắn lại</span><b>hiện lại</b></li>
          </ul>
        </div>
        ${inboxAside()}
      </div>
    </section>`;
  }

  function inboxAside() {
    const list = threads();
    if (!list.length) return '';
    return `<aside class="me-aside" aria-label="Trong hộp thư">
      <div class="ui-sec">
        <h2>Trong hộp thư</h2>
      </div>
      <ul class="me-aside-list">
        ${list.map((t) => `<li class="me-aside-thread"><b>${esc(EV[t.ev].title)}</b><span>${isUnread(t) ? '<span class="me-dot" aria-label="Chưa đọc"></span>' : ''}${esc(EV[t.ev].host)} · ${shortDate(EV[t.ev].day)}</span></li>`).join('')}
      </ul>
      <hr class="me-aside-rule">
      <a class="me-link" href="${discoverHref()}" data-app="https://www.banbe.app/">Tìm sự kiện ${FWD()}</a>
    </aside>`;
  }

  function messageBlock(msg) {
    const th = THREADS.find((row) => row.id === state.thread) || THREADS[0];
    /* Cùng một thread, hai phía: thành viên thấy tin mình là “Bạn”; host thấy tin
       host là của mình. Không đổi nội dung, chỉ đổi người đang xem. */
    const mine = isHostRole() ? msg.who === 'host' : msg.who === 'me';
    const other = isHostRole() ? ACCOUNT.name : EV[th.ev].host;
    return `<div class="me-msg" data-mine="${mine ? '1' : '0'}">
      <div class="me-msg-meta"><b>${mine ? 'Bạn' : esc(other)}</b><span>${msg.at}</span></div>
      <p class="me-msg-text">${esc(msg.text)}</p>
    </div>`;
  }

  function threadBody(th) {
    const msgs = MSGS[th.ev].concat(state.sent[th.id] || []);
    /* Mỗi ngày là một nhóm: nhãn ngày sticky chỉ thuộc những tin của chính
       ngày đó. Khi sang ngày kế, nhãn cũ bị đẩy ra thay vì dính mãi trên
       đầu thread và nằm trên phần đệm cuối của bubble cũ. */
    const groups = [];
    msgs.forEach((msg) => {
      const last = groups[groups.length - 1];
      if (!last || last.day !== msg.day) groups.push({ day: msg.day, blocks: [] });
      groups[groups.length - 1].blocks.push(messageBlock(msg));
    });
    return groups.map((group) => `<div class="me-daygroup">
      <div class="me-dayrule">${group.day}</div>${group.blocks.join('')}
    </div>`).join('');
  }

  function threadAside(ev) {
    return `<aside class="me-aside" aria-label="Sự kiện của cuộc trò chuyện">
      <div class="ui-sec">
        <h2>Sự kiện</h2>
        <a class="ui-sec-action" href="${eventHref(ev)}" data-app="${ev.url}">Mở ${EXT()}</a>
      </div>
      <p class="me-aside-num">${esc(ev.price)}<span>mỗi vé</span></p>
      <ul class="me-aside-list">
        <li><span>Ngày</span><b>${shortDate(ev.day)}</b></li>
        <li><span>Giờ</span><b>${ev.time}</b></li>
        <li><span>Khu vực</span><b>${esc(ev.area)}</b></li>
        <li><span>Chỗ</span><b>${ev.seats}</b></li>
        <li><span>Đã lưu</span><b>${isSaved(ev.id) ? 'Có' : 'Không'}</b></li>
        <li><span>Vé</span><b>Chưa có</b></li>
      </ul>
    </aside>`;
  }

  function inboxThreadPane() {
    const th = THREADS.find((row) => row.id === state.thread) || THREADS[0];
    const ev = EV[th.ev];
    const who = threadWho();
    return `<section class="me-pane" aria-label="Cuộc trò chuyện">
      <div class="me-pane-grid">
        <div class="me-pane-main me-letter">
          <div class="me-pane-head">
            <div class="me-sec-head">
              <h2>Cuộc trò chuyện</h2>
              <span class="ui-chip">${esc(roleMeta().label)}</span>
            </div>
            <h2 class="me-pane-title">${esc(who)}</h2>
          </div>
          <a class="me-letter-head" href="${eventHref(ev)}" data-app="${ev.url}">
            <img src="${ev.photo}" alt="" width="48" height="48">
            <span><strong>${esc(ev.title)}</strong><small><span class="me-letter-when">${shortDate(ev.day)} · ${ev.time}</span><span class="me-letter-where">${esc(ev.area)} · ${esc(ev.price)}</span></small></span>
            <span class="me-link">Mở ${EXT()}</span>
          </a>
          <div class="me-letters">${threadBody(th)}</div>
          <form class="me-composer" data-compose="${th.id}">
            <label class="me-sr" for="me-composer-input">Viết cho ${esc(who)}</label>
            <input id="me-composer-input" name="text" placeholder="Viết cho ${esc(who)}…" autocomplete="off">
            <button type="submit">Gửi</button>
          </form>
        </div>
        ${threadAside(ev)}
      </div>
    </section>`;
  }

  function inboxPane() {
    if (state.tab === 'notifications') {
      return `<section class="me-pane" aria-label="Thông báo">
        <div class="me-pane-grid">
          <div class="me-pane-main">
            <div class="me-pane-head">
              <p class="me-kicker">Hộp thư · Thông báo</p>
              <h2 class="me-pane-title">Chưa có<br>thông báo</h2>
              <p class="me-pane-sub">Tài khoản này không có vé, thanh toán, hoàn tiền hay tranh chấp nào, nên chưa có gì để báo.</p>
            </div>
              <div class="me-empty">
              <h3>Khi có, thông báo sẽ ở đây</h3>
              <p>Vé được xác nhận, nhắc trước giờ bắt đầu, hoàn tiền đã gửi, và thay đổi từ host. Cùng một danh sách, không thêm loại mới.</p>
              <button type="button" class="me-link" data-act="tab" data-tab="messages">Về Tin nhắn ${FWD()}</button>
            </div>
            
          </div>
          ${inboxAside()}
        </div>
      </section>`;
    }
    if (lastStep === 3) return inboxEmptyPane();
    if (lastStep === 6) return inboxDeletedPane();
    if (lastStep === 5) return inboxThreadPane();
    return inboxBoardPane();
  }

  /* ── account ─────────────────────────────────────────────────────── */
  const initialOf = (name) => (name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  function accountTabs() {
    /* Team không có tab Tổ chức; admin có tab Quản trị thay cho tab Tổ chức.
       Đây là lớp vai nhìn thấy được, không phải chỉ ẩn một hàng. */
    if (isTeamRole()) {
      return `<p class="me-tab-absence">Vai này chỉ có phần Cá nhân, không có phần Host riêng.</p>`;
    }
    if (isAdminRole()) {
      return `<div class="me-seg" role="tablist" aria-label="Cá nhân hoặc Quản trị">
        <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="personal" aria-selected="${acctTab() === 'personal'}">Cá nhân</button>
        <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="admin" aria-selected="${acctTab() === 'admin'}">Quản trị</button>
      </div>`;
    }
    return `<div class="me-seg" role="tablist" aria-label="Host hoặc Cá nhân">
      <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="host" aria-selected="${acctTab() === 'host'}">Host</button>
      <button type="button" class="me-seg-btn" role="tab" data-act="accounttab" data-tab="personal" aria-selected="${acctTab() === 'personal'}">Cá nhân</button>
    </div>`;
  }

  function hostingGroup() {
    if (isTeamRole()) {
      const meta = roleMeta();
      return `<div class="me-group" data-rol="team">
        <h2>Host</h2>
        <div class="me-locked" role="note">
          <b>Bạn không tạo hay sửa sự kiện</b>
          <span>Chỉ Host của buổi được sửa nội dung, giá và thời gian. Quyền của bạn nằm trong dự án.</span>
        </div>
        <p class="me-note">Nút không bị mờ đi rồi im lặng: hàng này nói rõ vì sao không có, và mở đúng chỗ bạn có việc.</p>
      </div>`;
    }
    if (isHostRole() || isAdminRole()) {
      return `<div class="me-group" data-rol="${roleKey()}">
        <h2>Host</h2>
        ${isAdminRole()
          ? line({ label: 'Sự kiện toàn hệ thống', sub: 'Bốn buổi trong bộ dữ liệu, hai buổi hôm nay', end: '4 buổi' })
          : line({ label: 'Sự kiện của tôi', sub: 'Bốn buổi của Nhà Chung, hai buổi hôm nay', end: '4 buổi' })}
        ${line({ label: 'Đội dự án', sub: 'Manager, Finance, Lane lead, Helper', end: `${HOST_TEAM} người` })}
        ${line({ label: 'Tiền & cửa vào', sub: 'Khoản chờ xác nhận, hoàn tiền, check-in', end: '0 khoản' })}
        ${line({ label: 'Báo cáo', sub: 'Số liệu của Host', end: 'chevron' })}
        <a class="me-link" href="../host/index.html?event=bunchay#b8">Mở khu vực Host</a>
      </div>`;
    }
    return `<div class="me-group" data-rol="member">
      <h2>Host</h2>
      <button type="button" class="me-line" data-act="role" data-role="host">
        <span class="me-line-text"><span class="me-line-label">Bắt đầu làm Host</span><span class="me-line-sub">Miễn phí, tắt lúc nào cũng được. Đổi sang vai Host để xem phần này.</span></span>
        <span class="me-line-end">Xem vai Host ${ic('chevron', 16)}</span>
      </button>
      <p class="me-note">Bạn chưa có sự kiện nào. Đây là lời mời, không phải tab đang khoá.</p>
    </div>`;
  }

  function teamProjectBlock() {
    if (!isTeamRole()) return '';
    const caps = {
      manager: 'Việc đội, lời mời · không sửa giá',
      finance: 'Tiền vào, cửa vào · hoàn tiền cần Host duyệt',
      lane: 'Quét cổng khu được giao · không sửa giá',
      helper: 'Xem, quét cổng khi được cấp · không sửa gì',
    }[roleKey()];
    return `<div class="me-group" data-rol="team" aria-label="Dự án bạn ở">
      <h2>Dự án bạn ở</h2>
      <div class="me-project">
        <p class="me-kicker">Bữa Chay Sân Gạch · 28.11 · 18:30</p>
        <b>Đội Nhà Chung</b>
        <ul class="me-facts">
          <li><span>Lane</span><b>Host giao trong bàn làm việc của buổi</b></li>
          <li><span>Quyền</span><b>${esc(caps)}</b></li>
          <li><span>Kênh đội</span><b>2 kênh mẫu</b></li>
        </ul>
        <a class="me-link" href="../host/index.html?event=bunchay#b6">Mở bàn làm việc của buổi</a>
      </div>
      <p class="me-note">Đội dự án vào dự án qua bàn làm việc của buổi, không qua hộp thư khách hay tab Host. Bật "Dải vai" trên thanh stage để đổi vai và so.</p>
    </div>`;
  }

  const ADMIN_ROWS = [
    ['Duyệt & kiểm duyệt', 'Sự kiện chờ duyệt, báo cáo vi phạm', '0 mục'],
    ['Đội ngũ quản trị', 'Lời mời và quyền admin', '0 lời mời'],
    ['Quản lý sự kiện', 'Gỡ, khôi phục, lý do và lịch sử', '4 buổi'],
    ['Số liệu & báo cáo', 'Số liệu toàn hệ thống', 'chưa có'],
    ['Công tắc tính năng', 'Bật tắt tính năng theo nhóm', 'mở'],
    ['Tài khoản thử nghiệm', 'Tìm, kiểm tra, xoá tài khoản TEST', 'mở'],
    ['Hướng dẫn quản trị', 'Cách xử lý tranh chấp và gỡ sự kiện', 'mở'],
  ];

  function adminGroup() {
    if (!isAdminRole()) return '';
    return `<div class="me-group" data-rol="admin" aria-label="Quản trị">
      <h2>Quản trị</h2>
      ${ADMIN_ROWS.map(([label, sub, end]) => line({ label, sub, end })).join('')}
      <p class="me-note">Bảy hàng này là chuỗi thật của Account.jsx. Chúng chỉ hiện khi accountType = admin; mỗi việc bên trong gọi RPC admin. Ẩn tab không phải là quyền.</p>
    </div>`;
  }

  function accountIndexAdmin() {
    return `<section class="me-index" aria-label="Quản trị">
      <div class="me-id" data-role="admin">
        <span class="me-monogram" aria-hidden="true" data-photo="0">${initialOf(ACCOUNT.name)}</span>
        <span>
          <span class="me-name">${esc(ACCOUNT.name)}</span>
          <span class="me-role">Quản trị banbe</span>
          <span class="me-email">${esc(ACCOUNT.email)}</span>
        </span>
      </div>
      ${accountTabs()}
      <div class="me-tiles me-tiles-4">
        <button type="button" class="me-tile" data-act="flash" data-msg="Không có mục nào chờ duyệt trong bộ dữ liệu này."><b>0</b><span>Chờ duyệt</span></button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Không có lời mời quản trị nào đang chờ."><b>0</b><span>Lời mời admin</span></button>
        <button type="button" class="me-tile" data-act="nav" data-step="2"><b>${EVENTS.length}</b><span>Sự kiện</span></button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Không có tranh chấp nào đang mở."><b>0</b><span>Tranh chấp</span></button>
      </div>
      ${adminGroup()}
      <p class="me-note">Admin vẫn có hồ sơ cá nhân và lịch riêng. Tab Quản trị không thay tab Cá nhân; nó đứng cạnh.</p>
    </section>`;
  }

  function accountPaneAdmin() {
    return `<section class="me-pane" aria-label="Quản trị">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Quản trị</p>
            <h2 class="me-pane-title">Quản trị</h2>
            <p class="me-pane-sub">Toàn hệ thống · gỡ có điều kiện · mọi việc đều gọi RPC admin, không chỉ ẩn nút.</p>
          </div>
          <h3 class="me-h3">Số thật của bộ dữ liệu</h3>
          <ul class="me-facts">
            <li><span>Sự kiện toàn hệ thống</span><b>${EVENTS.length}</b></li>
            <li><span>Gỡ đang chặn</span><b>0</b></li>
            <li><span>Tranh chấp mở</span><b>0</b></li>
            <li><span>Khoản chờ xác nhận</span><b>0</b></li>
            <li><span>Tài khoản thử nghiệm</span><b class="me-absent">chưa đếm</b></li>
          </ul>
          <h3 class="me-h3">Bảy việc quản trị</h3>
          <div class="me-rows">
            ${ADMIN_ROWS.map(([label, sub, end]) => line({ label, sub, end })).join('')}
          </div>
          <h3 class="me-h3">Chỗ chỉ là ẩn UI</h3>
          <p class="me-quiet">Tab Quản trị chỉ hiện khi accountType = admin. Gỡ thật kiểm vé, hoàn tiền và tranh chấp ở server; nhưng cột ngân hàng của organizer đang đọc được bằng anon key (note 48) — đó là chỗ ẩn UI không đủ.</p>
          <button type="button" class="me-link" data-act="perms">Mở bảng quyền đầy đủ ${FWD()}</button>
          <p class="me-foot">Của tôi · Tài khoản · Quản trị · 0 mục chờ</p>
        </div>
        <aside class="me-aside" aria-label="Tóm tắt quản trị">
          <div class="ui-sec"><h2>Tóm tắt</h2><span class="me-sec-meta">quản trị</span></div>
          <p class="me-aside-num">0<span>mục chờ xử lý</span></p>
          <ul class="me-aside-list">
            <li><span>Chờ duyệt</span><b>0</b></li>
            <li><span>Tranh chấp</span><b>0</b></li>
            <li><span>Gỡ đang chặn</span><b>0</b></li>
            <li><span>Sự kiện</span><b>${EVENTS.length} buổi</b></li>
          </ul>
          <p class="me-note">Con số đếm từ bộ dữ liệu thật của cụm, không phải badge mẫu.</p>
          <hr class="me-aside-rule">
          <a class="me-link" href="../host/index.html?event=bunchay#b8">Quản lý sự kiện</a>
        </aside>
      </div>
    </section>`;
  }

  function accountRoleLine() {
    if (isAdminRole()) return 'Quản trị banbe';
    if (isTeamRole()) return 'Đội dự án · Nhà Chung';
    if (isHostRole()) return 'Host · Nhà Chung';
    return 'Tài khoản cá nhân';
  }

  function accountIndexSparse() {
    return `<section class="me-index" aria-label="Tài khoản">
      <div class="me-id">
        <span class="me-monogram" aria-hidden="true" data-photo="0">${initialOf(ACCOUNT.name)}</span>
        <span>
          <span class="me-name">${esc(ACCOUNT.name)}</span>
          <span class="me-role">${esc(accountRoleLine())}</span>
          <span class="me-email">${esc(ACCOUNT.email)}</span>
        </span>
      </div>
      ${accountTabs()}

      <div class="me-tiles">
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có vé nào. Hai sự kiện đã lưu không phải là đặt chỗ.">
          <b>0</b><span>Vé sắp tới</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="1">
          <b>${savedIds().length}</b><span>Đã lưu</span>
        </button>
        <button type="button" class="me-tile" data-act="nav" data-step="4">
          <b>${THREADS.length}</b><span>Cuộc trò chuyện</span>
        </button>
      </div>

      ${inlineMissing()}
      ${isGuestRole() ? '' : `<button type="button" class="me-line me-quick" data-act="jump" data-target="me-settings">
        <span class="me-line-text"><span class="me-line-label">Cài đặt</span><span class="me-line-sub">Thông báo, giao diện, ngôn ngữ, riêng tư</span></span>
        <span class="me-line-end">${ic('chevron', 16)}</span>
      </button>`}
      ${teamProjectBlock()}
      ${adminGroup()}
      ${hostingGroup()}

      <div class="me-group">
        <h2>Hoạt động</h2>
        ${line({ label: 'Đang theo dõi', sub: 'Host và người tổ chức bạn theo', end: 'chưa có', msg: 'Bạn chưa theo dõi host nào.' })}
        ${line({ label: 'Đội sự kiện', sub: 'Lời mời và thành viên', end: 'chưa có', msg: 'Bạn chưa ở đội sự kiện nào.' })}
        ${line({ label: 'Năm của bạn trên banbe', sub: 'Số liệu cá nhân', end: 'chưa có', msg: 'Năm nay chưa đủ buổi để tổng kết.' })}
      </div>

      <div class="me-group" id="me-settings">
        <h2>Cài đặt</h2>
        ${line({ label: 'Hồ sơ & đăng nhập', sub: 'Tên, số điện thoại, mật khẩu', end: 'chevron' })}
        ${line({ label: 'Tùy chọn thông báo', sub: 'Đẩy, email thứ Năm, nhắc 24 giờ', end: '1 bật', act: 'prefs', active: state.accountDetail })}
        ${line({ label: 'Gợi ý Dành cho bạn', sub: 'Sở thích và mục tiêu', end: 'chevron' })}
        ${line({ label: 'Giao diện', sub: 'Sáng hoặc Tối', end: 'Sáng' })}
        ${line({ label: 'Phông chữ & hiển thị khác', sub: 'Phông chữ: Be Vietnam Pro', end: 'chevron' })}
        ${line({ label: 'Ngôn ngữ', sub: 'Tiếng Việt', end: 'VI' })}
        ${line({ label: 'Quyền riêng tư & bảo mật', sub: 'Face ID, người bị chặn, xoá tài khoản', end: 'chevron' })}
      </div>

      <div class="me-group">
        <h2>Hỗ trợ</h2>
        ${line({ label: 'Hướng dẫn', sub: 'Cách đặt chỗ, huỷ, hoàn tiền', end: 'chevron' })}
        ${line({ label: 'Hỏi & Đáp', sub: 'Câu hỏi thường gặp', end: 'chevron' })}
        ${line({ label: 'Điều khoản & chính sách', sub: 'Bản hiện hành', end: 'chevron' })}
      </div>
      <p class="me-note">Chưa có ảnh, số điện thoại hay handle. Không hiện ô xám thay cho dữ liệu thiếu.</p>
    </section>`;
  }

  /* Hồ sơ còn thiếu: mỗi chỗ trống là một hàng bấm được, kèm tiến độ. */
  const GAPS = [
    { key: 'photo', label: 'Ảnh đại diện', act: 'Thêm ảnh', msg: 'Thêm ảnh sẽ mở thư viện ảnh trên máy bạn.' },
    { key: 'handle', label: 'Handle', act: 'Đặt handle', msg: 'Handle là tên ngắn để bạn bè tìm thấy bạn.' },
    { key: 'phone', label: 'Số điện thoại', act: 'Thêm số', msg: 'Số điện thoại giúp host liên lạc khi cần.' },
  ];
  const PROFILE_TOTAL = 5;
  const PROFILE_DONE = PROFILE_TOTAL - GAPS.length;
  function gapRows() {
    return GAPS.map((g) => `<button type="button" class="me-gap" data-act="flash" data-msg="${esc(g.msg)}">
      <span class="me-gap-label">${g.label}</span>
      <span class="me-gap-act">${g.act} ${ic('chevron', 16)}</span>
    </button>`).join('');
  }
  function inlineMissing() {
    return `<div class="me-inline-state me-profile-card" data-only="narrow" data-kind="missing">
      <div class="me-profile-head">
        <h3>Hoàn thiện hồ sơ</h3>
        <span class="me-profile-n">${PROFILE_DONE}/${PROFILE_TOTAL}</span>
      </div>
      <div class="me-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${PROFILE_TOTAL}" aria-valuenow="${PROFILE_DONE}" aria-label="Hồ sơ đã hoàn thiện"><i style="width:${PROFILE_DONE / PROFILE_TOTAL * 100}%"></i></div>
      ${gapRows()}
    </div>`;
  }

  function accountIndexHost() {
    return `<section class="me-index" aria-label="Tài khoản Host">
      <div class="me-id" data-host="1">
        <span class="me-monogram" aria-hidden="true" data-photo="0">${initialOf(ACCOUNT.name)}</span>
        <span>
          <span class="me-name">${esc(ACCOUNT.name)}</span>
          <span class="me-role">Host · Nhà Chung</span>
        </span>
      </div>
      ${accountTabs()}

      <button type="button" class="me-line me-hostmode" data-act="flash" data-msg="Chế độ Host đang bật. Bạn có thể tắt lúc nào cũng được." role="switch" aria-checked="true">
        <span class="me-line-text">
          <span class="me-line-label">Chế độ Host</span>
          <span class="me-line-sub">Đang bật. Tắt lúc nào cũng được.</span>
        </span>
        <span class="me-switch" aria-hidden="true"><i></i></span>
      </button>

      <button type="button" class="me-line me-quick" data-act="flash" data-msg="Khách thấy tên này trên mọi trang sự kiện của bạn.">
        <span class="me-line-text"><span class="me-line-label">Tên Host</span><span class="me-line-sub">${HOST_FALLBACK}. Khách thấy tên này.</span></span>
        <span class="me-line-end me-line-cta">Sửa ${ic('chevron', 16)}</span>
      </button>

      <p class="me-kicker me-hosting-k">Host</p>
      <div class="me-tiles me-tiles-4">
        <button type="button" class="me-tile" data-act="flash" data-msg="${HOST_EVENTS} sự kiện của Nhà Chung, ${hostToday().length} buổi diễn ra hôm nay.">
          <b>${HOST_EVENTS}</b><span>Sự kiện</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Chưa có khoản nào cần xác nhận.">
          <b>0</b><span>Nhận tiền</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="${HOST_TEAM} người trong đội Bữa Chay Sân Gạch: Manager, Finance, Lane lead, Helper.">
          <b>${HOST_TEAM}</b><span>Đội ngũ</span>
        </button>
        <button type="button" class="me-tile" data-act="flash" data-msg="Báo cáo mở khi có vé đầu tiên được bán.">
          <b class="me-tile-text">Xem</b><span>Báo cáo</span>
        </button>
      </div>

      ${inlineHost()}

      <div class="me-group">
        <h2>Công cụ Host</h2>
        ${line({ label: 'Khảo sát & ý tưởng sự kiện', sub: 'Hỏi khách muốn gì trước khi mở bán', end: 'chưa có' })}
        ${line({ label: 'Đăng story', sub: 'Thêm chữ và liên kết, sửa hoặc xóa sau khi đăng', end: 'chưa có' })}
        ${line({ label: 'Hoàn tiền', sub: 'Yêu cầu và trạng thái', end: 'chưa có' })}
        ${line({ label: 'Hoá đơn & biên nhận đã phát hành', sub: 'Chứng từ của khách', end: 'chưa có' })}
        ${line({ label: 'Tài khoản nhận tiền', sub: 'Nơi khách chuyển khoản', end: 'chưa có' })}
      </div>
      <p class="me-note">Bốn ô lấy từ hostTiles: “Sự kiện”, “Nhận tiền”, “Đội ngũ”, “Báo cáo”. Ô nào không có số thì ghi “chưa có”, không để badge rỗng.</p>
    </section>`;
  }

  /* The Host cluster exists in this prototype; keep the hand-off local. */
  function appLink(label) {
    return `<a class="me-link me-app-link" href="../host/index.html#b1">${label}</a>`;
  }

  function inlineHost() {
    const today = hostToday();
    return `<div class="me-inline-state me-host-today" data-only="narrow" data-kind="host">
      <p class="me-kicker">Hôm nay · ${today.length} buổi</p>
      ${today.map((ev) => `<p class="me-host-ev"><b>${ev.time}</b><span>${esc(ev.title)}</span><em>${esc(ev.area)}</em></p>`).join('')}
      ${appLink(`Mở khu vực Host ${FWD()}`)}
    </div>`;
  }

  function accountIndexGuest() {
    return `<section class="me-index" aria-label="Tài khoản khách">
      <div class="me-id" data-guest="1">
        <span class="me-monogram" aria-hidden="true" data-guest-av="1">${ic('account', 22)}</span>
        <span>
          <span class="me-name">Khách</span>
          <span class="me-role">Chưa đăng nhập</span>
        </span>
      </div>

      ${inlineGuest()}

      <div class="me-group">
        <h2>Cần đăng nhập</h2>
        ${line({ label: 'Vé & đặt chỗ', sub: 'Cần tài khoản', end: 'chưa có' })}
        ${line({ label: 'Hộp thư', sub: 'Cần tài khoản', end: 'chưa có' })}
        ${line({ label: 'Lịch của tôi', sub: 'Cần tài khoản', end: 'chưa có' })}
      </div>
      <p class="me-note">Khách vẫn xem được Khám phá, Bản đồ, trang sự kiện, Tìm kiếm và Duyệt theo loại. Chỉ bốn thứ cá nhân này cần đăng nhập.</p>
    </section>`;
  }

  function inlineGuest() {
    return `<div class="me-inline-state me-state-hero" data-only="narrow" data-kind="guest">
      <div data-nonla-moment="wink" data-size="md" data-say="Vào cùng mình nhé!"></div>
      <h3>Tài khoản của bạn</h3>
      <p>Đăng nhập để xem vé, tin nhắn, lịch và cài đặt. Supper club, triển lãm, nhạc và pop-up quanh bạn vẫn xem tự do.</p>
      <div class="me-guest-acts">
        <a class="me-btn me-btn-block" href="../onboarding/index.html#b8">Đăng nhập</a>
        <a class="me-btn me-btn-quiet me-btn-block" href="${discoverHref()}">Xem tiếp Khám phá ${FWD()}</a>
      </div>
    </div>`;
  }

  function line({ label, sub, end, act, msg, active }) {
    if (act === 'prefs') {
      return `<button type="button" class="me-line" data-act="prefs" aria-current="${active ? 'true' : 'false'}">
        <span class="me-line-text"><span class="me-line-label">${label}</span><span class="me-line-sub">${sub}</span></span>
        <span class="me-line-end">${end || ''} ${ic('chevron', 16)}</span>
      </button>`;
    }
    return `<button type="button" class="me-line" data-act="flash" data-msg="${esc(msg || '')}">
      <span class="me-line-text"><span class="me-line-label">${label}</span><span class="me-line-sub">${sub}</span></span>
      <span class="me-line-end">${end === 'chevron' ? ic('chevron', 16) : (end || '')}</span>
    </button>`;
  }

  function fieldRows() {
    const add = (g) => `<button type="button" class="me-add" data-act="flash" data-msg="${esc(g.msg)}">${g.act}</button>`;
    return `<ul class="me-facts me-facts-fields">
      <li><span>Ảnh đại diện</span>${add(GAPS[0])}</li>
      <li><span>Tên hiển thị</span><b>${esc(ACCOUNT.name)}</b></li>
      <li><span>Handle</span>${add(GAPS[1])}</li>
      <li><span>Email</span><b>${esc(ACCOUNT.email)}</b></li>
      <li><span>Số điện thoại</span>${add(GAPS[2])}</li>
    </ul>`;
  }

  function accountPaneSparse() {
    return `<section class="me-pane" aria-label="Tài khoản">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Cá nhân</p>
            <h2 class="me-pane-title">${esc(ACCOUNT.name)}</h2>
            <p class="me-pane-sub">${esc(accountRoleLine())} · 1 tài khoản · chưa có ảnh, chưa có handle</p>
          </div>

          <h3 class="me-h3">Hồ sơ · ${PROFILE_DONE}/${PROFILE_TOTAL}</h3>
          ${fieldRows()}
          <p class="me-note">Ảnh không có thì app rơi về chữ lồng trên nền clay, không hiện ô trống. Tên không có thì rơi về phần trước @ của email, rồi “Bạn”. Ở fixture này chỉ có tên.</p>

          ${state.host ? `<h3 class="me-h3">Thẻ Host</h3>
          <div class="me-hostcard">
            <span class="me-monogram" aria-hidden="true" data-wide="1" data-photo="0">${initialOf(HOST_FALLBACK)}</span>
            <span class="me-hostcard-text">
              <b>${HOST_FALLBACK}</b>
              <small>Host · chưa có ảnh bìa</small>
            </span>
          </div>` : ''}

          <p class="me-note">Mục “Đang chờ bạn” không có: không vé, không thanh toán, không hoàn tiền, không tranh chấp. Không giữ chỗ bằng badge.</p>
          <p class="me-foot">Của tôi · Tài khoản · một tài khoản thật, không ảnh mẫu</p>
        </div>
        ${accountAsideSparse()}
      </div>
    </section>`;
  }

  function accountAsideSparse() {
    return `<aside class="me-aside" aria-label="Tóm tắt">
      <div class="ui-sec"><h2>Tóm tắt</h2><span class="me-sec-meta">cá nhân</span></div>
      <ul class="me-aside-list">
        <li><span>Đã lưu</span><b>${savedIds().length} sự kiện</b></li>
        <li><span>Cuộc trò chuyện</span><b>${THREADS.length}</b></li>
        <li><span>Vé</span><b>0</b></li>
        <li><span>Thông báo</span><b>0</b></li>
        <li><span>Ảnh đại diện</span><b class="me-absent">chưa có</b></li>
        <li><span>Handle</span><b class="me-absent">chưa có</b></li>
      </ul>
      <p class="me-note">Không có số nào được thêm cho đẹp. Trống thì ghi trống.</p>
      <hr class="me-aside-rule">
      <p class="me-kicker">Đi tiếp</p>
      <a class="me-link" href="${discoverHref()}" data-app="https://www.banbe.app/">Khám phá sự kiện ${FWD()}</a>
      ${state.host ? `<br>${appLink(`Khu vực host ${FWD()}`)}` : ''}
    </aside>`;
  }

  function accountPaneGuest() {
    return `<section class="me-pane" aria-label="Khách">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Khách</p>
            <h2 class="me-pane-title">Chưa<br>đăng nhập</h2>
            <p class="me-pane-sub">Không có hồ sơ, vé hay hộp thư để hiện. Đây là chỗ app mời đăng nhập, không phải chỗ giả vờ có dữ liệu.</p>
          </div>

          <div class="me-welcome">
            <p class="me-welcome-k">Chào mừng</p>
            <h3>Tìm những buổi gặp gỡ nhỏ đáng để đi</h3>
            <p>Supper club, triển lãm, nhạc và pop-up quanh bạn. Giữ chỗ chỉ trong vài chạm.</p>
            <div class="me-welcome-acts">
              <a class="me-btn" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Khám phá sự kiện ${FWD()}</a>
              <a class="me-btn me-btn-quiet" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Tạo tài khoản</a>
              <a class="me-link" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Đã có tài khoản? Đăng nhập</a>
            </div>
          </div>

          <div class="me-prompt" role="group" aria-label="Hộp xin đăng nhập thật">
            <div data-nonla-moment="wink" data-size="md" data-say="Vào cùng mình nhé!"></div>
            <p class="me-dialog-k">Cần đăng nhập</p>
            <h3>Tài khoản của bạn</h3>
            <p>Đăng nhập để xem vé, tin nhắn, lịch và cài đặt của bạn.</p>
            <ul class="me-benefits">
              <li><span aria-hidden="true">${ic('heart', 16)}</span>Lưu sự kiện, xem lại trên mọi thiết bị</li>
              <li><span aria-hidden="true">${ic('tag', 16)}</span>Giữ chỗ trong vài giây, nhận vé QR</li>
              <li><span aria-hidden="true">${ic('inbox', 16)}</span>Nhắn trực tiếp cho host</li>
            </ul>
            <div class="me-prompt-acts">
              <a class="me-btn" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Tiếp tục</a>
              <a class="me-btn me-btn-quiet" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Đăng nhập</a>
            </div>
            <a class="me-btn me-btn-quiet" href="${discoverHref()}" data-app="https://www.banbe.app/">Xem tiếp Khám phá ${FWD()}</a>
            <p class="me-exit-note">“Tiếp tục” = tạo tài khoản; “Đăng nhập” = đăng nhập; “Để sau” không chặn gì. Ba lựa chọn thật, không ngõ cụt.</p>
          </div>

          <p class="me-note">Hai màn thật đặt cạnh nhau cho bước này: lời chào (màn đầu của khách) và hộp xin đăng nhập (khi khách chạm vào Của tôi). Không có màn mới nào được vẽ.</p>
          <p class="me-foot">Của tôi · Khách · chưa đăng nhập</p>
        </div>
        ${accountAsideGuest()}
      </div>
    </section>`;
  }

  function accountAsideGuest() {
    return `<aside class="me-aside" aria-label="Vì sao trống">
      <p class="me-kicker">Vì sao trống</p>
      <p class="me-aside-num">0<span>dữ liệu cá nhân</span></p>
      <ul class="me-aside-list">
        <li><span>Đăng nhập</span><b>Chưa</b></li>
        <li><span>Vé</span><b>chưa có</b></li>
        <li><span>Hộp thư</span><b>chưa có</b></li>
        <li><span>Lịch</span><b>chưa có</b></li>
        <li><span>Hồ sơ</span><b>chưa có</b></li>
      </ul>
      <p class="me-note">Khách chỉ đọc Khám phá, Bản đồ, trang sự kiện, Tìm kiếm và Duyệt theo loại. Đây là giới hạn thật, không phải lỗi.</p>
      <hr class="me-aside-rule">
      <a class="me-link" href="../onboarding/index.html" data-app="https://www.banbe.app/welcome">Màn chào đầy đủ ${FWD()}</a>
    </aside>`;
  }

  function accountPaneHost() {
    return `<section class="me-pane" aria-label="Host">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Host</p>
            <h2 class="me-pane-title">${HOST_FALLBACK}</h2>
            <p class="me-pane-sub">${esc(ACCOUNT.name)} · Host · ${HOST_EVENTS} sự kiện · ${HOST_TEAM} người trong đội</p>
          </div>

          <h3 class="me-h3">Hồ sơ Host</h3>
          <div class="me-hostcard">
            <span class="me-monogram" aria-hidden="true" data-wide="1" data-photo="0">${initialOf(HOST_FALLBACK)}</span>
            <span class="me-hostcard-text">
              <b>${HOST_FALLBACK}</b>
              <small>Thêm ảnh bìa và vài dòng giới thiệu để khách biết bạn là ai.</small>
            </span>
          </div>

          <h3 class="me-h3">Bốn mục của Host</h3>
          <ul class="me-facts">
            <li><span>Sự kiện</span><b>${HOST_EVENTS}</b></li>
            <li><span>Nhận tiền</span><b>0 khoản</b></li>
            <li><span>Đội ngũ</span><b>${HOST_TEAM} người</b></li>
            <li><span>Báo cáo</span><b>mở khi có vé bán</b></li>
          </ul>

          <h3 class="me-h3">Công cụ Host</h3>
          <div class="me-rows">
            ${line({ label: 'Khảo sát & ý tưởng sự kiện', sub: 'Hỏi khách muốn gì trước khi mở bán', end: 'chưa có' })}
            ${line({ label: 'Đăng story', sub: 'Thêm chữ và liên kết, sửa hoặc xóa sau khi đăng', end: 'chưa có' })}
            ${line({ label: 'Hoàn tiền', sub: 'Yêu cầu và trạng thái', end: 'chưa có' })}
            ${line({ label: 'Hoá đơn & biên nhận đã phát hành', sub: 'Chứng từ của khách', end: 'chưa có' })}
            ${line({ label: 'Tài khoản nhận tiền', sub: 'Nơi khách chuyển khoản', end: 'chưa có' })}
          </div>
          
        </div>
        ${accountAsideHost()}
      </div>
    </section>`;
  }

  function accountAsideHost() {
    return `<aside class="me-aside" aria-label="Tóm tắt host">
      <div class="ui-sec"><h2>Tóm tắt</h2><span class="me-sec-meta">host</span></div>
      <ul class="me-aside-list">
        <li><span>Sự kiện</span><b>${HOST_EVENTS}</b></li>
        <li><span>Hôm nay</span><b>${hostToday().length} buổi</b></li>
        <li><span>Đội ngũ</span><b>${HOST_TEAM}</b></li>
        <li><span>Khoản chờ xác nhận</span><b>0</b></li>
        <li><span>Tên Host</span><b>“${HOST_FALLBACK}”</b></li>
      </ul>
      <hr class="me-aside-rule">
      ${appLink(`Mở khu vực Host ${FWD()}`)}
    </aside>`;
  }

  function prefsPane() {
    return `<section class="me-pane" aria-label="Tùy chọn thông báo">
      <div class="me-pane-grid">
        <div class="me-pane-main">
          <div class="me-pane-head">
            <p class="me-kicker">Tài khoản · Cài đặt</p>
            <h2 class="me-pane-title">Thông báo</h2>
            <p class="me-pane-sub">Bốn công tắc thông báo.</p>
          </div>
          <div class="me-prefs">
            ${PREFS.map((pref) => `
              <button type="button" class="me-pref" data-act="pref" data-key="${pref.key}" role="switch" aria-checked="${state.prefs[pref.key]}">
                <span class="me-pref-text">
                  <span class="me-pref-label">${pref.label}</span>
                  <span class="me-pref-sub">${pref.sub}</span>
                </span>
                <span class="me-switch" aria-hidden="true"><i></i></span>
              </button>`).join('')}
          </div>
          <p class="me-note">Nhắc 24 giờ đang bật cho vé đã xác nhận. Email thứ Năm đang tắt. Thông báo đẩy cần bạn cho phép trên thiết bị.</p>
          <p class="me-note">Bản dựng không gửi thông báo, không ghi vào tài khoản. Công tắc chỉ đổi trong phiên này.</p>
          <p class="me-foot">Của tôi · Tài khoản · Thông báo · bốn công tắc có thật</p>
        </div>
        ${accountAsideSparse()}
      </div>
    </section>`;
  }

  function accountIndex() {
    if (isGuestRole()) return accountIndexGuest();
    if (isAdminRole()) return acctTab() === 'admin' ? accountIndexAdmin() : accountIndexSparse();
    if (isHostRole() && acctTab() === 'host') return accountIndexHost();
    return accountIndexSparse();
  }

  function accountPane() {
    if (isGuestRole()) return accountPaneGuest();
    if (isAdminRole() && acctTab() === 'admin') return accountPaneAdmin();
    if (state.accountDetail) return prefsPane();
    if (isHostRole() && acctTab() === 'host') return accountPaneHost();
    return accountPaneSparse();
  }

  /* ── paint ───────────────────────────────────────────────────────── */
  function captureScroll() {
    return {
      scroll: root.querySelector('.me-scroll')?.scrollTop || 0,
      index: root.querySelector('.me-index')?.scrollTop || 0,
      pane: root.querySelector('.me-pane')?.scrollTop || 0,
    };
  }
  function restoreScroll(snap) {
    const scroll = root.querySelector('.me-scroll');
    if (scroll) scroll.scrollTop = snap.scroll;
    const index = root.querySelector('.me-index');
    if (index) index.scrollTop = snap.index;
    const pane = root.querySelector('.me-pane');
    if (pane) pane.scrollTop = snap.pane;
  }

  function bodyHtml() {
    if (screen === 'account') {
      if (isGuestRole()) return accountIndexGuest() + accountPaneGuest();
      return accountIndex() + accountPane();
    }
    if (isGuestRole()) {
      /* Lịch ở 390 vẫn hiện cả cột mục lục lẫn tờ đọc, nên cổng chỉ nằm ở tờ đọc.
         Hộp thư thì 390 chỉ hiện mục lục, phải mang lời mời ở đó. */
      return screen === 'schedule' ? guestGatePane('schedule') : guestGateIndex('inbox') + guestGatePane('inbox');
    }
    if (screen === 'schedule') return scheduleIndex() + schedulePane();
    return inboxIndex() + inboxPane();
  }

  function viewName() {
    if (screen === 'schedule') return state.eventId ? 'event' : 'page';
    if (screen === 'inbox') return lastStep === 5 ? 'detail' : 'index';
    return state.accountDetail ? 'detail' : 'index';
  }

  /* Mỗi chỗ đứng có một khoá: tuần đang xem (lịch) hoặc thread đang mở
     (hộp thư). Đổi tuần là một chỗ khác nên bắt đầu ở đầu, quay lại tuần cũ
     thì về đúng chỗ cũ. Đổi tab/ngày trong cùng tuần thì giữ nguyên. */
  function scrollKey() {
    const view = viewName();
    if (screen === 'schedule') return `${lastStep}:${view}:${mondayOf(state.day)}`;
    if (screen === 'inbox') return `${lastStep}:${view}:${state.thread || ''}`;
    return `${lastStep}:${view}`;
  }

  function playMotion(motion) {
    if (!motion || motion === 'none') return;
    const shell = root.firstElementChild;
    const moving = shell?.querySelector('.me-main');
    if (!shell || !moving) return;
    shell.dataset.motion = motion;
    moving.addEventListener('animationend', () => {
      if (shell.dataset.motion === motion) delete shell.dataset.motion;
    }, { once: true });
  }

  /* Vùng tin nhắn nào thực sự cuộn được? Từ 834 trở lên là .me-letters;
     ở 390 thanh soạn tin sticky có thể đè lên tin cuối nên lùi lên .me-scroll.
     Đo computed style thay vì đoán theo bề rộng: container query và clientWidth
     không cùng một mốc (khung 1194 rộng 1110 bên trong). */
  function threadScroller() {
    const letters = root.querySelector('.me-letters');
    if (!letters) return null;
    /* Thread ngắn vẫn cần canh meta đầu tiên dưới nhãn; trả letters kể cả
       khi nó chưa tràn. Ở 390 letters không cuộn, nhưng cùng luật canh meta
       vẫn chạy trên chính nó (không có nhánh trang thứ hai). */
    return letters.querySelector('.me-msg') ? letters : null;
  }

  function paint({ keepScroll = false, motion = 'none', scrollToEnd = false } = {}) {
    const snap = captureScroll();
    /* Giữ chỗ xa nhất của mỗi view: tuần mới ngắn hơn thì trình duyệt kẹp
       scroll lại, nhưng quay về tuần cũ vẫn đúng chỗ cũ thay vì về đầu. */
    if (paintedKey && (!scrollMemo.has(paintedKey) || snap.scroll > scrollMemo.get(paintedKey).scroll)) {
      scrollMemo.set(paintedKey, snap);
    }
    root.innerHTML = `<div class="me-shell sh-shell" data-screen="${screen}" data-view="${viewName()}" data-step="${lastStep}" data-role="${roleKey()}" data-state-kind="${STEPS[lastStep].info.kind}">
      <div class="me-main">
        ${bar()}
        ${roleBand()}
        <div class="me-scroll"><div class="me-body">${bodyHtml()}</div></div>
        <p class="me-flash" role="status" aria-live="polite">${esc(flashText)}</p>
      </div>
      ${permissionSheet()}
    </div>`;
    syncDock();
    syncRoleSwitch();
    /* Toast của thread do thanh soạn tin sở hữu: đặt nó vào form, CSS neo
       bottom: calc(100% + 8px). Cùng một vị trí ở 390/834/1194/1440, không
       đo theo bề rộng và không trôi khi layout đổi. Màn không có composer
       (Lịch, Tài khoản, hộp thư trống) vẫn dùng toast đáy màn. */
    const flashEl = root.querySelector('.me-flash');
    const composerEl = root.querySelector('.me-composer');
    if (flashEl && composerEl) composerEl.appendChild(flashEl);
    /* Xác nhận là toast, không phải một hàng trong layout: hàng 34 px cũ đẩy
       thanh soạn tin lên rồi nằm lại mãi. Tự tắt sau 2,4 s, không vẽ lại. */
    clearTimeout(flashTimer);
    if (flashEl && flashText) {
      flashTimer = setTimeout(() => {
        if (!flashEl.isConnected) return;
        flashText = '';
        flashEl.textContent = '';
      }, 2400);
    }
    /* Saved list: open beside the day, a fold on a phone. Keep a phone reader's
       choice across repaints; only they can open it there. */
    const savedFold = root.querySelector('details.me-saved');
    if (savedFold) {
      savedFold.open = root.clientWidth >= 834 || savedOpen !== false;
      savedFold.addEventListener('toggle', () => {
        if (root.clientWidth < 834) savedOpen = savedFold.open;
      });
    }
    const emptyCard = root.querySelector('.me-empty');
    const duplicateEmpty = [...root.querySelectorAll('.me-empty-row')]
      .find((el) => /0 sự kiện/.test(el.textContent || ''));
    if (emptyCard && duplicateEmpty) duplicateEmpty.remove();
    const nextKey = scrollKey();
    /* Cùng chỗ đứng (đổi tab, đổi ngày, bật công tắc): giữ nguyên scroll đang có.
       Chỗ khác (mở thread, lùi, sang tuần khác): lấy scroll đã nhớ của chỗ đó,
       chưa từng tới thì bắt đầu ở đầu. */
    const wantScroll = (nextKey === paintedKey ? snap : scrollMemo.get(nextKey)) || { scroll: 0, index: 0, pane: 0 };
    paintedKey = nextKey;
    /* Đọc offsetHeight trước khi ghi scrollTop: nội dung mới đã có chiều cao
       thật, nên scroll được kẹp vào đúng độ dài thay vì rơi về 0. */
    void root.offsetHeight;
    const restoreKey = paintedKey;
    restoreScroll(wantScroll);
    /* Từ 834 cột trò chuyện có vùng tin nhắn tự cuộn, nên mở thread là thấy
       tin mới nhất mà tiêu đề cột và cột sự kiện đứng yên. Nhãn ngày là sticky
       header trong CSS, nên tin đầu tiên nhìn thấy vẫn có ngày. Ở 390 cả trang
       cuộn. */
    /* Cả lúc mở lẫn lúc gửi đều cần canh meta đầu tiên dưới nhãn; thread
       ngắn (1194/1440/390) trước đây bỏ qua toàn bộ vì không cần cuộn đáy. */
    const endTarget = threadScroller();
    if (endTarget) {
      /* Điểm cuối là đáy tin cuối, không phải scrollHeight: scrollHeight còn
         tính margin cuối của bubble, đủ để đẩy mép trên lên đúng phần đệm
         của tin trước và để nhãn ngày cũ đứng trên một dải trống. Cùng một
         quy tắc cho thread cuộn trong pane (834/1194/1440); nhãn ngày đã
         được giới hạn trong .me-daygroup ở template. */
      let boundaryAnchored = false;
      const toEnd = () => {
        if (!endTarget.isConnected || boundaryAnchored) return;
        const msgs = [...endTarget.querySelectorAll('.me-msg')];
        const last = msgs.pop();
        if (!last) { endTarget.scrollTop = endTarget.scrollHeight; return; }
        const box = endTarget.getBoundingClientRect();
        const bottom = last.getBoundingClientRect().bottom - box.top;
        endTarget.scrollTop = Math.max(0, endTarget.scrollTop + bottom - endTarget.clientHeight);
        /* Đáy thread chạm đáy vùng cuộn nhưng mép trên có thể còn group ngày,
           bubble rỗng/beige, header sự kiện hoặc đuôi tin trước ngay dưới
           nhãn, rồi mới tới chữ đọc được. Khi đúng vậy, đưa meta đầu tiên
           còn nằm dưới nhãn lên sát nhãn và chỉ thêm đúng phần đệm cần để
           cuộn tới: cùng một luật cho letters và trang, không theo bề rộng. */
        /* Một cơ chế cuộn duy nhất cho cả canh meta và né toast: thêm đúng
           phần cuối nếu cần rồi đặt scrollTop; thread vừa khung trả false để
           nơi gọi tự quyết định (margin cho meta). */
        const scrollBy = (delta) => {
          if (delta <= 0.5) return true;
          const target = endTarget.scrollTop + delta;
          const max = endTarget.scrollHeight - endTarget.clientHeight;
          if (target > max + 0.5) {
            if (endTarget.scrollHeight <= endTarget.clientHeight + 1) return false;
            let pad = endTarget.querySelector(':scope > .me-boundary-pad');
            if (!pad) {
              pad = document.createElement('div');
              pad.className = 'me-boundary-pad';
              endTarget.append(pad);
            }
            pad.style.height = `${(parseFloat(pad.style.height) || 0) + (target - max)}px`;
          }
          endTarget.scrollTop = target;
          return true;
        };

        const align = () => {
          const labels = [...endTarget.querySelectorAll('.me-dayrule')];
          const visibleLabels = labels.filter((label) => {
            const rect = label.getBoundingClientRect();
            return rect.bottom > box.top && rect.top < box.bottom;
          });
          /* 834/1194/1440 có nhãn sticky; 390 nhãn nằm trong luồng nên lấy nhãn
             ngày đầu tiên còn thấy. Cùng một luật canh meta cho cả hai. */
          const sticky = visibleLabels.filter((label) => {
            const rect = label.getBoundingClientRect();
            return rect.top <= box.top + 1;
          }).pop() || visibleLabels[0];
          if (!sticky) return;
          const labelRect = sticky.getBoundingClientRect();
          const under = document.elementFromPoint(labelRect.left + 12, labelRect.bottom + 1);
          /* Chỉ can thiệp khi điểm dưới nhãn chưa phải chữ/meta thật: group
             ngày, bubble rỗng, header sự kiện hoặc đuôi bubble không có chữ.
             Nếu đã là chữ/meta đọc được (834 mở, 834/1194 gửi một dòng) thì
             giữ nguyên đáy tin cuối. Cùng một luật cho letters và trang 390. */
          if (under?.closest('.me-msg-text') || under?.closest('.me-msg-meta')) return;
          const firstFull = msgs.find((msg) => msg.getBoundingClientRect().top >= labelRect.bottom - 1);
          if (!firstFull) return;
          /* Điểm đọc được đầu tiên là meta (tên + giờ) gần nhãn nhất, không phải
             mép trên bubble: đưa meta lên sát nhãn để phần beige của bubble nằm
             sau nhãn, còn chữ đầu tiên dưới nhãn là meta thật. Tìm meta đầu
             tiên còn nằm dưới nhãn, kể cả khi tin chứa nó bắt đầu phía trên nhãn. */
          const firstMeta = [...endTarget.querySelectorAll('.me-msg-meta')]
            .find((meta) => meta.getBoundingClientRect().top >= labelRect.bottom - 1);
          const readable = firstMeta || firstFull.querySelector('.me-msg-meta') || firstFull;
          const delta = readable.getBoundingClientRect().top - labelRect.bottom;
          if (delta <= 0.5) return;
          if (!scrollBy(delta)) {
            /* Thread vừa khung (1194/1440/390) không cuộn thêm được; kéo đúng
               tin chứa meta đầu tiên lên bằng margin-top âm, cùng một luật canh
               meta, không theo bề rộng và không thêm policy cuộn thứ hai. */
            const firstMsg = readable.closest('.me-msg');
            if (firstMsg) {
              const base = parseFloat(getComputedStyle(firstMsg).marginTop) || 0;
              firstMsg.style.marginTop = `${base - delta}px`;
            }
          }
        };
        align();

        /* Toast của lần gửi là con của .me-composer. Ở 834/1440 nó nằm trên
           mép composer; nếu nó đè chữ của tin vừa gửi, cuộn thêm đúng phần
           chồng + 8 px trong cùng scrollBy/spacer, không tạo policy thứ hai. */
        const flash = root.querySelector('.me-flash');
        const lastText = last.querySelector('.me-msg-text');
        if (flash && flash.textContent.trim() && lastText) {
          const flashRect = flash.getBoundingClientRect();
          const textRect = lastText.getBoundingClientRect();
          if (flashRect.height > 1) scrollBy(textRect.bottom - flashRect.top + 2);
        }
        boundaryAnchored = true;
      };
      toEnd();
      requestAnimationFrame(toEnd);
      /* Ảnh và font đổi chiều cao sau lượt vẽ đầu; không đợi thì thread dừng
         ở giữa và dòng cuối bị thanh soạn tin che. */
      if (document.fonts?.ready) document.fonts.ready.then(toEnd);
      setTimeout(toEnd, 120);
    } else {
      /* Một nhịp nữa sau khi ảnh/font đã đặt chiều cao: cùng giá trị, nên không
         nhìn thấy cử động, nhưng scroll không bị kẹp về 0 khi nội dung mới ngắn. */
      requestAnimationFrame(() => {
        if (paintedKey === restoreKey) restoreScroll(wantScroll);
      });
    }
    playMotion(motion);
    if (pendingFocus) {
      const target = root.querySelector(pendingFocus);
      pendingFocus = null;
      /* No scrollIntoView here: focus alone, with preventScroll. The row that
         regains focus was already put back at the scroll it left (scrollMemo),
         and scrollIntoView would scroll the page outside the device too — the
         jump this day removes. */
      if (target) target.focus({ preventScroll: true });
    }
  }

  function render(step) {
    const entering = !mounted;
    mounted = true;
    const prevStep = lastStep;
    lastStep = Math.max(1, Math.min(9, Number(step) || 1));
    /* Back bằng nút trình duyệt (hashchange) không đi qua back(), nên b4 phải
       tự nhận ra nó vừa rời b5 để vẫn đánh dấu và focus đúng dòng. */
    if (prevStep === 5 && lastStep === 4) returnedThread = true;
    if (lastStep !== 4) returnedThread = false;
    const cfg = STEPS[lastStep];
    screen = cfg.screen;
    state.mode = cfg.mode || 'mine';
    state.day = cfg.day || TODAY;
    state.saved = (cfg.saved || BASE_SAVED).slice();
    const keep = (lastStep === 5 && pendingThread) || (lastStep === 4 && returnedThread && state.thread);
    state.thread = keep || cfg.thread || 'maydo';
    pendingThread = null;
    state.inboxSelected = !!cfg.inboxSelected;
    state.emptyInbox = !!cfg.emptyInbox;
    state.deleted = !!cfg.deleted;
    state.guest = !!cfg.guest;
    state.host = !!cfg.host;
    state.accountTab = pendingAcctTab || cfg.accountTab || 'personal';
    pendingAcctTab = null;
    state.accountDetail = false;
    state.eventId = null;
    state.tab = 'messages';
    state.filter = 'all';
    flashText = '';
    if (lastStep === 5) state.read[state.thread] = true;
    if (prevStep === 5 && lastStep === 4) pendingFocus = `[data-act="thread"][data-id="${state.thread}"]`;
    state.permsOpen = false;
    persist();
    /* Cùng một luật cho mọi width: mở thread thì cuộn tới tin mới nhất. Ở
       1194/1440 thread vừa khung nên không thấy cuộn; 834 cuộn tới đáp án. */
    paint({ motion: nextMotion || (entering ? 'enter' : 'state'), scrollToEnd: lastStep === 5 });
    nextMotion = null;
  }

  function go(step, motion) {
    nextMotion = motion || null;
    if (window.BBStage) window.BBStage.go(step);
    else render(step);
  }

  function navigate(step) {
    if (step === lastStep) { paint(); return; }
    trail.push({ step: lastStep, label: SCREEN_LABEL[screen] });
    go(step, 'push');
  }

  /* „Tuần sau” trượt vào từ phải, „tuần trước” từ trái: hướng nói chiều thời
     gian, nên mắt không phải đọc lại dải ngày để biết vừa đi đâu. */
  function motionForDay(nextDay) {
    return String(nextDay) > String(state.day) ? 'week-next' : 'week-prev';
  }

  function back() {
    const target = backTarget();
    if (!target) return;
    if (target.kind === 'event') {
      const id = state.eventId;
      state.eventId = null;
      pendingFocus = `[data-act="event"][data-id="${id}"]`;
      persist();
      paint({ keepScroll: true, motion: 'pop' });
      return;
    }
    if (target.kind === 'detail') {
      if (state.accountDetail) {
        state.accountDetail = false;
        pendingFocus = '[data-act="prefs"]';
        persist();
        /* Không truyền keepScroll: keepScroll giữ scroll của trang ĐANG mở
           (bảng công tắc, luôn ở 0), còn muốn quay lại đúng chỗ vừa rời thì
           phải đọc scrollMemo của view trước. */
        paint({ motion: 'pop' });
        return;
      }
      if (lastStep === 5) {
        pendingFocus = `[data-act="thread"][data-id="${state.thread}"]`;
        returnedThread = true;
        go(4, 'pop');
        return;
      }
    }
    if (trail.length) trail.pop();
    go(target.step, 'pop');
  }

  /* ── interactions ────────────────────────────────────────────────── */
  root.addEventListener('click', (event) => {
    /* One row menu at a time; a tap anywhere else closes the open one before
       it can swallow the next row's ⋯ button. */
    root.querySelectorAll('details.me-ev-more[open]').forEach((d) => {
      if (!d.contains(event.target)) d.open = false;
    });
    if (event.target.matches('[data-sheet-backdrop]')) { closePerms(); return; }
    const el = event.target.closest('[data-act]');
    if (!el || !root.contains(el)) return;
    const act = el.dataset.act;
    if (act !== 'flash') flashText = '';

    if (act === 'nav') { navigate(Number(el.dataset.step)); return; }
    if (act === 'back') { back(); return; }
    if (act === 'perms') {
      state.permsOpen = true;
      pendingFocus = '.me-sheet';
      persist();
      paint({ keepScroll: true, motion: 'tab' });
      return;
    }
    if (act === 'permsclose') { closePerms(); return; }
    if (act === 'role') {
      setRole(el.dataset.role);
      pendingFocus = '.me-roleband-btn';
      return;
    }
    if (act === 'adminaccount') {
      pendingAcctTab = 'admin';
      navigate(7, 'push');
      return;
    }
    if (act === 'accounttab') {
      const tab = el.dataset.tab;
      if (tab === 'admin') {
        state.accountTab = 'admin';
        persist();
        paint({ motion: 'tab' });
        return;
      }
      go(tab === 'host' ? 9 : 7, 'tab');
      return;
    }
    if (act === 'day') {
      const motion = motionForDay(el.dataset.day);
      state.day = el.dataset.day;
      state.eventId = null;
      persist();
      paint({ keepScroll: true, motion });
      return;
    }
    if (act === 'saved') {
      const motion = motionForDay(el.dataset.day);
      state.day = el.dataset.day;
      state.eventId = null;
      persist();
      paint({ keepScroll: true, motion });
      return;
    }
    if (act === 'shiftweek') {
      const step = Number(el.dataset.n);
      state.day = addDays(state.day, step);
      state.eventId = null;
      persist();
      paint({ keepScroll: true, motion: step > 0 ? 'week-next' : 'week-prev' });
      return;
    }
    if (act === 'today') {
      const motion = motionForDay(TODAY);
      state.day = TODAY;
      state.eventId = null;
      persist();
      paint({ keepScroll: true, motion });
      return;
    }
    if (act === 'event') {
      const id = el.dataset.id;
      state.eventId = state.eventId === id ? null : id;
      state.day = EV[id].day;
      persist();
      paint({ keepScroll: true, motion: 'tab' });
      const sheet = root.querySelector('.sh-event');
      if (sheet) sheet.focus({ preventScroll: true });
      return;
    }
    if (act === 'jump') {
      const target = root.querySelector(`#${el.dataset.target}`);
      if (target) target.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (act === 'mode') { state.mode = el.dataset.mode; persist(); paint({ motion: 'tab' }); return; }
    if (act === 'tab') { state.tab = el.dataset.tab; persist(); paint({ motion: 'tab' }); return; }
    if (act === 'filter') { state.filter = el.dataset.filter; persist(); paint({ motion: 'tab' }); return; }
    if (act === 'thread') {
      state.thread = el.dataset.id;
      pendingThread = el.dataset.id;
      state.inboxSelected = true;
      state.read[el.dataset.id] = true;
      persist();
      go(5, 'push');
      return;
    }
    if (act === 'prefs') {
      state.accountDetail = true;
      persist();
      paint({ motion: 'push' });
      return;
    }
    if (act === 'pref') {
      const key = el.dataset.key;
      state.prefs[key] = !state.prefs[key];
      flashText = state.prefs[key] ? 'Đã bật. Chỉ đổi trong phiên này, không ghi vào tài khoản.' : 'Đã tắt. Chỉ đổi trong phiên này.';
      persist();
      paint({ keepScroll: true });
      root.querySelector(`[data-act="pref"][data-key="${key}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (act === 'save') {
      const id = el.dataset.id;
      if (!state.saved.includes(id)) state.saved.push(id);
      flashText = 'Đã lưu vào Lịch. Đây chưa phải đặt chỗ.';
      persist();
      paint({ keepScroll: true });
      return;
    }
    if (act === 'unsave') {
      const id = el.dataset.id;
      state.saved = state.saved.filter((value) => value !== id);
      flashText = 'Đã bỏ lưu.';
      persist();
      paint({ keepScroll: true });
      return;
    }
    if (act === 'cal') {
      flashText = 'Chọn nơi thêm: Apple Lịch (.ics) hoặc Google Lịch.';
      paint({ keepScroll: true });
      return;
    }
    if (act === 'flash') {
      if (!el.dataset.msg) return;
      flashText = el.dataset.msg;
      paint({ keepScroll: true });
      el.focus?.({ preventScroll: true });
    }
  });

  root.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-compose]');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('input[name="text"]');
    const text = (input?.value || '').trim();
    if (!text) return;
    const id = form.dataset.compose;
    state.sent[id] = (state.sent[id] || []).concat({ who: 'me', day: 'Hôm nay', at: '21:07', text });
    state.read[id] = true;
    flashText = 'Đã gửi.';
    /* 390: composer là sticky trong trang, không phải trong pane. Tin mới làm
       trang cao thêm nên composer trôi xuống; cuộn trang đúng phần chênh để
       nó đứng yên, đồng thời tin mới vẫn nằm trên composer. */
    const composerBefore = root.querySelector('.me-composer')?.getBoundingClientRect().top;
    persist();
    paint({ keepScroll: true, scrollToEnd: true });
    if (root.clientWidth < 834 && composerBefore != null) {
      /* paint còn một rAF restoreScroll; chờ nó xong rồi mới bù, nếu không
         scroll vừa đặt sẽ bị lần khôi phục đó kéo về 0. */
      requestAnimationFrame(() => {
        const page = root.querySelector('.me-scroll');
        const composerAfter = root.querySelector('.me-composer');
        if (!page || !composerAfter) return;
        const settle = () => {
          const delta = composerAfter.getBoundingClientRect().top - composerBefore;
          if (Math.abs(delta) > 1) page.scrollTop += delta;
        };
        settle();
        /* Sticky có thể nhận chưa đủ ở lần đặt đầu; đo lại một nhịp nữa. */
        requestAnimationFrame(settle);
      });
    }
    root.querySelector('#me-composer-input')?.focus({ preventScroll: true });
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const openMore = root.querySelector('details.me-ev-more[open]');
      if (openMore) { event.preventDefault(); openMore.open = false; return; }
      if (state.permsOpen) { event.preventDefault(); closePerms(); return; }
      const target = backTarget();
      if (target) { event.preventDefault(); back(); }
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...root.querySelectorAll('.me-index [data-act], .me-pane [data-act]')]
      .filter((node) => node.offsetParent !== null && !node.hasAttribute('disabled'));
    const at = items.indexOf(document.activeElement);
    if (at === -1) return;
    const next = items[at + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  });

  /* On a fresh load nothing inside the screen holds focus, so the root listener
     above never fires. Escape must still mean Back, with the same target. */
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (document.querySelector('[data-overview]:not([hidden])')) return;
    if (state.permsOpen) { event.preventDefault(); closePerms(); return; }
    const target = backTarget();
    if (target) { event.preventDefault(); back(); }
  });

  function closePerms() {
    if (!state.permsOpen) return;
    state.permsOpen = false;
    pendingFocus = '.me-roleband-btn';
    persist();
    paint({ keepScroll: true, motion: 'tab' });
  }

  function reset() {
    state = clone(DEFAULT_STATE);
    screen = 'schedule';
    trail = [];
    flashText = '';
    pendingFocus = null;
    pendingAcctTab = null;
    persist();
  }

  /* ── dải Vai trên stage ────────────────────────────────────────────
     Nằm ngoài bốn khung nên không bao giờ lọt vào ảnh nộp. Trong màn, dải vai
     ở đầu mọi màn mới là chỗ đọc được “ai đang xem”. */
  const roleSwitchEl = document.querySelector('[data-role-switch]');
  function roleSwitchHTML() {
    let out = '<span class="bb-roles-label">Vai</span>';
    let group = '';
    ROLE_ORDER.forEach((key) => {
      const meta = ROLES[key];
      if (meta.group !== group) {
        group = meta.group;
        out += `<span class="bb-roles-group">${group}</span>`;
      }
      out += `<button type="button" data-role="${key}" aria-pressed="${roleKey() === key}" title="${esc(meta.short)}">${esc(meta.label)}</button>`;
    });
    out += `<span class="bb-role-note" data-role-note>${esc(roleMeta().label)} · ${esc(roleMeta().short)}</span>`;
    return out;
  }
  function syncRoleSwitch() {
    if (!roleSwitchEl) return;
    if (!roleSwitchEl.dataset.built) {
      roleSwitchEl.innerHTML = roleSwitchHTML();
      roleSwitchEl.dataset.built = '1';
    }
    roleSwitchEl.querySelectorAll('[data-role]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.role === roleKey()));
    });
    const note = roleSwitchEl.querySelector('[data-role-note]');
    if (note) note.textContent = `${roleMeta().label} · ${roleMeta().short}`;
  }
  function setRole(next) {
    if (!ROLES[next]) return;
    state.role = next;
    state.permsOpen = false;
    persist();
    paint({ keepScroll: true, motion: 'tab' });
    syncRoleSwitch();
  }
  roleSwitchEl?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-role]');
    if (!button) return;
    setRole(button.dataset.role);
  });

  window.bbScreen = {
    steps: 9,
    render,
    reset,
  };
})();
