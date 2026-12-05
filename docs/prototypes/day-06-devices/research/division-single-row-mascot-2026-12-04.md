# Division · hàng một sự kiện + linh vật lớn hơn (2026-12-04, đợt 2)

Hermes `frontend` v0.23.6 chỉ làm research; toàn bộ file prototype do mình
đọc, hiểu và chỉnh. Câu hỏi dưới đây là bối cảnh thật của màn 1194 trong
screenshot owner: hai nhóm ngày, mỗi nhóm đúng một sự kiện.

## Câu hỏi gửi Hermes

> Bối cảnh: prototype ứng dụng sự kiện Việt Nam, phong cách “quiet paper” ấm và
> tối giản. Một trang Browse ở 1194 px có hai nhóm ngày, mỗi ngày chỉ có đúng 1
> sự kiện. Danh sách hiện chia 2 cột; vì nhóm chỉ có 1 item, hàng bị kéo hết
> 1200 px, tiêu đề ở trái và giá/tim ở tận phải, khoảng giữa rất trống. Ở 1440
> cũng vậy. Trang cần giữ được nhịp đọc và không quay lại kiểu cột 680 px bị kẹt
> giữa màn hình.
>
> Câu hỏi 1: Với nhóm ngày chỉ có 1 sự kiện, nên đặt hàng rộng bao nhiêu và canh
> thế nào để “gọn về bên trái” mà trang vẫn cân? Ba phương án cụ thể, số đo, cách
> xử lý khi có 2+ sự kiện trong cùng ngày.
>
> Câu hỏi 2: Linh vật nón lá hiện chỉ là một ô 40×40 trong dải vai, ở 1194 trông
> như một icon nhỏ bị cụt ở góc. Người dùng muốn nó “to rõ hơn”, tham chiếu các
> linh vật mềm, đáng yêu, có thân hình rõ như Duolingo/Muse nhưng vẫn tiết chế và
> không che nội dung. Định nghĩa kích thước mobile/tablet/desktop, tỷ lệ figure
> so với nút, cách đặt trong chrome và nguyên tắc để nó nổi bật mà không quá lố.
> Không mascot thứ hai, không bubble tự mở, không thêm màu.

## Nguyên văn Hermes

Đây là nguyên tắc thiết kế thuần, chưa kiểm tra trên repo hay trình duyệt. Mọi số
đo là đề xuất, chưa đo thực tế.

**Khuyến nghị chung:** dùng một cột nội dung canh trái cho cả trang, không dùng
lưới 2 cột co lại. Cột 2 chỉ xuất hiện khi một ngày có từ 2 sự kiện trở lên. Cột
canh trái này khác cột 680 px kẹt giữa màn hình, vì nó có lề trái cố định và phần
dư bên phải là khoảng trắng chủ ý.

### Câu 1: Nhóm ngày chỉ có 1 sự kiện

- Độ dài dòng đọc thoải mái là 60–75 ký tự, tương đương khoảng 560–720 px. Hàng
  dài 1200 px làm mắt phải quét ngang quá xa giữa tiêu đề và giá/tim.
- Giá và tim luôn nằm gần tiêu đề, trong cùng một cột, không đẩy ra mép màn hình.
- Tiêu đề ngày dùng cùng lề trái với hàng. Nhịp đọc phụ thuộc vào đường canh trái.
- Khoảng trắng bên phải là khoảng nghỉ của trang giấy, không cần lấp đầy.

**Phương án A: một cột canh trái, hàng 680 px (ưu tiên).** Container tối đa
1120 px, canh trái trong lề 48 px (1194) hoặc 64 px (1440). Hàng 680 px,
thumbnail 96 px, gutter 20 px, phần chữ co giãn. Giá/tim ở mép phải của hàng,
cách mép trái khoảng 680 px, không phải mép trang. Dùng cho mọi ngày có 1 sự
kiện. Khi có 2+ sự kiện, giữ cột này và xếp chồng dọc. Ưu: nhịp đọc đều, một
đường canh trái. Đánh đổi: ở 1440 phần phải trống khoảng 500 px; chỉ nên đặt
linh vật/ghi chú thật vào đó.

**Phương án B: lưới 2 cột, mỗi cột 520 px, gutter 40 px.** Tổng 1080 px, canh
trái. Nhóm 1 item chiếm cột trái, cột phải trống; giá/tim cách mép trái 520 px.
Chỉ chọn khi mỗi ngày thường có 4+ sự kiện; nếu chọn, thêm thông tin phụ ở cột
phải hoặc đừng chọn.

**Phương án C: cột chính 720 px + cột phụ 280 px.** Cột trái 720 px chứa danh
sách, cột phải 280 px chứa nhãn ngày sticky, gutter 48 px; giá/tim ở mép phải
cột 720. Chỉ khi muốn bố cục biên tập có nhãn ngày ở lề; tốn chiều ngang và cần
logic sticky.

**Khi một ngày có 2+ sự kiện:** A xếp chồng dọc trong cột 680 px, cách hàng
12–16 px; B chia 2 cột 520 px, item lẻ để trống bên phải, không kéo giãn; C xếp
chồng trong 720 px. Không phương án nào kéo giãn hàng đơn để lấp chỗ trống.

