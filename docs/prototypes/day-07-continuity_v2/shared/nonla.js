/* Ngày 5 · v3 · linh vật nón lá
   Companion là một bạn nhỏ **lấp ló** ở góc dưới phải khung màn
   (.bb-device): chỉ nón + mặt + hai mắt nhô lên khỏi dock/thanh đáy hoặc
   mép dưới màn hình, phần thân bị cắt đúng đường mép ấy. Nó nằm ngoài vùng
   cuộn nên không bị render của cụm xoá; mỗi cụm cắt vùng cuộn của mình ở
   --nl-cover để hàng cuối không bao giờ nằm dưới hình. 1440: Khám phá, Sự
   kiện và Host đứng trọn trong lề giấy phải; 1194, Tài khoản 1440 và
   Onboarding 1440 chỉ nón + mặt lấp ló trên mép dưới, bấm mới nhô hẳn lên.
   Chỗ của hình nằm trong tờ giấy nên không có dải màu nào ở đáy khung.
   Khi có sheet/menu/modal mở thì nó lui đi. Chỉ hình, badge "?" và bubble
   bắt chạm; phần còn lại của hộp không chặn gì. Chạm: hình trượt hẳn ra
   khỏi chỗ nấp rồi mới mở bubble; đóng thì trượt về. */
