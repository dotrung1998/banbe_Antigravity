# Linh vật nhỏ lại · research Hermes + quyết định (2026-12-04, đợt 3)

Owner: “Hiện tại linh vật đang chiếm nhiều chỗ quá… cho kiểu nhỏ nhắn, xinh xắn
giống linh vật màu xanh trong screenshots… (vừa đủ nhìn lại không chiếm nhiều
diện tích)”. Ảnh tham chiếu là một blob xanh ~56 px đứng cạnh ô nhập liệu.

Bối cảnh: đợt 2 (xem `division-single-row-mascot-2026-12-04.md`) đã **tăng** linh
vật lên 104/152/180 px vì trước đó nó là icon 40 px bị cắt góc. Đợt này phải
tránh cả hai cực: không cụt, không choán chỗ.

Hai division được hỏi, mỗi bot một lần, chỉ research (không đọc repo, không sửa
file):

- `frontend` — câu hỏi đầy đủ ở `hermes-mascot-compact-prompt.md`.
- `lead` — câu hỏi về vai trò, cỡ và tiêu chí “phù hợp”.

## Nguyên văn `frontend` (rút phần số đo)

> Lưu ý: đây là nguyên tắc thiết kế từ kinh nghiệm UI, chưa thử trên prototype
> hay thiết bị thật (UNVERIFIED).
>
> **1. Cỡ hiển thị (nhân vật cả người)** — Điện thoại: 64 px cao (rộng khoảng
> 56). Đây là điểm ngọt. Sàn là 56 px, dưới đó mắt và miệng thành chấm và 9 biểu
> cảm khó phân biệt. Tablet: 80 px. Desktop: 88 px. Trên 96 px là quay lại tình
> trạng choán chỗ. Ngưỡng mất chi tiết: dưới 56 px thì tay và biểu cảm miệng
> nhạt đi; dưới 44 px thì chân và vành mũ dính vào nhau, mặt chỉ còn 10–12 px.
>
> **2. Bust hay cả người** — Nếu ở 64 px mặt nhỏ hơn 16 px, hoặc mũ rộng làm
> hình giống cái đĩa, hãy cắt bust. Chọn bust khi 9 biểu cảm phải đọc được trong
> 0,5 giây. Bust cho mặt cao khoảng 28 px ở khung 56 px nhưng mất chân, dáng
> đứng và cảm giác “đứng cạnh bạn”.
>
> **3. Vị trí và vùng chạm** — Nép cạnh dock hoặc thanh đặt vé, không đứng chồng
> lên; đáy hình ngang đường trên của thanh, cách mép phải 12 px (điện thoại)
> hoặc 16–24 px (desktop). Vùng chạm tối thiểu 44×44; hình 48–64 px thì tự đạt.
> Vùng cuộn chỉ cần chừa đáy khoảng 88–96 px thay vì 220 px.
>
> **4. Nhãn và bubble** — Nhãn “Gợi ý” 11–12 px, đặt trong bubble, không đứng
> riêng cạnh nhân vật. Bubble chữ 13–14 px, rộng tối đa 220–240 px (điện thoại
> 200). Chỉ mở khi chạm.
>
> **5. Ba quy tắc và một điều tránh** — Tỉ lệ đầu/thân 1:1,2–1:1,5. Nét viền
> tối thiểu 1,5 px sau khi thu nhỏ. Chỉ 3 vùng màu (paper, clay, ink), linh vật
> không chiếm quá 1/12 chiều cao khung nhìn. Tránh bóng đổ và hào quang.

## Nguyên văn `lead`