**Chọn:** A nếu dữ liệu ít, mỗi ngày 1–3 sự kiện, đúng bối cảnh quiet paper hiện
tại. B khi mỗi ngày thường 4+ sự kiện. C khi chủ ý muốn bố cục biên tập.

### Câu 2: Linh vật nón lá

**Kích thước hiển thị**

- Mobile (dưới 600 px): figure 48 px, nút 44 px.
- Tablet (600–1024 px): figure 56 px, nút 48 px.
- Desktop (từ 1024 px, gồm 1194 và 1440): figure 64–72 px, nút 56 px.
- Hiện tại ô 40×40 là tỷ lệ 1:1 với nút. Với kích thước mới, figure lớn hơn nút
  khoảng 1.2–1.3 lần.

**Tỷ lệ và cách đặt**

- Figure lớn hơn vùng bấm. Phần thân hoặc vành nón được phép tràn ra ngoài khung
  nút khoảng 8–12 px, vùng bấm vẫn đạt tối thiểu 44 px.
- Đặt linh vật ở đầu hoặc cuối dải vai, nằm trên cùng baseline với các nút, không
  cắt ở góc.
- Nếu dải vai cao 58 px thì figure 64 px có thể nhô lên khoảng 6 px, hoặc dải vai
  tăng lên 64 px. Chọn cách tăng dải vai, vì nhô ra dễ bị cắt bởi vùng an toàn.
- Khoảng cách với nút bên cạnh tối thiểu 12 px ở mobile, 16 px ở desktop.

**Nguyên tắc để nổi bật mà không lố**

- Thân hình rõ: nón, mặt, thân bo tròn, nét viền đồng nhất với màu hiện có,
  không thêm màu mới.
- Chỉ một tư thế tĩnh mặc định. Chuyển động nhẹ như chớp mắt hoặc nghiêng nón
  2–3° chỉ khi hover hoặc nhấn, tắt khi bật reduce motion.
- Không đè lên tiêu đề, giá hoặc tim. Giữ lề an toàn 16 px quanh figure.
- Không bóng đổ lớn hay viền sáng. Nếu cần tách khỏi nền, dùng bóng mờ rất nhẹ
  cùng tông giấy.
- Nó chỉ là lối vào một hành động (trợ giúp/gợi ý), không mở bubble tự động.

## Đã áp dụng vào prototype

- **Một hàng, một cột canh trái:** từ 700 px, `.rows` có đúng một `.rrow` bị giới
  hạn **680 px** và `.daygroup` cũng **680 px**, nên cả tiêu đề ngày, đường kẻ,
  số “1 buổi”, hàng, tim và giá kết thúc cùng một mép trái. Từ 1100 px track là
  `minmax(0, 680px)`. Dưới 700 px hàng vẫn đầy cột để không bóp nội dung mobile.
- **2+ sự kiện vẫn giữ mật độ:** ở 1194, nhóm nhiều hàng rộng 1046 px và chia hai
  cột 503 px; ở 1440 là 1200 px / 580 px. Chỉ nhóm một hàng co về 680 px.
- **Linh vật:** nút **64 px** ở dải vai desktop/tablet và **56 px** dưới 700 px;
  trong app bar hẹp là **60 px** / **52 px** để vừa chiều cao 54–68 px của bar.
  Figure lấp đầy lòng nút (padding 2 px) thay vì bị cắt ở góc; nút vẫn là vùng
  chạm lớn. Dải vai cao 83 px ở 1194 (trước 63 px), không tạo hàng rỗng.
- **Vì sao không cho figure tràn khỏi nút:** app bar sự kiện có chiều cao cố định
  54/64/68 px và cắt overflow; tràn 8–12 px sẽ bị cắt đúng kiểu “cụt lủn”. Tăng
  nút và để figure lấp đầy là cách an toàn hơn trong chrome hiện tại.
- Giữ nguyên: một mascot/màn, không auto-open, hint chỉ ở bước quan trọng, bubble
  trong luồng, palette paper/surface/ink/clay, không thêm màu.

## Giữ lại từ nghiên cứu

- 680 px là độ dài đọc thoải mái; giá/tim ở mép cột nội dung, không ở mép màn.
- Khoảng trắng bên phải là khoảng nghỉ có chủ ý, không cần lấp bằng nội dung giả.
- Mascot phải có thân hình rõ, cùng nét/màu, chỉ một tư thế tĩnh; tương tác mới
  đổi mặt; không thêm mascot thứ hai.

## Không áp dụng nguyên văn

- Không xếp **mọi** ngày vào một cột 680: prototype đang có nhóm 2 sự kiện và
  lưới hai cột giúp quét nhanh; chỉ nhóm một sự kiện co lại.
- Không cho figure tràn ra ngoài nút vì app bar cắt overflow; đổi thành nút lớn
  hơn và figure lấp đầy.
- Không dùng cột phụ sticky 280 px: thêm một trục và một logic sticky không cần
  cho màn danh sách này.
