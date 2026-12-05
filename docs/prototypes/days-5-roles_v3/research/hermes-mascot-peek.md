# Linh vật lấp ló · research Hermes + quyết định (2026-12-04, đợt 5)

Owner: “Hiện tại để chứa linh vật phải có một dải dài trắng… làm sao để nó nhô
lấp ló ở đâu đó mà không tống một mảng trắng chỉ để chứa linh vật.” Division
`frontend` (Hermes v0.23.6) trả lời một lần, chỉ research — không đọc repo,
không sửa file; output dưới đây là nguyên văn, các số đo của Hermes là đề xuất
chưa kiểm trên thiết bị.

Chốt của owner sau grill: 1C (390/834 núp sau dock/thanh, 1440 đứng trọn lề
phải), 2a (dải 40 px chỉ ở 1194), 3a (nhô 34/36/38 px), 4a (badge “?” trên
vành; chạm trượt hẳn ra rồi mở bubble; đóng trượt về), 5a (bỏ dải chừa, giữ
8 px thở, hàng cuối không nằm dưới hình). Khi triển khai, 834 dùng mép dưới
màn hình thay vì dock vì dock 834 canh giữa (227–607) không phủ góc; Của tôi
1440 dùng dải 40 px vì pane chỉ còn 32 px lề phải. Bubble giữ auto-hide 9 s của
app, không theo gợi ý “tự đóng sau cuộn dài” của Hermes. Số đo thật:
`AUDIT-v3.md` mục 7, ảnh `frames/peek-2026-12-04/`.

## Hermes trả lời

Đây là câu hỏi thiết kế thuần túy nên tôi trả lời từ nguyên tắc. Các số đo là đề xuất, chưa kiểm tra trên thiết bị (UNVERIFIED).

**1. Ba mẫu peek**

(a) Thò ra từ mép phải, bị cắt nửa:
- Ưu: không chiếm chỗ trong luồng nội dung và dễ nhận ra là "đang ló".
- Ưu: chạm dễ vì nằm sát mép, cạnh bị cắt tự nhiên.
- Nhược: nón lá là hình chóp đối xứng. Cắt dọc một nửa chỉ còn nửa tam giác, dễ thành hình lạ.
- Nhược: trên điện thoại, cử chỉ vuốt mép (back) của iOS xung đột với vùng chạm.

(b) Núp sau dock hoặc thanh đáy, chỉ nhô nón và mắt:
- Ưu: nhận diện tốt nhất, vì chóp nón là nét đặc trưng. Cảm giác "sống" mạnh nhất (mắt chớp, nón nghiêng).
- Ưu: không cần dải chừa, vì chiếm phần trên dock chứ không chiếm nội dung.
- Nhược: chỉ có ở màn có dock (điện thoại, tablet). Desktop không có dock nên phải dùng rail hoặc mẫu (c).
- Nhược: dễ bị đọc là một phần của dock nếu không tách bằng bóng đổ.

(c) Đứng trong lề giấy bên phải ở desktop:
- Ưu: thấy trọn hình, không che gì.
- Nhược: chỉ dùng được khi lề thật sự trống. Ở 1194 px, lề phải còn khoảng (1194−84−1200)/2 < 0, tức là không có lề. Chỉ ở 1440 px mới có lề khoảng 78 px.

**Chọn: (b) cho điện thoại/tablet, (a) biến thể cho desktop.** Ở desktop, linh vật ló từ đáy phải, cạnh dưới màn hình đóng vai chỗ núp, đây vẫn là cùng một mẫu "núp sau cạnh". Ở 1440 px có thể đứng trọn trong lề (c). Cả ba cách đều giữ một linh vật mỗi màn.

**2. Phần trăm thân hình hiện ra**

| Màn | Hiện | Chiều cao hiện |
|---|---|---|
| 390 | 55% | ~34 px trên cỡ 62 |
| 834 | 55–60% | ~36 px |
| 1194 / 1440 | 60% | ~38 px |

- Phải thấy chóp nón, vành nón và cả hai mắt, nên không dưới 50%.
- Dưới ~40% (chỉ còn chóp nón, dưới ~24 px) nó thành icon lạc lõng hoặc "chấm lỗi".
- Trên 70% thì nó lại phải có chỗ chừa riêng, quay về vấn đề cũ.

**3. Khi chạm**

Trượt lên 100% (khoảng 250 ms ease-out), rồi bubble mở cạnh nó. Bubble mở tại chỗ sẽ trông như tooltip và mất cảm giác sống.
- Bubble neo vào góc trên-trái của linh vật, rộng tối đa `min(240px, 100vw − 40px)`.
- Không mở lên trên nút hoặc chữ. Bubble là lớp nổi tạm thời, có nền surface và viền, đặt trên cùng.
- Đóng bằng: chạm lại linh vật, chạm ra ngoài, Esc, hoặc tự đóng sau cuộn dài. Không tự đóng theo giờ.
- Khi đóng, linh vật trượt về chỗ nấp.
- Reduce-motion: đổi trượt thành chuyển mờ 100 ms, không có chuyển động chớp mắt lặp.

**4. Vùng chạm 44 px**

Tách vùng chạm khỏi hình. Dùng một phần tử trong suốt 44×44 px (tối thiểu), phủ phần hình hiện ra và mở rộng lên trên khoảng 8–10 px phía vùng trống. Phần mở rộng này không nằm trên chữ hay nút vì dải nhô nằm trên dock, vùng trống ở góc phải. Không để vùng chạm đè lên nút của dock. Chừa ít nhất 8 px so với nút dock gần nhất.

**5. Ba lỗi thường gặp**

- **Trông như badge lỗi.** Nguyên nhân: hình quá nhỏ, màu đơn sắc, không có mắt. Cách tránh: ≥ 50% thân, có hai mắt, nghiêng nón 6–8° khi nghỉ.
- **Bị cắt cụt.** Cắt ngang qua mặt hoặc vành nón khiến hình khó nhận ra. Cách tránh: cắt ở dưới vành nón, ngay chỗ có đường tự nhiên (bóng dock). Kiểm tra mỗi bề rộng bằng ảnh chụp.
- **Nhấp nháy khi đổi màn.** Linh vật dựng lại khi đổi route. Cách tránh: đặt nó ở lớp shell ngoài route, một instance duy nhất. Giữ vị trí qua chuyển cảnh, và chỉ chuyển biểu cảm bằng cross-fade. Tính vị trí bằng CSS (`env(safe-area-inset-bottom)`) thay vì JS lúc đo, để không nhảy khi thanh Safari co giãn.

Tôi chưa kiểm tra bằng thiết bị hay ảnh chụp ở bất kỳ bề rộng nào.