(() => {
  /* Bốn loại lời nhắc, cùng một bạn nhỏ: chỉ đường, đi nhanh, cảnh báo
     và một câu nhẹ nhàng. Mỗi bước có ít nhất một nhóm; bấm lại thì sang
     câu kế tiếp, nên gợi ý không còn là một câu cố định cho mỗi màn. */
  const TIP_KIND_LABEL = {
    hint: 'Gợi ý',
    shortcut: 'Đi nhanh',
    care: 'Lưu ý',
    nudge: 'Nhẹ nhàng',
  };

  const TIPS = {
    onboarding: {
      1: [
        { kind: 'hint', text: 'Bắt đầu nhẹ thôi. Bạn bỏ qua được bất cứ lúc nào.' },
        { kind: 'shortcut', text: 'Ba câu hỏi, khoảng 40 giây. Không cần điền gì.' },
        { kind: 'care', text: 'Chưa đăng nhập vẫn xem được Khám phá, Bản đồ và trang sự kiện.' },
        { kind: 'nudge', text: 'Mình chỉ hỏi ba câu để xếp buổi hợp gu lên trước.' },
      ],
      2: [
        { kind: 'hint', text: 'Chọn vài loại bạn thích để Home gợi ý đúng hơn.' },
        { kind: 'shortcut', text: 'Chọn càng nhiều, dải Dành cho bạn càng sát.' },
        { kind: 'nudge', text: 'Không chọn gì cũng ổn. Mọi buổi vẫn nằm trong Khám phá.' },
      ],
      3: [
        { kind: 'hint', text: 'Chọn lúc bạn thường rảnh. Giờ khác vẫn hiện, chỉ xếp sau.' },
        { kind: 'shortcut', text: 'Bấm được nhiều ô. Mình không loại buổi nào cả.' },
        { kind: 'care', text: 'Đây là thứ tự gợi ý, không phải lịch bận của bạn.' },
      ],
      4: [
        { kind: 'hint', text: 'Mức giá chỉ đổi Dành cho bạn. Mọi buổi vẫn tìm thấy trong Khám phá.' },
        { kind: 'care', text: 'Buổi đắt hơn mức bạn chọn sẽ không được gợi ý.' },
        { kind: 'nudge', text: 'Chọn Linh hoạt nếu bạn muốn xem hết.' },
      ],
      5: [
        { kind: 'hint', text: 'Đây là gợi ý đầu tiên. Đổi sở thích bất cứ lúc nào.' },
        { kind: 'shortcut', text: 'Bấm một buổi để xem giá, chỗ còn lại và giờ kết thúc.' },
        { kind: 'nudge', text: 'Chưa cần chọn ngay. Giữ ghế mới tính tiền.' },
      ],
      6: [
        { kind: 'hint', text: 'Bản tin là tuỳ chọn. Không bật thì vẫn có thông báo trong app.' },
        { kind: 'shortcut', text: 'Một email mỗi tuần, gồm những buổi hợp gu bạn đã chọn.' },
        { kind: 'nudge', text: 'Tắt lúc nào cũng được trong Tài khoản.' },
      ],
      7: [
        { kind: 'hint', text: 'Bạn có thể bắt đầu như khách, bật Host sau.' },
        { kind: 'shortcut', text: 'Chọn Host ngay nếu bạn muốn tạo buổi đầu tiên.' },
        { kind: 'nudge', text: 'Chưa có buổi nào cũng không sao. Xem trước đã.' },
      ],
      8: [
        { kind: 'hint', text: 'Đăng nhập để lưu buổi và giữ chỗ.' },
        { kind: 'shortcut', text: 'Nhập email trước, mã 8 số gửi sau. Không cần mật khẩu.' },
        { kind: 'care', text: 'Bản xem trước không gửi email, không tạo phiên đăng nhập.' },
      ],
      9: [
        { kind: 'hint', text: 'Đã bỏ qua ba câu, không khoá gì. Muốn sát gu hơn thì chọn lại sau.' },
        { kind: 'shortcut', text: 'Vào Khám phá để xem cả bảy buổi, hoặc mở bản đồ.' },
        { kind: 'nudge', text: 'Ba câu vẫn ở đó khi bạn đổi ý.' },
      ],
    },
    discover: {
      1: [
        { kind: 'hint', roles: ['guest'], text: 'Khách vẫn xem được. Đăng nhập khi muốn lưu hoặc giữ chỗ.' },
        { kind: 'shortcut', text: 'Bấm thẻ để mở buổi. Nút bản đồ đổi sang chế độ pin.' },
        { kind: 'nudge', text: 'Không có tài khoản vẫn xem giá, giờ và chỗ còn lại.' },
      ],
      2: [
        { kind: 'hint', text: 'Tối nay trống ở khu này. Thử cuối tuần xem sao.' },
        { kind: 'shortcut', text: 'Đổi tab Sáu ngày hoặc bỏ lọc khu vực để thấy buổi gần.' },
        { kind: 'care', text: 'Đây là buổi công khai chưa huỷ, không phải toàn bộ hệ thống.' },
      ],
      3: [
        { kind: 'hint', text: 'Khu vực này chưa có buổi nào. Thử khu bên cạnh.' },
        { kind: 'shortcut', text: 'Mở Bản đồ để thấy pin ở khu khác.' },
        { kind: 'nudge', text: 'Bấm Mọi khu vực để xem lại tất cả.' },
      ],
      4: [
        { kind: 'hint', text: 'Không có kết quả cho “jazz”. Thử một từ ngắn hơn.' },
        { kind: 'shortcut', text: 'Xoá từ khoá để quay lại danh sách đầy đủ.' },
        { kind: 'care', text: 'Tìm theo tên, khu vực và host, không chỉ từ khoá.' },
      ],
      5: [
        { kind: 'hint', text: 'Khu này chưa có pin. Kéo bản đồ hoặc đổi khu.' },
        { kind: 'shortcut', text: 'Bấm Về khung ban đầu để thấy cả thành phố.' },
        { kind: 'nudge', text: 'Danh sách bên dưới vẫn xếp buổi gần nhất lên đầu.' },
      ],
      6: [
        { kind: 'hint', roles: ['guest'], text: 'Danh sách đã lưu cần tài khoản. Đăng nhập để mở.' },
        { kind: 'shortcut', text: 'Đăng nhập xong, buổi đã lưu sẽ nằm trong Của tôi.' },
        { kind: 'nudge', text: 'Tim trên thẻ vẫn bấm được. Cần tài khoản để giữ lâu.' },
      ],
      7: [
        { kind: 'hint', text: 'Đây là chế độ Host: buổi của bạn nằm trên cùng.' },
        { kind: 'shortcut', text: 'Mở Host ở dock để vào bàn làm việc của buổi.' },
        { kind: 'care', text: 'Host không tự lưu buổi của mình.' },
      ],
    },
    event: {
      1: [
        { kind: 'hint', roles: ['guest'], text: 'Đăng nhập để giữ chỗ. Giá và giờ vẫn xem được.' },
        { kind: 'hint', text: 'Chọn số vé, rồi Giữ chỗ. Chưa trả tiền ở bước này.' },
        { kind: 'shortcut', text: 'Bấm vào ngày để thêm buổi vào lịch.' },
        { kind: 'care', text: 'Giữ chỗ 30 phút. Quá hạn thì ghế về lại.' },
      ],
      2: [
        { kind: 'hint', text: 'Mỗi vé cần tên và ngày sinh. Điền xong mới giữ được.' },
        { kind: 'shortcut', text: 'Số vé tối đa 6 mỗi người.' },
        { kind: 'care', text: 'Thông tin này in trên vé và dùng khi quét ở cửa.' },
      ],
      3: [
        { kind: 'hint', text: 'Giữ chỗ 30 phút. Thanh toán xong mới có vé.' },
        { kind: 'shortcut', text: 'Mở app ngân hàng bằng nút, nội dung chuyển khoản có sẵn.' },
        { kind: 'care', text: 'Chuyển đúng số tiền và nội dung, nếu không sao kê không khớp.' },
      ],
      4: [
        { kind: 'hint', text: 'Vé chỉ mở khi buổi còn sống. Đưa QR ở cửa.' },
        { kind: 'shortcut', text: 'Mỗi vé một mã. Đưa đúng mã của mình.' },
        { kind: 'care', text: 'Vé huỷ hoặc buổi đã qua sẽ không quét được.' },
      ],
      5: [
        { kind: 'hint', text: 'Đã hết chỗ. Ghế chỉ mở lại khi có người huỷ.' },
        { kind: 'shortcut', text: 'Mở Khám phá để xem buổi cùng khu.' },
        { kind: 'care', text: 'Không giữ chỗ được khi số còn lại là 0.' },
      ],
      6: [
        { kind: 'hint', text: 'Buổi đã huỷ. Vé không dùng được nữa.' },
        { kind: 'shortcut', text: 'Khách đã trả được hoàn 100% khi host huỷ.' },
        { kind: 'care', text: 'Tiền về đúng tài khoản đã trả.' },
      ],
      7: [
        { kind: 'hint', text: 'Buổi đã kết thúc. Vé chỉ để xem lại.' },
        { kind: 'shortcut', text: 'Buổi đã qua nằm trong Của tôi.' },
        { kind: 'nudge', text: 'Không cần làm gì thêm với vé này.' },
      ],
      8: [
        { kind: 'hint', text: 'Đã hết 30 phút giữ chỗ. Chọn lại ghế nếu còn.' },
        { kind: 'shortcut', text: 'Mở lại buổi để giữ chỗ mới.' },
        { kind: 'care', text: 'Ghế đã trả về cho người khác.' },
      ],
      9: [
        { kind: 'hint', roles: ['guest'], text: 'Đăng nhập để giữ chỗ. Giá và giờ vẫn xem được.' },
        { kind: 'shortcut', text: 'Quay lại đúng chỗ đang giữ sau khi đăng nhập.' },
        { kind: 'nudge', text: 'Xem trước không mất phí.' },
      ],
      10: [
        { kind: 'hint', text: 'Buổi này chỉ mở cho người được mời.' },
        { kind: 'care', text: 'Link mời là cách duy nhất để vào. Không có nút xin tham gia.' },
        { kind: 'nudge', text: 'Chưa có link thì hỏi host.' },
      ],
      11: [
        { kind: 'hint', text: 'Bạn đang xem như host. Có thêm lối vào bàn làm việc.' },
        { kind: 'shortcut', text: 'Mở Tiền & cửa để xác nhận khoản vào.' },
        { kind: 'care', text: 'Xác nhận tiền chỉ khi sao kê đã khớp.' },
      ],
    },
    me: {
      1: [
        { kind: 'hint', text: 'Lịch trống thì cứ khám phá trước. Lưu buổi để thấy ở đây.' },
        { kind: 'shortcut', text: 'Buổi hôm nay đang mở, bấm một hàng để mở.' },
        { kind: 'nudge', text: 'Chưa có gì phải sắp. Lịch sẽ tự đầy khi bạn lưu.' },
      ],
      2: [
        { kind: 'hint', text: 'Buổi đã lưu nằm ở đây. Mở vé từ Lịch.' },
        { kind: 'shortcut', text: 'Đổi Lịch của tôi / Khám phá bằng hai tab trên.' },
        { kind: 'care', text: 'Lưu không giữ ghế. Muốn giữ thì mở buổi và Giữ chỗ.' },
      ],
      3: [
        { kind: 'hint', text: 'Chưa có cuộc trò chuyện nào. Nhắn host từ trang sự kiện.' },
        { kind: 'shortcut', text: 'Mở một buổi rồi bấm Nhắn Host.' },
        { kind: 'nudge', text: 'Không có thông báo nào cũng không sao.' },
      ],
      4: [
        { kind: 'hint', text: 'Một cuộc trò chuyện chưa đọc. Mở ra là đánh dấu đã đọc.' },
        { kind: 'shortcut', text: 'Lời chào đầu tiên do host viết cho buổi.' },
        { kind: 'care', text: 'Xoá là xoá với bạn. Host vẫn giữ.' },
      ],
      5: [
        { kind: 'hint', text: 'Thread mở đúng người, đúng buổi. Trả lời ngay trong này.' },
        { kind: 'shortcut', text: 'Back trả về đúng dòng vừa mở.' },
        { kind: 'nudge', text: 'Không cần chờ ngoài app. Host nhận được ngay.' },
      ],
      6: [
        { kind: 'hint', text: 'Đã xoá với bạn, host vẫn giữ cuộc trò chuyện.' },
        { kind: 'care', text: 'Chưa có hoàn tác trong bản này.' },
        { kind: 'nudge', text: 'Muốn nói lại thì mở buổi và nhắn mới.' },
      ],
      7: [
        { kind: 'hint', text: 'Thiếu ảnh hay tên thì app ghi “chưa có”, không bịa.' },
        { kind: 'shortcut', text: 'Sửa trong Tài khoản › Cá nhân.' },
        { kind: 'nudge', text: 'Tên lấy từ email cho tới khi bạn đặt tên.' },
      ],
      8: [
        { kind: 'hint', text: 'Hộp thư cần tài khoản. Đăng nhập để nhắn chủ nhà.' },
        { kind: 'shortcut', text: 'Đăng nhập xong sẽ quay lại đúng chỗ này.' },
        { kind: 'nudge', text: 'Xem tiếp với tư cách khách vẫn được.' },
      ],
      9: [
        { kind: 'hint', text: 'Chế độ Host đã bật. Bốn ô việc nằm trong Tài khoản.' },
        { kind: 'shortcut', text: 'Mở Host ở dock để vào bàn làm việc.' },
        { kind: 'care', text: 'Badge chỉ hiện khi có mục thật.' },
      ],
    },
    host: {
      1: [
        { kind: 'hint', text: 'Bản nháp chỉ bạn thấy. Gửi duyệt khi đủ thông tin.' },
        { kind: 'shortcut', text: 'Mọi ô tự lưu, không cần bấm Lưu.' },
        { kind: 'nudge', text: 'Chưa có hạn nào cho bản nháp.' },
      ],
      2: [
        { kind: 'hint', text: 'Đang chờ banbe duyệt. Bạn không sửa được trong lúc chờ.' },
        { kind: 'shortcut', text: 'banbe là bên có hành động tiếp theo.' },
        { kind: 'care', text: 'Đừng gửi lại. Một bản đang chờ là đủ.' },
      ],
      3: [
        { kind: 'hint', text: 'banbe trả lại kèm lý do thật. Sửa đúng ô đó rồi gửi lại.' },
        { kind: 'shortcut', text: 'Lý do nằm ngay trên ô cần sửa.' },
        { kind: 'nudge', text: 'Trả lại không phải từ chối.' },
      ],
      4: [
        { kind: 'hint', text: 'Bạn huỷ nên khách được hoàn 100%.' },
        { kind: 'shortcut', text: 'Tiền về đúng tài khoản khách đã trả.' },
        { kind: 'care', text: 'Ngân hàng tự xác nhận khi tiền rời tài khoản.' },
      ],
      5: [
        { kind: 'hint', text: 'banbe đã gỡ buổi. Đặt chỗ và lịch sử vẫn còn.' },
        { kind: 'care', text: 'Buổi biến mất khỏi Khám phá, Bản đồ và Tìm kiếm.' },
        { kind: 'nudge', text: 'Chờ banbe quyết, không cần làm gì thêm.' },
      ],
      6: [
        { kind: 'hint', text: 'Host và Finance mặc định có tiền và cửa. Vai khác phải được cấp.' },
        { kind: 'shortcut', text: 'Mở bảng quyền để xem từng việc.' },
        { kind: 'care', text: 'Helper chỉ quét cổng khi được cấp.' },
      ],
      7: [
        { kind: 'hint', text: 'Chưa có việc, đơn hay khách. Số tự cập nhật khi có người đặt.' },
        { kind: 'shortcut', text: 'Chia sẻ trang sự kiện để có người đặt đầu tiên.' },
        { kind: 'nudge', text: 'Trống là bình thường với buổi vừa mở.' },
      ],
      8: [
        { kind: 'hint', text: 'Chỉ xác nhận khi tiền đã vào. Vé mở sau đó.' },
        { kind: 'shortcut', text: 'Đối chiếu số tiền và nội dung trước khi bấm.' },
        { kind: 'care', text: 'Khoản cùng số tiền chưa chắc là của khách này.' },
      ],
      9: [
        { kind: 'hint', text: 'Quá hạn hoàn tiền thì chuyển banbe xử lý.' },
        { kind: 'shortcut', text: 'Mở khoản quá hạn để xem khách và số tiền.' },
        { kind: 'care', text: 'Đừng chuyển tay ngoài luồng, sổ sẽ lệch.' },
      ],
    },
  };
  const DEFAULT_TIPS = [
    { kind: 'hint', text: 'Mình ở đây khi cần. Bước quan trọng mình sẽ nhắc.' },
    { kind: 'shortcut', text: 'Bấm vào mình lần nữa để xem gợi ý khác.' },
    { kind: 'nudge', text: 'Không chắc thì cứ mở thử. Xem trước không mất phí.' },
    { kind: 'care', text: 'Giữ chỗ chỉ tính khi bạn bấm giữ. Xem trước thì miễn phí.' },
  ];

  /* Một khuôn mặt cho mỗi loại khoảnh khắc, không phải mỗi màn hình một linh vật.
     Màu và dáng giữ nguyên; chỉ mắt, miệng, tay và độ nghiêng đầu đổi. */
  const EXPRESSIONS = {
    onboarding: { 1: 'warm', 2: 'curious', 5: 'warm', 8: 'wink' },
    discover: {
      1: { guest: 'curious', default: 'calm' },
      2: 'thinking',
      3: 'thinking',
      4: 'curious',
      5: 'curious',
      6: { guest: 'wink', default: 'warm' },
      7: 'focus',
    },
    event: {
      1: { guest: 'focus', default: 'calm' },
      2: 'calm',
      3: 'focus',
      4: 'cheer',
      5: 'cheer',
      6: 'cheer',
      7: 'cheer',
      8: 'thinking',
      9: { guest: 'wink', default: 'focus' },
      10: 'curious',
      11: 'focus',
    },
    me: { 1: 'cozy', 2: 'calm', 8: 'wink' },
    host: { 1: 'focus', 8: 'cheer', 9: 'thinking' },
  };
  const FALLBACK_EXPRESSION = { onboarding: 'warm', discover: 'calm', event: 'focus', me: 'cozy', host: 'focus' };
  const EXPRESSION_NAMES = new Set(['calm', 'warm', 'curious', 'thinking', 'wink', 'focus', 'cheer', 'cozy', 'listening', 'wave', 'sleepy', 'shy', 'wow']);

  /* Khi rảnh, bạn nhỏ không đứng yên một mặt: cứ vài giây lại đổi một
     biểu cảm cùng tâm trạng, như đang chờ bạn nghĩ tiếp. */
  const IDLE_FACES = {
    onboarding: ['warm', 'curious', 'wave', 'shy', 'calm'],
    discover: ['calm', 'curious', 'wink', 'wow', 'thinking'],
    event: ['calm', 'focus', 'wink', 'cheer', 'wow'],
    me: ['cozy', 'sleepy', 'calm', 'shy', 'warm'],
    host: ['focus', 'thinking', 'calm', 'wave', 'shy'],
  };

  /* Khung hình lớn cũng thở bằng biểu cảm: chỉ đổi giữa các mặt cùng tông,
     không đổi sang ăn mừng hay lo lắng khi màn đang trống. */
  const MOMENT_ROTATION = {
    warm: ['warm', 'wave', 'curious'],
    curious: ['curious', 'wow', 'thinking'],
    cozy: ['cozy', 'sleepy', 'calm'],
    listening: ['listening', 'curious', 'warm'],
    wink: ['wink', 'warm', 'wave'],
    calm: ['calm', 'wink', 'warm'],
  };

  /* While a sheet or modal is open the figure steps away entirely. */
  const SUPPRESS = [
    '[aria-modal="true"]', 'dialog[open]', '.bb-sheet-layer', '.rolesheet', '.qrsheet',
    '.signgate', '.hx-sheet-layer', '.me-sheet-layer', '.ob-sheet-layer', '.dsc-layer',
    '.sh-quick-layer',
  ].join(',');

  let companion = null;
  let button = null;
  let hint = null;
  let bubble = null;
  let textEl = null;
  let moreEl = null;
  let timer = 0;
  let open = false;
  let placeTimer = 0;
  let lastKey = '';
  let baseExpression = '';
  let expressionTimer = 0;
  let helloTimer = 0;
  let device = null;
  let screenObserver = null;
  let watchedScreen = null;
  let layoutFrame = 0;
  let idleTimer = 0;
  let idleCursor = 0;
  let momentTimer = 0;
  let tipCursor = 0;
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  const $ = (sel, root = document) => root.querySelector(sel);

  function cluster() {
    const stage = $('[data-stage]');
    const body = document.body;
    return (stage && stage.dataset.cluster)
      || ($('.bb-screen') && $('.bb-screen').dataset.cluster)
      || (body.className.match(/v2-(\w+)/) || [])[1]
      || 'discover';
  }

  function step() {
    const live = Number(document.querySelector('[data-stage]')?.dataset.currentStep);
    if (Number.isFinite(live) && live >= 1) return live;
    const q = new URLSearchParams(location.search).get('step');
    if (q && /^\d+$/.test(q)) return Number(q);
    const hash = location.hash.match(/#b(\d+)/);
    if (hash) return Number(hash[1]);
    return 1;
  }

  function role() {
    const c = cluster();
    const s = step();
    if (c === 'event') {
      if (s === 9) return 'guest';
      if (s === 10) return 'invited';
      if (s === 11) return 'host';
    }
    const q = new URLSearchParams(location.search).get('role');
    if (q) return q;
    const scr = $('.bb-screen');
    if (scr && scr.dataset.role) return scr.dataset.role;
    const band = $('.roleband[data-role]');
    if (band && band.dataset.role) return band.dataset.role;
    return 'member';
  }

  function normalizeTip(entry) {
    if (typeof entry === 'string') return { kind: 'hint', text: entry };
    return {
      kind: TIP_KIND_LABEL[entry.kind] ? entry.kind : 'hint',
      text: entry.text || '',
      roles: entry.roles,
    };
  }

  function tipsFor() {
    const c = cluster();
    const raw = TIPS[c] && TIPS[c][step()];
    const list = (Array.isArray(raw) ? raw : raw ? [raw] : [])
      .map(normalizeTip)
      .filter((tip) => tip.text && (!tip.roles || tip.roles.includes(role())));
    return list.length ? list : DEFAULT_TIPS;
  }

  /* Mỗi lần mở là một câu mới trong danh sách của bước: gợi ý, đi nhanh,
     cảnh báo hay một câu nhẹ nhàng. Bấm tiếp thì vòng lại từ đầu. */
  function nextTip() {
    const list = tipsFor();
    const index = tipCursor % list.length;
    tipCursor += 1;
    return { ...list[index], index, total: list.length };
  }

  function tipFor() {
    const tip = tipsFor()[0];
    return tip ? tip.text : '';
  }

  function expressionFor() {
    const c = cluster();
    /* Discover has four routes behind the same stage step. Read the rendered
       view so browsing saved events still gets the warm face, not the empty
       state's thinking face left over from the previous step. */
    if (c === 'discover') {
      const view = $('.bb-screen .view');
      if (view) {
        if (view.classList.contains('view-map') || view.classList.contains('view-search')) return 'curious';
        const emptyText = view.querySelector('.empty')?.textContent || '';
        if (view.classList.contains('view-browse')) {
          if (emptyText) return 'thinking';
          if (view.querySelector('.saved-line')) return 'warm';
        }
        if (view.classList.contains('view-home') && emptyText && /Danh sách đã lưu/.test(emptyText)) return 'wink';
        if (emptyText) return 'thinking';
      }
    }
    const entry = EXPRESSIONS[c] && EXPRESSIONS[c][step()];
    if (!entry) return FALLBACK_EXPRESSION[c] || 'calm';
    if (typeof entry === 'string') return entry;
    return entry[role()] || entry.default || FALLBACK_EXPRESSION[c] || 'calm';
  }

  /* Swap one sprite symbol rather than loading another character. The short
     class flash is only a reaction to a real state change; idle is a separate,
     much slower loop. */
  function setExpression(name) {
    if (!button || !EXPRESSION_NAMES.has(name)) return;
    if (button.dataset.expression === name) return;
    button.dataset.expression = name;
    const use = $('.nl-figure use', button);
    if (use) use.setAttribute('href', `../shared/nonla-expressions.svg#nonla-${name}`);
    button.classList.remove('is-changing');
    void button.offsetWidth;
    button.classList.add('is-changing');
    window.clearTimeout(expressionTimer);
    expressionTimer = window.setTimeout(() => button?.classList.remove('is-changing'), 260);
  }

  /* A new tip for this step: a small hop and a wave of the whole figure, so
     the eye finds it. Skipped under reduced motion (CSS also drops it). */
  function hello() {
    if (!companion || reduceMotion?.matches) return;
    companion.classList.remove('is-hello');
    void companion.offsetWidth;
    companion.classList.add('is-hello');
    window.clearTimeout(helloTimer);
    helloTimer = window.setTimeout(() => companion?.classList.remove('is-hello'), 1300);
  }

  /* Nhịp chờ: đổi khuôn mặt sau mỗi 7–11 giây, im lặng khi bubble mở,
     khi bị một sheet che, hoặc khi người dùng đã bật giảm chuyển động. */
  function scheduleIdle(delay = 7200) {
    window.clearTimeout(idleTimer);
    if (reduceMotion?.matches) return;
    idleTimer = window.setTimeout(() => {
      if (!companion || open || companion.dataset.away === 'true') { scheduleIdle(4200); return; }
      const faces = IDLE_FACES[cluster()] || IDLE_FACES.discover;
      const face = faces[idleCursor % faces.length];
      idleCursor += 1;
      setExpression(face);
      scheduleIdle(6800 + Math.round(Math.random() * 4200));
    }, delay);
  }

  function visible(el) {
    if (!el || el.hidden || el.closest('[hidden]')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  }

  function findDevice() {
    const screen = $('.bb-screen');
    return screen?.closest('.bb-device') || $('.bb-device') || null;
  }

  function bubbleHTML() {
    return `<div class="nl-bubble" role="status" aria-live="polite" hidden>
      <span class="nl-kicker">Gợi ý</span>
      <p class="nl-text"></p>
      <button type="button" class="nl-more" hidden>Gợi ý khác</button>
      <button type="button" class="nl-close" aria-label="Đóng gợi ý">
        <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>
      </button>
    </div>`;
  }

  /* A bottom bar only hides the figure if it reaches the bottom-right corner.
     The phone dock does (15..375 on a 390 frame); the tablet dock and the
     834 reserve bar are centred, so there the screen's bottom edge is the
     hiding line instead. Returns the bar's top above the frame's bottom and
     how far its right edge sits from the frame's right, in device pixels. */
  function cornerBar() {
    if (!device) return null;
    const W = device.offsetWidth;
    const dr = device.getBoundingClientRect();
    const scale = dr.width / W || 1;
    let best = null;
    for (const el of device.querySelectorAll('.bb-dock, .v23-bar')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const top = (dr.bottom - r.top) / scale;
      const rightInset = (dr.right - r.right) / scale;
      if (rightInset > 40 || top < 40 || top > 160) continue;
      if (!best || top > best.top) best = { top, rightInset };
    }
    return best;
  }

  /* Everything in device pixels (the stage scales the device with a
     transform, so client rects are divided by that scale).

     Resting geometry, approved 2026-12-04:
     · 390: 34 px of the figure above the dock/reserve bar (or the frame's
       bottom edge when nothing reaches the corner).
     · 834: 36 px, always from the frame's bottom edge (the dock is centred).
     · 1194: only 38 px of the figure (hat + face) shows above the frame's
       bottom edge; a tap lifts the whole figure. Content ends 46 px above
       the edge, inside the sheet, so the head never sits on content and no
       desk band shows behind it.
     · 1440: the figure stands fully in the right paper margin (8 px), except
       Account and onboarding. Account's pane reaches the right edge, so it
       uses the 1194 rule. Onboarding's paper card fills the frame, and a full
       figure inside its right column would cover the last evidence row; it
       peeks over the card's bottom edge instead (same head-only rule as 1194).
     Content ends --nl-cover above the frame's bottom: 8 px above the visible
     hat. Four clusters do that with a bottom margin painted in the same paper
     (no colour strip); onboarding keeps the room inside its card so the card
     can reach the frame edge. */
  function layout() {
    if (!companion || !device) return;
    const W = device.offsetWidth;
    const H = device.offsetHeight;
    if (!W || !H || !device.getBoundingClientRect().width) return;

    /* v2: a big "moment" figure already on screen, or a flow step that marked
       itself quiet (pay, reserve, money), means the corner figure steps away:
       one character at a time, and never over a primary action. */
    const quiet = !!device.querySelector('[data-nonla-quiet]')
      || [...device.querySelectorAll('.nl-moment')].some((el) => visible(el));
    const suppressed = quiet || [...device.querySelectorAll(SUPPRESS)].some((el) => !companion.contains(el) && visible(el));
    if (suppressed) {
      if (open) hide();
      companion.dataset.away = 'true';
      /* v2: an absent figure needs no room. Content ends at the bottom bar
         (or the frame's edge), not at the line kept for a hat that left. */
      if (quiet) {
        const bar = W < 1100 ? cornerBar() : null;
        device.style.setProperty('--nl-cover', `${bar ? Math.round(bar.top) : 0}px`);
      }
      return;
    }

    const size = button.offsetWidth ? { w: button.offsetWidth, h: button.offsetHeight } : { w: 0, h: 0 };
    if (!size.w) return;

    const margin = W < 700 ? 6 : W >= 1100 ? 24 : 18;
    let mode = 'peek';
    let right = margin;
    let bottom = 0;
    let hide = 0;
    let cover = 8;

    if (W >= 1280 && cluster() !== 'me') {
      /* Desktop: the page's right margin is the home. No vertical band. */
      mode = 'margin';
      hide = 0;
      right = 8;
      bottom = 24;
      cover = 8;
      if (cluster() === 'onboarding') {
        /* The onboarding sheet fills the frame. A full figure would stand on
           the evidence list's last row, so only the head peeks over the
           card's bottom edge, inside the sheet's own 46 px pocket. */
        mode = 'peek-edge';
        hide = Math.max(0, size.h - 38);
        bottom = -hide;
        cover = 46;
        right = 24;
        const card = $('.app-paper > .ob:not([hidden])');
        if (card) {
          const cr = card.getBoundingClientRect();
          const dr = device.getBoundingClientRect();
          const scale = dr.width / W || 1;
          const inset = (dr.right - cr.right) / scale;
          if (inset > 24) right = Math.round(inset + 24);
        }
      }
    } else if (W >= 1100) {
      /* 1194 (and the 1440 Account screen): only the peeking head shows above
         the frame's bottom edge. The screen ends --nl-cover above that edge,
         inside its own sheet, so the head never sits on content and opening
         the figure cannot leave a desk band behind it. */
      mode = 'peek-edge';
      hide = Math.max(0, size.h - 38);
      right = margin;
      bottom = -hide;
      cover = 46;
    } else {
      const peek = W < 752 ? 34 : 36;
      const bar = cornerBar();
      const line = bar ? bar.top : 0;
      hide = Math.max(0, size.h - peek);
      right = bar ? Math.round(bar.rightInset + 6) : margin;
      bottom = Math.round(line - hide);
      cover = Math.round(line + peek + 8);
    }

    companion.dataset.mode = mode;
    companion.dataset.away = 'false';
    companion.style.setProperty('--nl-right', `${Math.round(right)}px`);
    companion.style.setProperty('--nl-bottom', `${Math.round(bottom)}px`);
    companion.style.setProperty('--nl-hide', `${Math.round(hide)}px`);
    companion.style.setProperty('--nl-lift', `${Math.round(hide)}px`);
    /* A screen's scroll areas end above this line (see each screen.css), so no
       line of text can show under the figure, even halfway down a long list:
       the content is not merely padded at its end, it is cut before the box. */
    device.style.setProperty('--nl-cover', `${cover}px`);
    if (open) placeBubble();
  }

  function queueLayout() {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      layout();
    });
  }

  /* The bubble opens above the figure's head, right-aligned with the figure
     and tail pointing down at the face. It floats over the sheet: opening a
     hint never moves the page, so nothing jumps, no text is pushed away from
     the figure and no band can flash under the sheet while it opens (owner's
     rule, 2026-12-08).

     One obstruction is still respected: content pinned to the screen
     (position: sticky/fixed, e.g. a sticky action foot or the reserve bar)
     is never covered — the bubble climbs above the topmost pinned box
     instead. Ordinary scrolling content is allowed under the bubble. */
  function clipRect(el) {
    if (!device) return null;
    const r = el.getBoundingClientRect();
    const dr = device.getBoundingClientRect();
    let l = Math.max(r.left, dr.left), t = Math.max(r.top, dr.top);
    let rr = Math.min(r.right, dr.right), b = Math.min(r.bottom, dr.bottom);
    for (let a = el.parentElement; a && a !== device; a = a.parentElement) {
      const as = getComputedStyle(a);
      if (as.position === 'fixed') break;
      if (!/hidden|auto|scroll|clip/.test(`${as.overflow} ${as.overflowX} ${as.overflowY}`)) continue;
      const ar = a.getBoundingClientRect();
      l = Math.max(l, ar.left); t = Math.max(t, ar.top);
      rr = Math.min(rr, ar.right); b = Math.min(b, ar.bottom);
    }
    return rr - l < 1 || b - t < 1 ? null : { left: l, top: t, right: rr, bottom: b };
  }

  function placeBubble() {
    if (!bubble || bubble.hidden || !device) return;
    companion.dataset.bubble = 'above';
    bubble.style.removeProperty('bottom');
    const dr = device.getBoundingClientRect();
    const scale = device.offsetWidth ? dr.width / device.offsetWidth : 1;
    const btm = parseFloat(companion.style.getPropertyValue('--nl-bottom')) || 0;
    const lift = parseFloat(companion.style.getPropertyValue('--nl-lift')) || 0;
    let need = (button.offsetHeight || 64) + 8;
    const hit = (r, b) => r.right > b.left + 0.5 && r.left < b.right - 0.5 && r.bottom > b.top + 0.5 && r.top < b.bottom - 0.5;

    /* Only pinned chrome is consulted. Ordinary scrolling content is allowed
       under the bubble: moving it would be the layout shift (and the band)
       the hint must not cause. */
    const collect = () => {
      const b = bubble.getBoundingClientRect();
      const out = [];
      for (const el of device.querySelectorAll('.bb-dock, .v23-bar')) {
        if (!visible(el)) continue;
        const r = clipRect(el) || el.getBoundingClientRect();
        if (r.width < 40 || r.height < 20) continue;
        if (hit(r, b)) out.push(r.top);
      }
      for (const el of device.querySelectorAll('*')) {
        if (el.closest('.nl-companion')) continue;
        if (el.matches('svg, path, use, script, style, svg *')) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
        const control = el.matches('a, button, input, select, textarea, [role="button"], label, img, picture');
        if (!own && !control) continue;
        const es = getComputedStyle(el);
        if (es.display === 'none' || es.visibility === 'hidden' || Number(es.opacity) === 0) continue;
        let pinned = false;
        for (let a = el; a && a !== device; a = a.parentElement) {
          const pos = getComputedStyle(a).position;
          if (pos === 'fixed' || pos === 'sticky') { pinned = true; break; }
        }
        if (!pinned) continue;
        const r = clipRect(el);
        if (r && hit(r, b)) out.push(r.top);
      }
      return out;
    };

    for (let pass = 0; pass < 6; pass++) {
      bubble.style.bottom = `${need}px`;
      const tops = collect();
      if (!tops.length) break;
      const top = Math.min(...tops);
      const next = Math.max(need, Math.ceil((dr.bottom - top) / (scale || 1) + 8 - btm - lift));
      if (next <= need) break;
      need = next;
    }
    bubble.style.bottom = `${need}px`;
    const b = bubble.getBoundingClientRect();
    const fig = companion.getBoundingClientRect();
    companion.dataset.tail = b.bottom < fig.top - 24 ? 'none' : 'point';
  }

  function renderTip(tip) {
    if (!bubble) return;
    const label = TIP_KIND_LABEL[tip.kind] || 'Gợi ý';
    $('.nl-kicker', bubble).textContent = tip.total > 1 ? `${label} · ${tip.index + 1}/${tip.total}` : label;
    textEl.textContent = tip.text;
    moreEl.hidden = tip.total < 2;
    bubble.classList.remove('is-next');
    void bubble.offsetWidth;
    bubble.classList.add('is-next');
    window.setTimeout(() => bubble?.classList.remove('is-next'), 240);
  }

  function show(payload) {
    if (!bubble || !button) return;
    const tip = typeof payload === 'string'
      ? { kind: 'hint', text: payload, index: 0, total: 1 }
      : payload || nextTip();
    renderTip(tip);
    bubble.hidden = false;
    companion.classList.add('is-open');
    placeBubble();
    requestAnimationFrame(() => placeBubble());
    clearTimeout(placeTimer);
    placeTimer = window.setTimeout(placeBubble, 340);
    baseExpression = expressionFor();
    setExpression('listening');
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-label', 'Trợ lý nón lá. Đóng gợi ý.');
    open = true;
    clearTimeout(timer);
    timer = window.setTimeout(() => hide(), 9000);
    if (document.activeElement === hint || document.activeElement === button) {
      $('.nl-close', bubble)?.focus({ preventScroll: true });
    }
  }

  /* Còn câu khác cho bước này: đổi ngay tại chỗ, không đóng bubble. */
  function showNext() {
    if (!bubble || !button) return;
    if (!open) { show(); return; }
    renderTip(nextTip());
    placeBubble();
    clearTimeout(timer);
    timer = window.setTimeout(() => hide(), 9000);
    moreEl.focus({ preventScroll: true });
  }

  function hide() {
    if (!bubble || !button) return;
    const wasOpen = open;
    const focusInside = bubble.contains(document.activeElement);
    clearTimeout(timer);
    timer = 0;
    clearTimeout(placeTimer);
    placeTimer = 0;
    bubble.hidden = true;
    bubble.style.removeProperty('bottom');
    companion.classList.remove('is-open');
    /* Chỉ trả khuôn mặt sau khi một bubble thật sự đóng. sync() gọi hide()
       để dọn trạng thái khi đổi bước, lúc đó mặt của bước mới phải được giữ. */
    if (wasOpen) setExpression(baseExpression || expressionFor());
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', tipFor() ? 'Trợ lý nón lá. Có gợi ý cho bước này.' : 'Trợ lý nón lá. Mở gợi ý.');
    open = false;
    scheduleIdle();
    if (focusInside && button.isConnected) button.focus({ preventScroll: true });
  }

  function toggle() {
    if (open) hide();
    else show();
  }


  /* ── v2 · moments ───────────────────────────────────────────────────────
     The corner figure is a helper; a moment is the character itself, large
     and central, the way an assistant's presence fills an empty or happy
     screen. A cluster only writes a placeholder:
       <div data-nonla-moment="cheer" data-size="lg" data-say="Vé đã sẵn sàng!"></div>
     and this file fills it (sizes sm 96 · md 128 · lg 168). Placeholders are
     found on every sync, so a cluster re-render never loses its figure. */
  const MOMENT_SIZES = { sm: 96, md: 128, lg: 168 };

  /* Không còn quầng vàng sau lưng: hình đứng trực tiếp trên nền giấy của
     màn, chỉ có cái bóng mềm dưới chân và câu nói nếu màn có đặt. */
  function fillMoments() {
    for (const el of document.querySelectorAll('[data-nonla-moment]:not([data-nl-filled])')) {
      const name = EXPRESSION_NAMES.has(el.dataset.nonlaMoment) ? el.dataset.nonlaMoment : 'warm';
      const px = MOMENT_SIZES[el.dataset.size] || MOMENT_SIZES.md;
      const say = el.dataset.say || '';
      const faces = MOMENT_ROTATION[name];
      el.dataset.nlFilled = '1';
      el.classList.add('nl-moment');
      el.style.setProperty('--nl-m', `${px}px`);
      if (faces) {
        el.dataset.nlRotate = faces.join(',');
        el.dataset.nlIndex = '0';
      } else {
        delete el.dataset.nlRotate;
        delete el.dataset.nlIndex;
      }
      el.innerHTML = `<svg class="nl-moment-fig" viewBox="18 24 164 164" role="img" aria-label="Nón lá">
          <use href="../shared/nonla-expressions.svg#nonla-${name}"></use>
        </svg>${say ? `<p class="nl-moment-say">${say.replace(/[<>&]/g, '')}</p>` : ''}`;
    }
  }

  function rotateMoments() {
    if (reduceMotion?.matches || document.hidden) return;
    for (const el of document.querySelectorAll('.nl-moment[data-nl-rotate]')) {
      if (!visible(el)) continue;
      const faces = el.dataset.nlRotate.split(',');
      const index = (Number(el.dataset.nlIndex || 0) + 1) % faces.length;
      el.dataset.nlIndex = String(index);
      const use = $('.nl-moment-fig use', el);
      if (use) use.setAttribute('href', `../shared/nonla-expressions.svg#nonla-${faces[index]}`);
    }
  }

  function scheduleMoments() {
    window.clearInterval(momentTimer);
    momentTimer = window.setInterval(rotateMoments, 9000);
  }

  /* The figure lives in the frame, beside .bb-screen, so a cluster render
     never removes it. If the stage swaps the device, follow it. */
  function attach() {
    const next = findDevice();
    if (!next) {
      if (open) hide();
      companion.remove();
      device = null;
      return;
    }
    if (next !== device || companion.parentElement !== next) {
      device = next;
      device.append(companion);
      device.addEventListener('scroll', queueLayout, { capture: true, passive: true });
    }
  }

  function sync() {
    fillMoments();
    if (!companion) return;
    companion.dataset.cluster = cluster();
    attach();
    watchScreen();
    const text = tipFor();
    const nextExpression = expressionFor();
    const key = `${cluster()}:${step()}:${role()}`;
    const changed = key !== lastKey;
    if (open) baseExpression = nextExpression;
    else if (changed) setExpression(nextExpression);
    if (changed) {
      const first = !lastKey;
      lastKey = key;
      /* Bước mới thì mở lại từ câu đầu và để khuôn mặt bước đó yên một nhịp. */
      tipCursor = 0;
      idleCursor = 0;
      hide();
      companion.classList.toggle('has-tip', !!text);
      if (hint) {
        hint.hidden = !text;
        hint.title = text || '';
      }
      button.title = text || 'Mở gợi ý';
      button.setAttribute('aria-label', text ? 'Trợ lý nón lá. Có gợi ý cho bước này.' : 'Trợ lý nón lá. Mở gợi ý.');
      if (text || first) hello();
      scheduleIdle();
    }
    layout();
  }

  function watchScreen() {
    const screen = $('.bb-screen');
    if (!screen || screen === watchedScreen) return;
    screenObserver?.disconnect();
    watchedScreen = screen;
    screenObserver = new MutationObserver(() => { fillMoments(); queueLayout(); });
    screenObserver.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] });
  }

  function mount() {
    if (companion) return;
    companion = document.createElement('div');
    companion.className = 'nl-companion';
    companion.dataset.cluster = cluster();
    companion.dataset.away = 'true';
    companion.innerHTML = `
      ${bubbleHTML()}
      <button type="button" class="nl-hint" hidden aria-label="Mở gợi ý">Gợi ý</button>
      <button type="button" class="nl-mascot" data-expression="calm" aria-expanded="false" aria-label="Trợ lý nón lá. Mở gợi ý.">
        <svg class="nl-figure" viewBox="18 24 164 164" aria-hidden="true" focusable="false">
          <use href="../shared/nonla-expressions.svg#nonla-calm"></use>
        </svg>
        <span class="nl-hit" aria-hidden="true"></span>
      </button>`;
    button = $('.nl-mascot', companion);
    hint = $('.nl-hint', companion);
    bubble = $('.nl-bubble', companion);
    textEl = $('.nl-text', companion);
    moreEl = $('.nl-more', companion);

    button.addEventListener('click', toggle);
    hint.addEventListener('click', toggle);
    moreEl.addEventListener('click', (event) => {
      event.stopPropagation();
      showNext();
    });
    $('.nl-close', companion).addEventListener('click', (event) => {
      event.stopPropagation();
      hide();
    });

    sync();
  }

  function boot() {
    mount();
    if (!companion) return;
    scheduleMoments();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener('resize', queueLayout);
    reduceMotion?.addEventListener?.('change', () => companion?.classList.remove('is-hello'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        hide();
      }
    }, true);
    /* The stage and the cluster render asynchronously; a light poll keeps the
       tip tied to the visible step and the figure clear of bottom chrome
       without touching the cluster's own render code. */
    window.setInterval(sync, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.BBNonla = {
    show: (text) => show(text),
    hide,
    sync,
    moments: fillMoments,
    next: showNext,
  };
})();