> Nên là 64 px trên cả ba cỡ màn hình. Nó đứng góc dưới phải, cách mép 12/16/20
> px… (UNVERIFIED với code hiện tại).
>
> **Vai trò và lúc biến mất** — Linh vật là một dấu hiệu trạng thái có tính cách,
> không phải trang trí cỡ lớn. Mỗi lần xuất hiện chỉ nên làm một việc: chào, báo
> một mẹo nhỏ, hoặc báo trạng thái. Nó phải biến mất khi người dùng đang làm việc
> nghiêm túc (nhập form, thanh toán, quét vé). Không được che nội dung hay nút.
> Vùng cuộn không nên cắt đáy 220 px nữa, để linh vật nổi phía trên nội dung với
> đệm đáy khoảng 72 px.
>
> **Cỡ và vị trí** — 64 px ở cả ba cỡ. Con số này nằm giữa blob 56 px mà owner
> nêu và mức 40 px từng bị cụt. Màn hình lớn hơn thì có nhiều khoảng trống hơn,
> không có nghĩa là linh vật phải to hơn. Khi bị cụt, cách sửa là cho đủ khung và
> đủ đệm, không phải tăng cỡ.
>
> **Ba tiêu chí “phù hợp”** — (1) Đọc được: nhận ra nón lá và biểu cảm trong 1
> giây, không bị cắt cạnh nào. (2) Không cản trở: không che nội dung hay nút,
> chiếm dưới 5% diện tích vùng nội dung (64 px trên 390×700 là ~1,5%). (3) Có lý
> do tồn tại: bỏ đi thì thiếu cảm giác ấm áp.

## Đã áp vào prototype

- **Cỡ: 56 px dưới 752 px, 64 px từ 752 px** — không còn bậc 152/180 ở tablet và
  desktop, đúng ý `lead` (màn rộng không phải lý do để to lên) và nằm giữa “điểm
  ngọt 64” của `frontend` với blob 56 px của owner. Mặt ở 56 px cao ~25 px, trên
  ngưỡng 16 px của `frontend`; 9 biểu cảm vẫn đọc được.
- **Giữ cả người, không cắt bust.** Bust làm mất chân và làm ba biểu cảm
  (`cheer` giơ tay, `thinking` dấu ba chấm, `cozy` zzz) bị cắt mất phần kể
  chuyện; cả 9 biểu cảm là một sprite cố định. Đổi sang bust là phải vẽ lại 9
  symbol, không đáng cho một lần thu nhỏ.
- **Nhãn “Gợi ý” rời khỏi hình.** `frontend` nói nhãn nên nằm trong bubble; giữ
  nhãn ngoài để vẫn mời được người chưa từng chạm, nhưng đặt **bên trái mặt,
  cách 6 px**, cao **24 px**, chữ 11 px, canh giữa theo mặt — trước đây pill 30 px
  chồng lên vành mũ. Badge “?” dưới 700 px còn **20 px** (vùng chạm vẫn 44 px
  nhờ `::after` inset −12). Bubble cũng không còn đè lên vành mũ: nó đứng **cách
  hình 2 px**, chỉ đuôi 6 px chạm về phía mặt.
- **Đáy:** đáy hình vẫn đứng trên thanh ghim cao nhất (86 px), nhưng vùng cuộn
  chỉ cắt **158 px** ở 390 (trước 206), **166 px** ở 834 (trước 254) và **104 px**
  ở 1194/1440 (trước 220). `lead` đề nghị 72 px đệm; giữ 16 px thở trên đỉnh
  hình vì lý do cũ (một footer dính đáy từng làm hình nhảy), nên phần chừa vẫn
  lớn hơn đề nghị nhưng nhỏ hơn một nửa so với trước.
- **Chuyển động nhỏ lại theo cỡ:** idle 1,2 px (trước 2), hover −2 px, hello
  nhảy 10% (trước 18%), bóng đổ 6/11 px thay cho 14/18 px.

## Không áp

- **Không đặt nhãn “Gợi ý” vào trong bubble** như `frontend` đề nghị: nhãn ngoài
  là thứ duy nhất cho biết có gợi ý mà không cần chạm; bỏ nó thì linh vật thành
  hình trang trí. Đã giữ nhãn nhưng thu nhỏ và tách khỏi hình.
- **Không dùng 80/88 px ở tablet/desktop** (`frontend`): owner vừa than chiếm chỗ,
  và `lead` phản biện đúng hơn.
- **Không ẩn linh vật khi cuộn / sau hai lần tắt** (`lead`): prototype chưa có
  trạng thái “đã tắt”, thêm vào là scope mới. Ghi lại làm việc tiếp nếu owner
  muốn.
- **Không cắt đệm đáy xuống 72 px:** xem lý do 16 px ở trên.
